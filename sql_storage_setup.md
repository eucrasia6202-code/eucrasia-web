
# Supabase Storage Setup

To support image uploads instead of Base64 strings or external URLs, we need to create a Storage Bucket in Supabase.

Run these SQL commands in your **Supabase SQL Editor**:

```sql
-- 1. Create a storage bucket for product images if it doesn't exist
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- 2. Enable public access (Policy to allow ANYONE to VIEW images)
create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'product-images' );

-- 3. Allow ADMINS to UPLOAD images
create policy "Admin Upload Access"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images' 
    and auth.role() = 'authenticated'
    and exists (
      select 1 from public.profiles 
      where id = auth.uid() 
      and role = 'admin'
    )
  );

-- 4. Allow ADMINS to UPDATE/DELETE images
create policy "Admin Update Access"
  on storage.objects for update
  using (
    bucket_id = 'product-images' 
    and auth.role() = 'authenticated'
    and exists (
      select 1 from public.profiles 
      where id = auth.uid() 
      and role = 'admin'
    )
  );

create policy "Admin Delete Access"
  on storage.objects for delete
  using (
    bucket_id = 'product-images' 
    and auth.role() = 'authenticated'
    and exists (
      select 1 from public.profiles 
      where id = auth.uid() 
      and role = 'admin'
    )
  );
```
