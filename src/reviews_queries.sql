-- =====================================================
-- REVIEWS TABLE - SQL Queries for Eucrasia
-- Run these in Supabase SQL Editor (Dashboard > SQL Editor)
-- Prerequisite: products and orders tables must exist.
-- =====================================================

-- 1. Create reviews table
create table if not exists public.reviews (
  id uuid default uuid_generate_v4() primary key,
  customer_name text,
  email text,
  product_id text references products(id) on delete set null,
  order_id uuid references orders(id) on delete set null,
  tablet_names text,
  rating integer check (rating >= 1 and rating <= 5),
  feedback text,
  approved boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable RLS
alter table public.reviews enable row level security;

-- 3. Policy: Anyone can submit a review (public form)
create policy "Anyone can submit a review."
  on reviews for insert
  with check ( true );

-- 4. Policy: Public can view approved reviews with rating (testimonials)
create policy "Public can view approved reviews with rating."
  on reviews for select
  using ( approved = true and rating is not null );

-- 5. Policy: Admins can view all reviews
create policy "Admins can view all reviews."
  on reviews for select
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

-- 6. Policy: Admins can update (approve/reject)
create policy "Admins can update reviews."
  on reviews for update
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

-- 7. Policy: Admins can delete
create policy "Admins can delete reviews."
  on reviews for delete
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );


-- If orders table exists, add Razorpay columns:
-- alter table public.orders add column if not exists razorpay_order_id text;
-- alter table public.orders add column if not exists razorpay_payment_id text;

-- If reviews table already exists, add the tablet_names column:
-- Run this in Supabase SQL Editor if you get "tablet_names column not found" error:
alter table public.reviews add column if not exists tablet_names text;


-- =====================================================
-- USEFUL QUERIES
-- =====================================================

-- Get all approved testimonials (for Reviews page)
-- select id, customer_name, rating, feedback, created_at
-- from reviews
-- where approved = true and rating is not null
-- order by created_at desc;

-- Get all reviews (admin)
-- select * from reviews order by created_at desc;

-- Approve a review
-- update reviews set approved = true where id = 'REVIEW_UUID';

-- Get pending count
-- select count(*) from reviews where approved = false;

-- Bulk approve all pending reviews (so they show on Reviews page)
-- update reviews set approved = true where approved = false and rating is not null;
