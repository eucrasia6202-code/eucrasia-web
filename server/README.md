# Eucrasia Backend (Payment API)

Express server for Razorpay payment integration.

## Setup

1. **Add to project root `.env`:**

```
# Razorpay (from Razorpay Dashboard)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxx

# Supabase Service Role Key (Dashboard → Settings → API)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

2. **Frontend `.env`** – add API URL:
```
VITE_API_URL=http://localhost:3001
```

3. **Install & run:**
```bash
cd server && npm install && npm run dev
```

Or from project root:
```bash
npm run server:dev
```

## API

- `POST /api/create-order` – Creates order in Supabase + Razorpay, returns `razorpay_order_id`
- `POST /api/verify-payment` – Verifies Razorpay signature, updates order, deducts stock

## Database

Run in Supabase SQL Editor if orders table exists:
```sql
alter table public.orders add column if not exists razorpay_order_id text;
alter table public.orders add column if not exists razorpay_payment_id text;
```
