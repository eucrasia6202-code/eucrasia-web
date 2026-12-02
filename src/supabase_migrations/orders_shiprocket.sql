-- Add Shiprocket and notification columns to orders
-- Run this in Supabase SQL Editor if columns don't exist

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_amount numeric DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS awb_code text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipment_status text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shiprocket_order_id text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivered_at timestamptz;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS estimated_delivery_date timestamptz;
