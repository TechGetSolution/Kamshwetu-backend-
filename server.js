// KaamSetu Prayagraj — Backend (Node.js + Express + Socket.IO)
// Demo build: in-memory store + JSON file persistence (data.json).
// Launch par PostgreSQL lagega — README dekho.
const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { Server } = require('socket.io');
const { buildSeed } = require('./seed');

const PORT = process.env.PORT || 4100;
const DATA_FILE = path.join(__dirname, 'data.json');
const DEMO_OTP = '123456';

// ---------- Store ----------
let db;
function loadDb() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      console.log('[KaamSetu] data.json se data load hua');
      return;
    }
  } catch (e) {
    console.warn('[KaamSetu] data.json padhne mein dikkat, fresh seed use hoga:', e.message);
  }
  db = buildSeed();
  saveDb();
  console.log('[KaamSetu] Demo seed data banaya gaya');
}
let saveTimer = null;
function saveDb() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
    catch (e) { console.error('[KaamSetu] data.json save fail:', e.message); }
  }, 50);
}
loadDb();

const uid = (prefix) => prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const now = () => new Date().toISOString();

// ---------- App + Socket ----------
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(cors()); // demo ke liye open CORS
app.use(express.json({ limit: '1mb' }));

io.on('connection', (socket) => {
  socket.emit('connected', { message: 'KaamSetu real-time connected', at: now() });
  socket.on('join', (room) => { if (typeof room === 'string') socket.join(room); });
});

// ---------- Helpers ----------
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const fail = (res, status, message) => res.status(status).json({ success: false, error: message });
const findWorker = (id) => db.workers.find(w => w.id === id);
const findCustomer = (id) => db.customers.find(c => c.id === id);
const findJob = (id) => db.jobs.find(j => j.id === id);
const findBooking = (id) => db.bookings.find(b => b.id === id);
const eq = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
const includes = (a, b) => String(a || '').toLowerCase().includes(String(b || '').toLowerCase());

function setBookingStatus(booking, status, note = '') {
  booking.status = status;
  booking.history = booking.history || [];
  booking.history.push({ status, at: now(), note });
  const job = findJob(booking.jobId);
  if (job && status !== 'cancelled') job.status = status;
  if (job && status === 'cancelled') job.status = 'cancelled';
  saveDb();
  io.emit('booking:updated', booking);
  return booking;
}

// ---------- Health ----------
app.get('/health', (req, res) => ok(res, {
  status: 'ok', service: 'KaamSetu Prayagraj Backend', version: '1.0.0',
  time: now(), workers: db.workers.length, jobs: db.jobs.length, bookings: db.bookings.length,
}));
app.get('/', (req, res) => ok(res, {
  service: 'KaamSetu Prayagraj Backend', health: '/health',
  note: 'API list README.md mein hai. Demo OTP: ' + DEMO_OTP,
}));

// ---------- Auth (demo OTP) ----------
app.post('/auth/send-otp', (req, res) => {
  const phone = String((req.body || {}).phone || '').replace(/\D/g, '').slice(-10);
  if (phone.length !== 10) return fail(res, 400, 'Sahi 10-digit mobile number dein');
  // Launch par yahan real SMS (MSG91/Twilio) lagega.
  ok(res, { sent: true, phone, demoOtp: DEMO_OTP, expiresInSeconds: 300, message: 'Demo mode: OTP ' + DEMO_OTP + ' hai' });
});

app.post('/auth/verify-otp', (req, res) => {
  const body = req.body || {};
  const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);
  if (phone.length !== 10) return fail(res, 400, 'Sahi 10-digit mobile number dein');
  if (String(body.otp || '') !== DEMO_OTP) return fail(res, 401, 'Galat OTP hai. Demo OTP ' + DEMO_OTP + ' hai');
  let user = db.workers.find(w => w.phone === phone) || db.customers.find(c => c.phone === phone);
  if (!user) {
    user = {
      id: uid(body.role === 'worker' ? 'worker' : 'customer'),
      role: body.role === 'worker' ? 'worker' : 'customer',
      name: body.name || 'KaamSetu User', phone,
      locality: body.locality || 'Civil Lines', city: 'Prayagraj',
      rating: 0, status: 'active', createdAt: now(),
    };
    if (user.role === 'worker') {
      Object.assign(user, { skill: body.skill || 'Helper / Labour', categoryId: body.categoryId || 'cat-other', category: '', rate: Number(body.rate) || 550, rateUnit: 'day', jobsDone: 0, experienceYears: 0, available: true, verified: false, verificationStatus: 'pending', languages: ['हिंदी'] });
      db.workers.push(user);
      db.verifications.push({ id: uid('verification'), workerId: user.id, workerName: user.name, skill: user.skill, locality: user.locality, experienceYears: 0, documents: ['Aadhaar'], documentNote: 'Naya registration', status: 'pending', submittedAt: now(), reviewedAt: null, note: '' });
    } else {
      user.bookingsCount = 0;
      db.customers.push(user);
    }
    saveDb();
  }
  ok(res, { token: 'demo-token-' + user.id, user });
});

// ---------- Workers / Categories / Areas ----------
app.get('/workers', (req, res) => {
  let list = [...db.workers];
  const { skill, locality, available, verified, search, categoryId } = req.query;
  if (skill) list = list.filter(w => includes(w.skill, skill) || includes(w.category, skill));
  if (categoryId) list = list.filter(w => w.categoryId === categoryId);
  if (locality) list = list.filter(w => eq(w.locality, locality));
  if (available !== undefined) list = list.filter(w => w.available === (available === 'true'));
  if (verified !== undefined) list = list.filter(w => w.verified === (verified === 'true'));
  if (search) list = list.filter(w => includes(w.name, search) || includes(w.skill, search) || includes(w.locality, search));
  list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  ok(res, list);
});
app.get('/workers/:id', (req, res) => {
  const w = findWorker(req.params.id);
  if (!w) return fail(res, 404, 'Worker nahi mila');
  ok(res, { ...w, reviews: db.reviews.filter(r => r.workerId === w.id) });
});
app.put('/workers/:id/availability', (req, res) => {
  const w = findWorker(req.params.id);
  if (!w) return fail(res, 404, 'Worker nahi mila');
  if (typeof (req.body || {}).available !== 'boolean') return fail(res, 400, 'available: true/false bhejein');
  w.available = req.body.available;
  saveDb();
  io.emit('worker:availability', { workerId: w.id, available: w.available });
  ok(res, w);
});
app.get('/categories', (req, res) => ok(res, db.categories));
app.get('/areas', (req, res) => ok(res, db.areas));
app.get('/customers', (req, res) => ok(res, db.customers));

// ---------- Jobs & Quotes ----------
app.get('/jobs/nearby', (req, res) => {
  const { locality, skill } = req.query;
  let list = db.jobs.filter(j => ['posted', 'quotes'].includes(j.status));
  if (locality) list = list.filter(j => eq(j.locality, locality));
  if (skill) list = list.filter(j => includes(j.skill, skill) || includes(j.category, skill));
  ok(res, list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});
app.get('/jobs', (req, res) => {
  let list = [...db.jobs];
  const { status, locality, categoryId, customerId, search } = req.query;
  if (status) list = list.filter(j => j.status === status);
  if (locality) list = list.filter(j => eq(j.locality, locality));
  if (categoryId) list = list.filter(j => j.categoryId === categoryId);
  if (customerId) list = list.filter(j => j.customerId === customerId);
  if (search) list = list.filter(j => includes(j.title, search) || includes(j.skill, search));
  ok(res, list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});
app.post('/jobs', (req, res) => {
  const b = req.body || {};
  if (!b.title || !String(b.title).trim()) return fail(res, 400, 'Job ka title zaroori hai');
  const budget = Number(b.budget);
  if (!budget || budget <= 0) return fail(res, 400, 'Sahi budget (₹) dein');
  const category = db.categories.find(c => c.id === b.categoryId) || db.categories.find(c => eq(c.name, b.category)) || db.categories[5];
  const customer = b.customerId ? findCustomer(b.customerId) : null;
  const job = {
    id: uid('job'), title: String(b.title).trim(), categoryId: category.id, category: category.name,
    skill: b.skill || category.skills[0], description: b.description || '',
    customerId: customer ? customer.id : (b.customerId || 'customer-1'),
    customerName: customer ? customer.name : (b.customerName || 'अमित वर्मा'),
    locality: b.locality || 'Civil Lines', city: 'Prayagraj', budget,
    jobType: b.jobType || 'daily', urgent: !!b.urgent, status: 'posted',
    workersNeeded: Number(b.workersNeeded) || 1,
    scheduledFor: b.scheduledFor || now(), createdAt: now(),
  };
  db.jobs.unshift(job);
  saveDb();
  io.emit('job:posted', job); // real-time: workers + admin ko turant
  ok(res, job, 201);
});
app.get('/jobs/:id', (req, res) => {
  const job = findJob(req.params.id);
  if (!job) return fail(res, 404, 'Job nahi mila');
  ok(res, { ...job, quotes: db.quotes.filter(q => q.jobId === job.id) });
});
app.post('/jobs/:id/apply', (req, res) => {
  const job = findJob(req.params.id);
  if (!job) return fail(res, 404, 'Job nahi mila');
  const b = req.body || {};
  const worker = b.workerId ? findWorker(b.workerId) : null;
  if (b.workerId && !worker) return fail(res, 404, 'Worker nahi mila');
  const amount = Number(b.amount);
  if (!amount || amount <= 0) return fail(res, 400, 'Quote amount (₹) dein');
  if (['cancelled', 'payment_settled', 'completed'].includes(job.status)) return fail(res, 409, 'Is job par ab quote nahi de sakte (status: ' + job.status + ')');
  const quote = {
    id: uid('quote'), jobId: job.id,
    workerId: worker ? worker.id : (b.workerId || 'worker-1'),
    workerName: worker ? worker.name : (b.workerName || 'राम कुमार'),
    amount, message: b.message || '', eta: b.eta || '', status: 'pending', createdAt: now(),
  };
  db.quotes.push(quote);
  if (job.status === 'posted') job.status = 'quotes';
  saveDb();
  io.emit('quote:applied', { job, quote }); // real-time: customer + admin
  ok(res, quote, 201);
});
app.get('/jobs/:id/quotes', (req, res) => {
  const job = findJob(req.params.id);
  if (!job) return fail(res, 404, 'Job nahi mila');
  ok(res, db.quotes.filter(q => q.jobId === job.id).sort((a, b) => a.amount - b.amount));
});

// ---------- Bookings ----------
app.get('/bookings', (req, res) => {
  let list = [...db.bookings];
  const { status, customerId, workerId, locality } = req.query;
  if (status) list = list.filter(x => x.status === status);
  if (customerId) list = list.filter(x => x.customerId === customerId);
  if (workerId) list = list.filter(x => x.workerId === workerId);
  if (locality) list = list.filter(x => eq(x.locality, locality));
  ok(res, list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});
app.post('/bookings', (req, res) => {
  const b = req.body || {};
  const job = b.jobId ? findJob(b.jobId) : null;
  if (b.jobId && !job) return fail(res, 404, 'Job nahi mila');
  const worker = b.workerId ? findWorker(b.workerId) : null;
  if (b.workerId && !worker) return fail(res, 404, 'Worker nahi mila');
  if (!job && !worker) return fail(res, 400, 'jobId ya workerId zaroori hai');
  const quote = b.quoteId ? db.quotes.find(q => q.id === b.quoteId) : null;
  const amount = Number(b.amount) || (quote ? quote.amount : 0) || (job ? job.budget : 0) || (worker ? worker.rate : 0);
  if (!amount || amount <= 0) return fail(res, 400, 'Booking amount (₹) dein');
  const customer = b.customerId ? findCustomer(b.customerId) : (job ? findCustomer(job.customerId) : null);
  const booking = {
    id: uid('booking'), jobId: job ? job.id : null,
    title: b.title || (job ? job.title : (worker.skill + ' booking')),
    customerId: customer ? customer.id : (b.customerId || 'customer-1'),
    customerName: customer ? customer.name : (b.customerName || 'अमित वर्मा'),
    workerId: worker ? worker.id : (quote ? quote.workerId : null),
    workerName: worker ? worker.name : (quote ? quote.workerName : ''),
    skill: worker ? worker.skill : (job ? job.skill : ''),
    locality: b.locality || (job ? job.locality : (worker ? worker.locality : 'Civil Lines')),
    amount, status: 'selected', paymentStatus: 'pending', rating: null,
    scheduledFor: b.scheduledFor || (job ? job.scheduledFor : now()),
    createdAt: now(), history: [{ status: 'selected', at: now(), note: quote ? 'Quote select hua' : 'Direct booking' }],
  };
  if (quote) quote.status = 'accepted';
  if (job) job.status = 'selected';
  db.bookings.unshift(booking);
  saveDb();
  io.emit('booking:updated', booking);
  ok(res, booking, 201);
});
app.get('/bookings/:id', (req, res) => {
  const booking = findBooking(req.params.id);
  if (!booking) return fail(res, 404, 'Booking nahi mili');
  ok(res, booking);
});

// Booking status actions: posted→quotes→selected→confirmed→in_progress→completed→rated→payment_settled (+cancelled)
const transitions = {
  accept: { from: ['selected', 'quotes', 'posted'], to: 'confirmed' },
  reject: { from: ['selected', 'confirmed'], to: 'cancelled' },
  start: { from: ['confirmed'], to: 'in_progress' },
  complete: { from: ['in_progress', 'confirmed'], to: 'completed' },
  cancel: { from: ['posted', 'quotes', 'selected', 'confirmed', 'in_progress'], to: 'cancelled' },
};
Object.entries(transitions).forEach(([action, rule]) => {
  app.post('/bookings/:id/' + action, (req, res) => {
    const booking = findBooking(req.params.id);
    if (!booking) return fail(res, 404, 'Booking nahi mili');
    if (!rule.from.includes(booking.status)) {
      return fail(res, 409, 'Booking abhi "' + booking.status + '" hai, "' + action + '" nahi ho sakta');
    }
    setBookingStatus(booking, rule.to, (req.body || {}).note || action);
    ok(res, booking);
  });
});

app.post('/bookings/:id/pay', (req, res) => {
  const booking = findBooking(req.params.id);
  if (!booking) return fail(res, 404, 'Booking nahi mili');
  if (!['completed', 'rated'].includes(booking.status)) {
    return fail(res, 409, 'Payment sirf completed booking par hoga (abhi status: ' + booking.status + ')');
  }
  const mode = (req.body || {}).mode || 'UPI';
  const commissionPercent = db.meta.commissionPercent || 10;
  const commission = Math.round(booking.amount * commissionPercent / 100);
  const payment = {
    id: uid('payment'), bookingId: booking.id, jobTitle: booking.title,
    workerId: booking.workerId, workerName: booking.workerName,
    customerId: booking.customerId, customerName: booking.customerName,
    locality: booking.locality, amount: booking.amount,
    commissionPercent, commission, workerPayout: booking.amount - commission,
    mode, status: 'settled', createdAt: now(),
  };
  db.payments.unshift(payment);
  booking.paymentStatus = 'settled';
  setBookingStatus(booking, 'payment_settled', mode + ' payment mila');
  const worker = findWorker(booking.workerId);
  if (worker) { worker.jobsDone = (worker.jobsDone || 0) + 1; saveDb(); }
  ok(res, { booking, payment });
});

app.post('/bookings/:id/rate', (req, res) => {
  const booking = findBooking(req.params.id);
  if (!booking) return fail(res, 404, 'Booking nahi mili');
  const rating = Number((req.body || {}).rating);
  if (!rating || rating < 1 || rating > 5) return fail(res, 400, 'Rating 1 se 5 ke beech dein');
  if (!['completed', 'rated', 'payment_settled'].includes(booking.status)) {
    return fail(res, 409, 'Rating sirf completed booking par milegi (abhi status: ' + booking.status + ')');
  }
  booking.rating = rating;
  const review = {
    id: uid('review'), bookingId: booking.id, workerId: booking.workerId, workerName: booking.workerName,
    customerId: booking.customerId, customerName: booking.customerName,
    rating, text: (req.body || {}).text || '', createdAt: now(),
  };
  db.reviews.unshift(review);
  const worker = findWorker(booking.workerId);
  if (worker) {
    const mine = db.reviews.filter(r => r.workerId === worker.id);
    worker.rating = Math.round((mine.reduce((s, r) => s + r.rating, 0) / mine.length) * 10) / 10;
  }
  // payment_settled ke baad rating aaye to status wahi rahega, warna 'rated'
  if (booking.status === 'completed') setBookingStatus(booking, 'rated', '★' + rating);
  else { saveDb(); io.emit('booking:updated', booking); }
  ok(res, { booking, review });
});

// ---------- Chat ----------
app.get('/bookings/:id/messages', (req, res) => {
  if (!findBooking(req.params.id)) return fail(res, 404, 'Booking nahi mili');
  ok(res, db.messages.filter(m => m.bookingId === req.params.id).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)));
});
app.post('/bookings/:id/messages', (req, res) => {
  const booking = findBooking(req.params.id);
  if (!booking) return fail(res, 404, 'Booking nahi mili');
  const b = req.body || {};
  if (!b.text || !String(b.text).trim()) return fail(res, 400, 'Message text zaroori hai');
  const msg = {
    id: uid('msg'), bookingId: booking.id,
    senderId: b.senderId || booking.customerId,
    senderName: b.senderName || booking.customerName,
    senderRole: b.senderRole || 'customer',
    text: String(b.text).trim(), createdAt: now(),
  };
  db.messages.push(msg);
  saveDb();
  io.emit('chat:message', msg);
  io.to(booking.id).emit('chat:message', msg);
  ok(res, msg, 201);
});

app.get('/reviews', (req, res) => {
  let list = [...db.reviews];
  if (req.query.workerId) list = list.filter(r => r.workerId === req.query.workerId);
  ok(res, list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// ---------- Admin ----------
function adminStats() {
  const settled = db.payments.filter(p => p.status === 'settled');
  const bookingValue = db.bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.amount, 0);
  return {
    totalUsers: db.workers.length + db.customers.length,
    totalWorkers: db.workers.length,
    activeWorkers: db.workers.filter(w => w.available && w.status === 'active').length,
    verifiedWorkers: db.workers.filter(w => w.verified).length,
    totalCustomers: db.customers.length,
    jobsPosted: db.jobs.length,
    jobsCompleted: db.bookings.filter(b => ['completed', 'rated', 'payment_settled'].includes(b.status)).length,
    activeJobs: db.jobs.filter(j => ['posted', 'quotes', 'selected', 'confirmed', 'in_progress'].includes(j.status)).length,
    totalBookings: db.bookings.length,
    bookingValue,
    revenue: settled.reduce((s, p) => s + p.commission, 0),
    commissionPercent: db.meta.commissionPercent || 10,
    pendingSettlements: db.payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
    openDisputes: db.disputes.filter(d => d.status === 'open').length,
    pendingVerifications: db.verifications.filter(v => v.status === 'pending').length,
  };
}
app.get('/admin/stats', (req, res) => ok(res, adminStats()));

app.get('/admin/verifications', (req, res) => {
  let list = [...db.verifications];
  if (req.query.status) list = list.filter(v => v.status === req.query.status);
  ok(res, list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)));
});
['approve', 'reject'].forEach((action) => {
  app.post('/admin/verifications/:id/' + action, (req, res) => {
    const v = db.verifications.find(x => x.id === req.params.id);
    if (!v) return fail(res, 404, 'Verification record nahi mila');
    if (v.status !== 'pending') return fail(res, 409, 'Ye verification pehle hi ' + v.status + ' hai');
    v.status = action === 'approve' ? 'approved' : 'rejected';
    v.reviewedAt = now();
    v.note = (req.body || {}).note || '';
    const worker = findWorker(v.workerId);
    if (worker) {
      worker.verified = action === 'approve';
      worker.verificationStatus = v.status;
    }
    saveDb();
    io.emit('verification:updated', v);
    ok(res, v);
  });
});

app.get('/admin/users', (req, res) => ok(res, {
  workers: db.workers, customers: db.customers,
  users: [...db.workers, ...db.customers],
}));
app.put('/admin/users/:id/status', (req, res) => {
  const user = findWorker(req.params.id) || findCustomer(req.params.id);
  if (!user) return fail(res, 404, 'User nahi mila');
  const status = (req.body || {}).status;
  if (!['active', 'suspended'].includes(status)) return fail(res, 400, 'status "active" ya "suspended" bhejein');
  user.status = status;
  if (status === 'suspended' && user.role === 'worker') user.available = false;
  saveDb();
  io.emit('user:status', { userId: user.id, status });
  ok(res, user);
});
app.get('/admin/jobs', (req, res) => ok(res, { jobs: db.jobs, bookings: db.bookings }));
app.get('/admin/bookings', (req, res) => ok(res, db.bookings));
app.get('/admin/disputes', (req, res) => {
  let list = [...db.disputes];
  if (req.query.status) list = list.filter(d => d.status === req.query.status);
  ok(res, list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});
app.post('/admin/disputes/:id/resolve', (req, res) => {
  const d = db.disputes.find(x => x.id === req.params.id);
  if (!d) return fail(res, 404, 'Dispute nahi mila');
  if (d.status === 'resolved') return fail(res, 409, 'Ye dispute pehle hi resolved hai');
  d.status = 'resolved';
  d.resolutionNote = (req.body || {}).note || 'Admin ne resolve kiya';
  d.resolvedAt = now();
  saveDb();
  io.emit('dispute:updated', d);
  ok(res, d);
});
app.get('/admin/payments', (req, res) => {
  const list = [...db.payments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  ok(res, {
    payments: list,
    totals: {
      amount: list.reduce((s, p) => s + p.amount, 0),
      commission: list.filter(p => p.status === 'settled').reduce((s, p) => s + p.commission, 0),
      workerPayout: list.filter(p => p.status === 'settled').reduce((s, p) => s + p.workerPayout, 0),
      pending: list.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
      commissionPercent: db.meta.commissionPercent || 10,
    },
  });
});
app.get('/admin/categories', (req, res) => ok(res, db.categories));
app.put('/admin/categories', (req, res) => {
  const b = req.body || {};
  if (Array.isArray(b.categories)) {
    // Poori list replace (add/edit dono isse hote hain)
    for (const c of b.categories) {
      if (!c.name) return fail(res, 400, 'Har category ka naam zaroori hai');
    }
    db.categories = b.categories.map(c => ({ active: true, skills: [], ...c, id: c.id || uid('cat') }));
  } else if (b.id || b.name) {
    const existing = b.id ? db.categories.find(c => c.id === b.id) : null;
    if (existing) Object.assign(existing, b);
    else db.categories.push({ id: uid('cat'), active: true, skills: [], rateUnit: 'visit', ...b });
  } else {
    return fail(res, 400, 'categories list ya ek category object bhejein');
  }
  saveDb();
  io.emit('categories:updated', db.categories);
  ok(res, db.categories);
});
app.get('/admin/areas', (req, res) => ok(res, db.areas));
app.put('/admin/areas', (req, res) => {
  const b = req.body || {};
  if (Array.isArray(b.areas)) db.areas = b.areas.map(a => ({ city: 'Prayagraj', active: true, ...a, id: a.id || uid('area') }));
  else if (b.id) {
    const area = db.areas.find(a => a.id === b.id);
    if (!area) return fail(res, 404, 'Area nahi mila');
    Object.assign(area, b);
  } else if (b.name) db.areas.push({ id: uid('area'), name: b.name, city: 'Prayagraj', active: b.active !== false });
  else return fail(res, 400, 'areas list ya area object bhejein');
  saveDb();
  ok(res, db.areas);
});

app.get('/admin/analytics', (req, res) => {
  const dayLabels = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayBookings = db.bookings.filter(b => b.createdAt.slice(0, 10) === key);
    const dayJobs = db.jobs.filter(j => j.createdAt.slice(0, 10) === key);
    last7Days.push({
      date: key, label: dayLabels[d.getDay()],
      bookings: dayBookings.length, jobs: dayJobs.length,
      value: dayBookings.reduce((s, b) => s + b.amount, 0),
    });
  }
  const localityWise = db.areas.map(a => ({
    locality: a.name,
    jobs: db.jobs.filter(j => eq(j.locality, a.name)).length,
    bookings: db.bookings.filter(b => eq(b.locality, a.name)).length,
    workers: db.workers.filter(w => eq(w.locality, a.name)).length,
    value: db.bookings.filter(b => eq(b.locality, a.name) && b.status !== 'cancelled').reduce((s, b) => s + b.amount, 0),
  })).sort((x, y) => y.jobs - x.jobs);
  const categoryDemand = db.categories.map(c => ({
    categoryId: c.id, category: c.name,
    jobs: db.jobs.filter(j => j.categoryId === c.id).length,
    workers: db.workers.filter(w => w.categoryId === c.id).length,
  })).sort((x, y) => y.jobs - x.jobs);
  const filled = db.jobs.filter(j => !['posted', 'cancelled'].includes(j.status)).length;
  const repeat = db.customers.filter(c => (c.bookingsCount || 0) > 1).length;
  ok(res, {
    last7Days, localityWise, categoryDemand,
    fillRate: db.jobs.length ? Math.round(filled / db.jobs.length * 100) : 0,
    repeatCustomers: db.customers.length ? Math.round(repeat / db.customers.length * 100) : 0,
    avgRating: db.reviews.length ? Math.round(db.reviews.reduce((s, r) => s + r.rating, 0) / db.reviews.length * 10) / 10 : 0,
    stats: adminStats(),
  });
});

app.post('/admin/notifications', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.message) return fail(res, 400, 'Title aur message dono zaroori hain');
  const notification = {
    id: uid('notification'), title: String(b.title).trim(), message: String(b.message).trim(),
    audience: b.audience || 'all', channel: b.channel || 'Push', createdAt: now(),
  };
  db.notifications.unshift(notification);
  saveDb();
  io.emit('notification:new', notification);
  ok(res, notification, 201);
});
app.get('/admin/notifications', (req, res) => ok(res, db.notifications));

// Demo reset (sirf testing ke liye — launch par hata dein)
app.post('/admin/reset-demo', (req, res) => {
  db = buildSeed();
  saveDb();
  ok(res, { reset: true, message: 'Demo data fresh ho gaya' });
});

// ---------- Errors ----------
app.use((req, res) => fail(res, 404, 'Route nahi mila: ' + req.method + ' ' + req.path));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'JSON galat hai, sahi JSON bhejein');
  console.error(err);
  fail(res, 500, 'Server error: ' + err.message);
});

server.listen(PORT, () => {
  console.log('==================================================');
  console.log(' KaamSetu Prayagraj Backend chal raha hai');
  console.log(' API:    http://localhost:' + PORT + '/health');
  console.log(' Demo OTP: ' + DEMO_OTP + '  |  Band karne ke liye Ctrl+C');
  console.log('==================================================');
});
