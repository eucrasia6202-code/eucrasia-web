-- Run this block in the Supabase SQL Editor to add the 'weight' column
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS weight numeric DEFAULT 0;
