
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES TABLE (User Management)
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  role text default 'customer', -- 'admin', 'customer'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on RLS
alter table public.profiles enable row level security;

-- Create policies for profiles
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Trigger to create profile on signup
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name', 'customer');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- PRODUCTS TABLE
create table public.products (
  id text primary key, -- utilizing the string IDs from existing data (e.g., 'reso-capsules')
  title text not null,
  image text,
  category text,
  description text,
  benefits text,
  dosage text,
  price text,
  details jsonb, -- Stores nested array data like Indications, Composition, etc.
  stock integer default 100,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on RLS
alter table public.products enable row level security;

-- Policies for products
create policy "Products are viewable by everyone."
  on products for select
  using ( true );

create policy "Admins can insert products."
  on products for insert
  with check ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

create policy "Admins can update products."
  on products for update
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

create policy "Admins can delete products."
  on products for delete
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

-- ORDERS TABLE
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  status text default 'Pending', -- 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'
  total_amount numeric,
  shipping_address jsonb,
  items jsonb, -- Array of items ordered
  razorpay_order_id text,
  razorpay_payment_id text,
  shipping_amount numeric default 0,
  awb_code text,
  shipment_status text,
  shiprocket_order_id text,
  delivered_at timestamptz,
  estimated_delivery_date timestamptz,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on RLS
alter table public.orders enable row level security;

-- Policies for orders
create policy "Users can view their own orders."
  on orders for select
  using ( auth.uid() = user_id );

create policy "Admins can view all orders."
  on orders for select
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

create policy "Users can create orders."
  on orders for insert
  with check ( auth.uid() = user_id );

create policy "Admins can update orders."
  on orders for update
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

-- REVIEWS TABLE (Product/Service feedback from clients via QR link)
create table public.reviews (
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

-- Turn on RLS
alter table public.reviews enable row level security;

-- Anyone can insert (public feedback form)
create policy "Anyone can submit a review."
  on reviews for insert
  with check ( true );

-- Public can view approved reviews with rating (testimonials)
create policy "Public can view approved reviews with rating."
  on reviews for select
  using ( approved = true and rating is not null );

-- Admins can view all reviews
create policy "Admins can view all reviews."
  on reviews for select
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

-- Admins can update (approve/reject)
create policy "Admins can update reviews."
  on reviews for update
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

-- Admins can delete
create policy "Admins can delete reviews."
  on reviews for delete
  using ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );
