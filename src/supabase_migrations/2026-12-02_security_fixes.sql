-- =====================================================================
-- Eucrasia — security fixes (2026-12-02)
-- Run once in Supabase → SQL Editor. Wrapped in a transaction: if any
-- statement fails, nothing is changed.
--
-- Fixes:
--  1. Any signed-in customer could make themselves admin (role column
--     was freely updatable) → full access to orders, products, users.
--  2. All customer emails/names were readable by anyone (public SELECT).
--  3. FAQs table had RLS off → anyone could edit/delete FAQs.
--  4. Review form insert allowed approved=true → fake reviews go live.
--  5. handle_new_user() was callable via the API (linter warning).
--
-- Not changed: admin policies on products/orders/blogs/reviews (they keep
-- working — a user can still read their own profile row).
-- =====================================================================

begin;

-- Helper: is the current user an admin? (security definer avoids RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- 1 + 2. PROFILES
-- ---------------------------------------------------------------------
drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Admins can view all profiles"
  on public.profiles for select using (public.is_admin());

-- New profiles can only be created as 'customer'
drop policy if exists "Users can insert their own profile." on public.profiles;
create policy "Users can insert their own profile."
  on public.profiles for insert
  with check (auth.uid() = id and coalesce(role, 'customer') = 'customer');

-- Admins can update any profile (makes the admin "Make Admin" button work)
drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
  on public.profiles for update using (public.is_admin());

-- Block role changes by non-admins coming through the website/API.
-- (SQL Editor and the backend's service key are unaffected.)
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and current_user in ('anon', 'authenticated')
     and not public.is_admin() then
    raise exception 'Only admins can change user roles';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- 3. FAQS — turn on RLS: public read, admin write
-- ---------------------------------------------------------------------
alter table public.faqs enable row level security;
drop policy if exists "FAQs are viewable by everyone." on public.faqs;
drop policy if exists "Admins can insert FAQs." on public.faqs;
drop policy if exists "Admins can update FAQs." on public.faqs;
drop policy if exists "Admins can delete FAQs." on public.faqs;
create policy "FAQs are viewable by everyone." on public.faqs for select using (true);
create policy "Admins can insert FAQs." on public.faqs for insert with check (public.is_admin());
create policy "Admins can update FAQs." on public.faqs for update using (public.is_admin());
create policy "Admins can delete FAQs." on public.faqs for delete using (public.is_admin());

-- ---------------------------------------------------------------------
-- 4. REVIEWS — submissions always start unapproved
-- ---------------------------------------------------------------------
drop policy if exists "Anyone can submit a review." on public.reviews;
create policy "Anyone can submit a review."
  on public.reviews for insert
  with check (coalesce(approved, false) = false);

-- ---------------------------------------------------------------------
-- 5. handle_new_user() should only run as the signup trigger
-- ---------------------------------------------------------------------
revoke execute on function public.handle_new_user() from public, anon, authenticated;

commit;
