
# Supabase Cart Setup

To support user-specific persistent carts, we need a `cart_items` table.

Run this in your **Supabase SQL Editor**:

```sql
create table if not exists public.cart_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  product_id text not null,
  quantity int default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, product_id)
);

-- RLS Policies
alter table public.cart_items enable row level security;

create policy "Users can view their own cart items."
  on public.cart_items for select
  using ( auth.uid() = user_id );

create policy "Users can insert into their own cart."
  on public.cart_items for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own cart."
  on public.cart_items for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own cart items."
  on public.cart_items for delete
  using ( auth.uid() = user_id );
```
