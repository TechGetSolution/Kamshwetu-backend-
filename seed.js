// KaamSetu Prayagraj — demo seed data
// Dates are relative to "now" so the 7-day chart always has data.
function daysAgo(n, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}
function hoursAgo(n) {
  return new Date(Date.now() - n * 3600 * 1000).toISOString();
}

function buildSeed() {
  const categories = [
    { id: 'cat-construction', name: 'Construction', hindiName: 'निर्माण कार्य', icon: 'hard-hat', skills: ['Raj Mistri', 'Helper / Labour', 'Tile Worker', 'Shuttering'], rateMin: 550, rateMax: 900, rateUnit: 'day', rateLabel: 'Mistri ₹700–900/day', active: true },
    { id: 'cat-electrical', name: 'Electrical', hindiName: 'बिजली का काम', icon: 'zap', skills: ['Electrician', 'Inverter Technician'], rateMin: 199, rateMax: 700, rateUnit: 'visit', rateLabel: 'Visit ₹199 se', active: true },
    { id: 'cat-plumbing', name: 'Plumbing', hindiName: 'प्लंबिंग', icon: 'wrench', skills: ['Plumber', 'Motor / Pump Technician'], rateMin: 249, rateMax: 800, rateUnit: 'visit', rateLabel: 'Visit ₹249 se', active: true },
    { id: 'cat-finishing', name: 'Home Finishing', hindiName: 'घर की फिनिशिंग', icon: 'paint-roller', skills: ['Painter', 'Carpenter', 'Welder'], rateMin: 600, rateMax: 1000, rateUnit: 'day', rateLabel: 'Painter ₹600/day', active: true },
    { id: 'cat-appliance', name: 'Appliance Repair', hindiName: 'उपकरण मरम्मत', icon: 'settings', skills: ['AC Technician', 'Fridge / Washing Machine Technician', 'RO Technician'], rateMin: 299, rateMax: 900, rateUnit: 'visit', rateLabel: 'Inspection ₹299', active: true },
    { id: 'cat-other', name: 'Other Services', hindiName: 'अन्य सेवाएँ', icon: 'sparkles', skills: ['Cleaner', 'Packer / Mover', 'Gardener', 'Driver'], rateMin: 150, rateMax: 500, rateUnit: 'hour', rateLabel: 'Cleaner ₹150/hr', active: true },
  ];

  const areas = ['Civil Lines', 'Naini', 'Jhunsi', 'Katra', 'George Town', 'Kareli', 'Dhoomanganj', 'Phaphamau']
    .map((name, i) => ({ id: 'area-' + (i + 1), name, city: 'Prayagraj', active: true }));

  // [name, skill, categoryId, locality, rate, unit, rating, jobsDone, exp, available, verified]
  const workerRows = [
    ['राम कुमार', 'Raj Mistri', 'cat-construction', 'Katra', 800, 'day', 4.8, 132, 12, true, true],
    ['शिव शंकर', 'Raj Mistri', 'cat-construction', 'Phaphamau', 850, 'day', 4.9, 210, 15, true, true],
    ['मोहन लाल', 'Helper / Labour', 'cat-construction', 'Naini', 550, 'day', 4.6, 88, 6, true, true],
    ['सुनील यादव', 'Electrician', 'cat-electrical', 'George Town', 700, 'day', 4.7, 98, 8, true, true],
    ['मोहम्मद इरफ़ान', 'Electrician', 'cat-electrical', 'Kareli', 650, 'day', 4.9, 156, 10, false, true],
    ['अजय कुमार', 'Plumber', 'cat-plumbing', 'Katra', 650, 'visit', 4.7, 121, 9, true, true],
    ['राजेश गुप्ता', 'Plumber', 'cat-plumbing', 'Civil Lines', 700, 'visit', 4.5, 74, 7, true, true],
    ['संजय पाल', 'Painter', 'cat-finishing', 'George Town', 600, 'day', 4.6, 93, 11, true, true],
    ['अनिल विश्वकर्मा', 'Carpenter', 'cat-finishing', 'Dhoomanganj', 800, 'day', 4.8, 117, 13, false, true],
    ['विकास सिंह', 'AC Technician', 'cat-appliance', 'Civil Lines', 499, 'visit', 4.7, 143, 6, true, true],
    ['दीपक कुमार', 'Fridge / Washing Machine Technician', 'cat-appliance', 'Naini', 399, 'visit', 4.6, 67, 5, true, true],
    ['सुनीता देवी', 'Cleaner', 'cat-other', 'Civil Lines', 150, 'hour', 4.9, 180, 4, true, true],
    ['राकेश मौर्य', 'Packer / Mover', 'cat-other', 'Jhunsi', 500, 'hour', 4.5, 52, 5, true, true],
    // Pending verification (verified=false)
    ['दिनेश प्रजापति', 'Raj Mistri', 'cat-construction', 'Jhunsi', 750, 'day', 0, 0, 15, true, false],
    ['इमरान अली', 'Electrician', 'cat-electrical', 'Kareli', 600, 'day', 0, 0, 7, true, false],
    ['पवन कुमार', 'Plumber', 'cat-plumbing', 'Phaphamau', 600, 'visit', 0, 0, 8, true, false],
    ['कविता यादव', 'Cleaner', 'cat-other', 'Katra', 140, 'hour', 0, 0, 3, true, false],
  ];
  const workers = workerRows.map((r, i) => ({
    id: 'worker-' + (i + 1),
    role: 'worker',
    name: r[0], skill: r[1], categoryId: r[2],
    category: (categories.find(c => c.id === r[2]) || {}).name || '',
    locality: r[3], city: 'Prayagraj',
    phone: '98' + String(10000000 + i * 137913).slice(0, 8),
    rate: r[4], rateUnit: r[5], rating: r[6], jobsDone: r[7],
    experienceYears: r[8], available: r[9], verified: r[10],
    verificationStatus: r[10] ? 'approved' : 'pending',
    status: 'active',
    languages: ['हिंदी', 'भोजपुरी'],
    about: r[1] + ' — ' + r[8] + ' saal ka experience, ' + r[3] + ', Prayagraj.',
    createdAt: daysAgo(30 - i),
  }));

  const customerRows = [
    ['अमित वर्मा', 'Civil Lines', 4.9, 11], ['प्रिया सिंह', 'Civil Lines', 5.0, 7],
    ['रोहित मिश्रा', 'Katra', 4.7, 5], ['नेहा गुप्ता', 'George Town', 4.8, 9],
    ['सौरभ त्रिपाठी', 'Naini', 4.6, 3], ['अंजली श्रीवास्तव', 'Kareli', 4.9, 6],
    ['विवेक पांडेय', 'Jhunsi', 4.5, 2], ['फरहान अहमद', 'Dhoomanganj', 4.8, 4],
  ];
  const customers = customerRows.map((r, i) => ({
    id: 'customer-' + (i + 1), role: 'customer', name: r[0], locality: r[1],
    city: 'Prayagraj', phone: '97' + String(20000000 + i * 271828).slice(0, 8),
    rating: r[2], bookingsCount: r[3], status: 'active', createdAt: daysAgo(25 - i * 2),
  }));

  // [title, categoryId, skill, customerIdx, locality, budget, type, urgent, status, daysAgo]
  const jobRows = [
    ['Boundary wall banwani hai', 'cat-construction', 'Raj Mistri', 0, 'Naini', 1650, 'daily', false, 'payment_settled', 1],
    ['AC service karwani hai', 'cat-appliance', 'AC Technician', 1, 'Civil Lines', 499, 'visit', false, 'quotes', 0],
    ['Bathroom leakage repair', 'cat-plumbing', 'Plumber', 2, 'Katra', 650, 'urgent', true, 'in_progress', 0],
    ['Ghar ki rangai — 2 kamre', 'cat-finishing', 'Painter', 3, 'George Town', 6000, 'contract', false, 'confirmed', 1],
    ['Daily labour chahiye (4 log)', 'cat-construction', 'Helper / Labour', 4, 'Jhunsi', 2200, 'daily', true, 'posted', 0],
    ['Inverter wiring check', 'cat-electrical', 'Electrician', 5, 'Kareli', 700, 'visit', false, 'completed', 2],
    ['Kitchen deep cleaning', 'cat-other', 'Cleaner', 1, 'Civil Lines', 900, 'part-time', false, 'payment_settled', 3],
    ['Tile fitting — bathroom', 'cat-construction', 'Tile Worker', 6, 'Phaphamau', 3200, 'contract', false, 'payment_settled', 4],
    ['Fan aur switchboard repair', 'cat-electrical', 'Electrician', 7, 'Dhoomanganj', 550, 'visit', false, 'selected', 1],
    ['Washing machine repair', 'cat-appliance', 'Fridge / Washing Machine Technician', 4, 'Naini', 800, 'visit', false, 'cancelled', 5],
    ['Almari repair aur polish', 'cat-finishing', 'Carpenter', 2, 'Katra', 1200, 'visit', false, 'quotes', 2],
    ['Paani ki motor repair', 'cat-plumbing', 'Motor / Pump Technician', 0, 'Civil Lines', 750, 'urgent', true, 'posted', 0],
    ['Dukaan ki safai — weekly', 'cat-other', 'Cleaner', 3, 'George Town', 600, 'part-time', false, 'confirmed', 3],
    ['Chhat par plaster ka kaam', 'cat-construction', 'Raj Mistri', 5, 'Kareli', 4500, 'contract', false, 'completed', 6],
  ];
  const jobs = jobRows.map((r, i) => ({
    id: 'job-' + (i + 1), title: r[0], categoryId: r[1],
    category: (categories.find(c => c.id === r[1]) || {}).name || '',
    skill: r[2], description: r[0] + '. Kaam ' + r[4] + ', Prayagraj mein hai. Samay par aana zaroori hai.',
    customerId: customers[r[3]].id, customerName: customers[r[3]].name,
    locality: r[4], city: 'Prayagraj', budget: r[5], jobType: r[6], urgent: r[7],
    status: r[8], workersNeeded: r[0].includes('4 log') ? 4 : 1,
    scheduledFor: daysAgo(r[9] - 1, 9), createdAt: daysAgo(r[9], 9 + (i % 6)),
  }));

  const quotes = [
    { id: 'quote-1', jobId: 'job-2', workerId: 'worker-10', workerName: 'विकास सिंह', amount: 499, message: 'AC service + gas check, aaj shaam aa sakta hoon.', eta: 'Aaj shaam', status: 'pending', createdAt: hoursAgo(3) },
    { id: 'quote-2', jobId: 'job-2', workerId: 'worker-11', workerName: 'दीपक कुमार', amount: 549, message: 'Service ke saath filter cleaning free.', eta: 'Kal subah', status: 'pending', createdAt: hoursAgo(2) },
    { id: 'quote-3', jobId: 'job-11', workerId: 'worker-9', workerName: 'अनिल विश्वकर्मा', amount: 1150, message: 'Almari repair + polish, samaan alag se.', eta: '2 din', status: 'pending', createdAt: daysAgo(1) },
    { id: 'quote-4', jobId: 'job-1', workerId: 'worker-1', workerName: 'राम कुमार', amount: 1650, message: 'Boundary wall 2 din mein poori.', eta: '2 din', status: 'accepted', createdAt: daysAgo(2) },
    { id: 'quote-5', jobId: 'job-3', workerId: 'worker-6', workerName: 'अजय कुमार', amount: 650, message: 'Leakage aaj hi theek kar dunga.', eta: 'Aaj', status: 'accepted', createdAt: hoursAgo(6) },
  ];

  function hist(statuses, startDaysAgo) {
    return statuses.map((s, i) => ({ status: s, at: daysAgo(Math.max(0, startDaysAgo - i), 10 + i), note: '' }));
  }
  // [jobIdx, workerIdx, amount, status, daysAgo]
  const bookingRows = [
    [0, 0, 1650, 'payment_settled', 2],
    [2, 5, 650, 'in_progress', 0],
    [3, 7, 6000, 'confirmed', 1],
    [5, 4, 700, 'completed', 2],
    [6, 11, 900, 'payment_settled', 4],
    [7, 1, 3200, 'payment_settled', 5],
    [8, 3, 550, 'selected', 1],
    [9, 10, 800, 'cancelled', 5],
    [12, 11, 600, 'confirmed', 3],
    [13, 0, 4500, 'completed', 6],
  ];
  const flow = ['posted', 'quotes', 'selected', 'confirmed', 'in_progress', 'completed', 'rated', 'payment_settled'];
  const bookings = bookingRows.map((r, i) => {
    const job = jobs[r[0]], worker = workers[r[1]];
    const upto = r[3] === 'cancelled' ? ['posted', 'quotes', 'cancelled']
      : flow.slice(0, flow.indexOf(r[3]) + 1);
    return {
      id: 'booking-' + (i + 1), jobId: job.id, title: job.title,
      customerId: job.customerId, customerName: job.customerName,
      workerId: worker.id, workerName: worker.name, skill: worker.skill,
      locality: job.locality, amount: r[2], status: r[3],
      paymentStatus: r[3] === 'payment_settled' ? 'settled' : (r[3] === 'cancelled' ? 'refunded' : 'pending'),
      rating: r[3] === 'payment_settled' ? 5 : null,
      scheduledFor: job.scheduledFor, createdAt: daysAgo(r[4], 11),
      history: hist(upto, r[4] + 1),
    };
  });

  const messages = [
    { id: 'msg-1', bookingId: 'booking-2', senderId: 'customer-3', senderName: 'रोहित मिश्रा', senderRole: 'customer', text: 'Bhaiya, bathroom mein paani bhar raha hai, jaldi aaiye.', createdAt: hoursAgo(5) },
    { id: 'msg-2', bookingId: 'booking-2', senderId: 'worker-6', senderName: 'अजय कुमार', senderRole: 'worker', text: 'Main 30 minute mein pahunch raha hoon. Main gate par miliye.', createdAt: hoursAgo(4) },
    { id: 'msg-3', bookingId: 'booking-2', senderId: 'customer-3', senderName: 'रोहित मिश्रा', senderRole: 'customer', text: 'Theek hai, dhanyavaad.', createdAt: hoursAgo(4) },
    { id: 'msg-4', bookingId: 'booking-3', senderId: 'worker-8', senderName: 'संजय पाल', senderRole: 'worker', text: 'Rangai kal subah 9 baje shuru karenge. Paint ready rakhiye.', createdAt: hoursAgo(8) },
  ];

  const reviews = [
    { id: 'review-1', bookingId: 'booking-1', workerId: 'worker-1', workerName: 'राम कुमार', customerId: 'customer-1', customerName: 'अमित वर्मा', rating: 5, text: 'Kaam bahut saaf-suthra kiya, samay par aaye.', createdAt: daysAgo(1) },
    { id: 'review-2', bookingId: 'booking-5', workerId: 'worker-12', workerName: 'सुनीता देवी', customerId: 'customer-2', customerName: 'प्रिया सिंह', rating: 5, text: 'Kitchen ekdum chamak gaya. Bahut badhiya kaam.', createdAt: daysAgo(3) },
    { id: 'review-3', bookingId: 'booking-6', workerId: 'worker-2', workerName: 'शिव शंकर', customerId: 'customer-7', customerName: 'विवेक पांडेय', rating: 5, text: 'Tile fitting perfect hai, rate bhi sahi tha.', createdAt: daysAgo(4) },
    { id: 'review-4', bookingId: 'booking-4', workerId: 'worker-5', workerName: 'मोहम्मद इरफ़ान', customerId: 'customer-6', customerName: 'अंजली श्रीवास्तव', rating: 5, text: 'Inverter wiring turant theek kar di.', createdAt: daysAgo(2) },
  ];

  const commissionPercent = 10;
  function pay(id, bookingIdx, mode, status, dAgo) {
    const b = bookings[bookingIdx];
    const commission = Math.round(b.amount * commissionPercent / 100);
    return {
      id, bookingId: b.id, jobTitle: b.title, workerId: b.workerId, workerName: b.workerName,
      customerId: b.customerId, customerName: b.customerName, locality: b.locality,
      amount: b.amount, commissionPercent, commission,
      workerPayout: b.amount - commission, mode, status, createdAt: daysAgo(dAgo, 18),
    };
  }
  const payments = [
    pay('payment-1', 0, 'Cash', 'settled', 1),
    pay('payment-2', 4, 'UPI', 'settled', 3),
    pay('payment-3', 5, 'UPI', 'settled', 4),
    pay('payment-4', 3, 'UPI', 'pending', 2),
    pay('payment-5', 9, 'Cash', 'pending', 6),
    pay('payment-6', 7, 'UPI', 'refund', 5),
  ];

  const disputes = [
    { id: 'dispute-1', code: 'D-104', bookingId: 'booking-1', issue: 'Payment nahi mila', detail: 'Worker ka kehna hai cash payment abhi tak nahi mila, customer kehta hai de diya.', raisedBy: 'राम कुमार', against: 'अमित वर्मा', amount: 1650, status: 'open', priority: 'urgent', resolutionNote: '', createdAt: hoursAgo(2), resolvedAt: null },
    { id: 'dispute-2', code: 'D-103', bookingId: 'booking-3', issue: 'Kaam adhoora chhoda', detail: 'Rangai ka ek kamra adhoora reh gaya, worker ka jawab pending hai.', raisedBy: 'नेहा गुप्ता', against: 'संजय पाल', amount: 6000, status: 'open', priority: 'normal', resolutionNote: '', createdAt: daysAgo(1), resolvedAt: null },
    { id: 'dispute-3', code: 'D-102', bookingId: 'booking-2', issue: 'Rate par vivaad', detail: 'Quote ₹650 tha, kaam ke baad ₹900 maanga gaya. Chat record review mein hai.', raisedBy: 'रोहित मिश्रा', against: 'अजय कुमार', amount: 650, status: 'open', priority: 'normal', resolutionNote: '', createdAt: daysAgo(1), resolvedAt: null },
    { id: 'dispute-4', code: 'D-101', bookingId: 'booking-8', issue: 'Worker time par nahi aaya', detail: 'Booking cancel hui, refund de diya gaya.', raisedBy: 'सौरभ त्रिपाठी', against: 'दीपक कुमार', amount: 800, status: 'resolved', priority: 'normal', resolutionNote: 'Poora refund UPI se de diya gaya.', createdAt: daysAgo(5), resolvedAt: daysAgo(4) },
  ];

  const verifications = workers.filter(w => !w.verified).map((w, i) => ({
    id: 'verification-' + (i + 1), workerId: w.id, workerName: w.name, skill: w.skill,
    locality: w.locality, experienceYears: w.experienceYears,
    documents: i === 1 ? ['Aadhaar', 'Licence'] : (i === 3 ? ['Aadhaar', 'Photo'] : ['Aadhaar', 'Photo']),
    documentNote: i === 1 ? 'Licence photo saaf hai' : 'Document check pending',
    status: 'pending', submittedAt: hoursAgo(6 + i * 7), reviewedAt: null, note: '',
  }));

  const notifications = [
    { id: 'notification-1', title: 'Worker onboarding camp', message: 'Katra, Ravivaar 11 baje — naye workers ka free registration camp.', audience: 'workers', channel: 'Push + SMS', createdAt: daysAgo(2) },
    { id: 'notification-2', title: 'Launch offer', message: 'Pehli booking par platform fee FREE.', audience: 'all', channel: 'Push', createdAt: daysAgo(5) },
  ];

  return {
    meta: { seededAt: new Date().toISOString(), commissionPercent, version: 1 },
    categories, areas, workers, customers, jobs, quotes, bookings,
    messages, reviews, payments, disputes, verifications, notifications,
  };
}

module.exports = { buildSeed };
