
# SQL Update: Add Product Types

To distinguish between **Doctor Products** and **Kits**, you need to add a `type` column to your database table.

Run this query in the **Supabase SQL Editor**:

```sql
-- Add 'type' column to products table
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS type text DEFAULT 'doctor';

-- (Optional) If you have already synced data and want to reset, you can truncate the table:
-- TRUNCATE TABLE public.products;
```

After running this query, the new "Sync" functionality in the admin panel will automatically label your products correctly.
