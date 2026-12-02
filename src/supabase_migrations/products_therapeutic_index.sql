-- Therapeutic Index content for D2D products and kits (edited from Admin > Products)
-- Run in Supabase SQL Editor

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS therapeutic_index jsonb;
