# KaamSetu Prayagraj — Backend + Admin Panel

**Kaam Milega, Rozgaar Badhega** — Prayagraj ka local work marketplace.
Customer job post karta hai, Worker quote/apply karta hai, booking, chat, payment, rating — sab real-time.

Ye folder **Backend** hai (Node.js + Express + Socket.IO). Admin Panel alag folder `../admin/` mein hai.
Mobile app `../app/` mein hai (alag se banta hai).

---

## Kaise chalaye (How to run)

Pehle computer par **Node.js** hona chahiye: https://nodejs.org (LTS version).

### Windows (Mohd ke computer ke liye)
1. Is folder mein `setup.bat` par double-click karo.
2. Agar Windows **"Windows protected your PC"** dikhaye to **"More info" → "Run anyway"** dabao.
3. Window mein likha aayega: `http://localhost:4100/health` — matlab backend chal gaya.
4. Band karne ke liye usi window mein **Ctrl+C** dabao.

### Linux / Mac
```bash
./setup.sh
# ya manually:
npm install
npm start
```

### Admin Panel chalana
Backend chalne ke baad, dusri window mein:
```bash
cd ../admin
npm install
npm start
```
Phir browser mein kholo: **http://localhost:5174**
Login: **admin@kaamsetu.in / admin123**

> Admin Panel backend ke bina bhi khulta hai — tab upar peela banner dikhega
> **"Demo data — backend connect nahi hai"** aur demo data chalega.
> Backend chalu karke **Refresh** dabane par live data aa jayega ("Connected" green pill).

## Ports
| Service | Port | URL |
|---|---|---|
| Backend API + Socket.IO | 4100 | http://localhost:4100/health |
| Admin Panel | 5174 | http://localhost:5174 |

## Demo details
- **Demo OTP:** `123456` (kisi bhi 10-digit mobile number par)
- **Admin login:** `admin@kaamsetu.in` / `admin123`
- **Commission:** 10% (seed data mein `meta.commissionPercent`)
- **Data:** pehli baar chalane par demo seed data banta hai (workers, customers, jobs, bookings,
  reviews, payments, disputes, pending verifications, 6 categories, 8 service areas).
  Data `data.json` file mein save hota hai — restart par bacha rehta hai.
  Fresh demo data chahiye to `data.json` delete karke restart karo,
  ya `POST /admin/reset-demo` call karo (sirf testing ke liye hai).

## Booking status flow
`posted → quotes → selected → confirmed → in_progress → completed → rated → payment_settled`
(+ `cancelled`). Galat order mein action karne par saaf error milega, jaise
`{"success":false,"error":"Payment sirf completed booking par hoga..."}`.

Har response ek hi format mein hai:
```json
{ "success": true, "data": { } }
{ "success": false, "error": "Galti ka message" }
```

## API list

### Auth
| Method | Route | Kaam |
|---|---|---|
| POST | `/auth/send-otp` | `{phone}` → demo OTP bhejta hai |
| POST | `/auth/verify-otp` | `{phone, otp, role?, name?}` → token + user |

### Workers / Categories / Areas
| Method | Route | Kaam |
|---|---|---|
| GET | `/health` | Server zinda hai ya nahi |
| GET | `/workers?skill=&locality=&available=true&verified=true&search=` | Worker list + filters |
| GET | `/workers/:id` | Worker profile + reviews |
| PUT | `/workers/:id/availability` | `{available: true/false}` |
| GET | `/categories` | 6 categories + rate band |
| GET | `/areas` | 8 service areas |
| GET | `/customers` | Customer list |

### Jobs & Quotes
| Method | Route | Kaam |
|---|---|---|
| GET | `/jobs?status=&locality=&categoryId=&customerId=&search=` | Job list |
| POST | `/jobs` | Naya job post (real-time `job:posted`) |
| GET | `/jobs/nearby?locality=&skill=` | Open jobs (worker feed) |
| GET | `/jobs/:id` | Job detail + quotes |
| POST | `/jobs/:id/apply` | Worker quote de (real-time `quote:applied`) |
| GET | `/jobs/:id/quotes` | Job ke saare quotes (sasta pehle) |

### Bookings & Chat
| Method | Route | Kaam |
|---|---|---|
| GET | `/bookings?status=&customerId=&workerId=&locality=` | Booking list |
| POST | `/bookings` | Booking banao (`jobId`, `workerId`, `quoteId?`, `amount?`) → status `selected` |
| POST | `/bookings/:id/accept` | Confirm karo → `confirmed` |
| POST | `/bookings/:id/reject` | Reject → `cancelled` |
| POST | `/bookings/:id/start` | Kaam shuru → `in_progress` |
| POST | `/bookings/:id/complete` | Kaam poora → `completed` |
| POST | `/bookings/:id/cancel` | Cancel → `cancelled` |
| POST | `/bookings/:id/pay` | `{mode:"UPI"/"Cash"}` → payment record + `payment_settled` |
| POST | `/bookings/:id/rate` | `{rating:1-5, text}` → review + `rated` |
| GET / POST | `/bookings/:id/messages` | Chat (real-time `chat:message`) |
| GET | `/reviews?workerId=` | Reviews |

### Admin
| Method | Route | Kaam |
|---|---|---|
| GET | `/admin/stats` | Dashboard numbers |
| GET | `/admin/verifications?status=pending` | KYC queue |
| POST | `/admin/verifications/:id/approve` / `/reject` | Worker verify karo |
| GET | `/admin/users` | Workers + customers |
| PUT | `/admin/users/:id/status` | `{status:"active"/"suspended"}` |
| GET | `/admin/jobs` | Jobs + bookings |
| GET | `/admin/disputes` | Dispute list |
| POST | `/admin/disputes/:id/resolve` | `{note}` ke saath resolve |
| GET | `/admin/payments` | Ledger + totals (commission %) |
| GET / PUT | `/admin/categories` | Category list / add-edit (`{categories:[...]}` ya ek object) |
| GET / PUT | `/admin/areas` | Service area on/off, naya area |
| GET | `/admin/analytics` | 7-day bookings, locality-wise, category demand, fill rate |
| POST / GET | `/admin/notifications` | Announcement bhejo / list |
| POST | `/admin/reset-demo` | Demo data fresh karo (sirf testing) |

### Real-time (Socket.IO, port 4100)
Server ye events bhejta hai — app/admin sun sakte hain:
`job:posted`, `quote:applied`, `booking:updated`, `chat:message`,
`worker:availability`, `verification:updated`, `dispute:updated`, `notification:new`.
Chat ke liye client `join` event se booking id wala room join kar sakta hai.

## Folder structure
```
backend/
  server.js    — saari APIs + Socket.IO
  seed.js      — demo data (Hindi naam, ₹ rates, Prayagraj localities)
  data.json    — runtime data (khud banta hai, git mein nahi jata)
  setup.bat    — Windows one-click start
  setup.sh     — Linux/Mac start
admin/
  server.js    — halka static server (port 5174)
  public/      — index.html, styles.css, app.js (vanilla JS, build step nahi)
```

**Admin setup kyun halka rakha?** Vite+React ki jagah Express static + vanilla JS chuna hai —
koi build step nahi, install seconds mein hota hai, aur Mohd ke computer par pakka chalta hai.
Design wahi hai jo approve hua tha: Indigo `#2B2A6B/#4F46C8` + Amber `#F5A623`.

## Launch par kya lagega (abhi demo hai)
1. **PostgreSQL database** — abhi data `data.json` file mein hai; launch par Postgres + proper tables.
2. **Real OTP SMS** — abhi demo OTP `123456` hai; launch par MSG91/Twilio jaisa SMS provider.
3. **Payment gateway** — abhi Cash/UPI declaration hai; launch par Razorpay jaisa gateway + auto-payout.
4. **Hosting** — backend + admin ko server (VPS/cloud) par HTTPS ke saath lagana hoga;
   admin login par real password hashing + 2-step verification.
5. **Push notifications** — abhi Socket.IO real-time hai; app band ho to FCM push lagega.
6. CORS abhi demo ke liye open hai; launch par sirf apne domain/app ko allow karein.
