-- FAQ table for Blogs and other pages
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  question text NOT NULL,
  answer text NOT NULL,
  page text DEFAULT 'blogs',  -- 'blogs', 'home', 'about', 'doctors', etc.
  sort_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "FAQs are viewable by everyone." ON public.faqs;
CREATE POLICY "FAQs are viewable by everyone." ON public.faqs FOR SELECT USING ( true );

DROP POLICY IF EXISTS "Admins can insert FAQs." ON public.faqs;
CREATE POLICY "Admins can insert FAQs." ON public.faqs FOR INSERT WITH CHECK ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

DROP POLICY IF EXISTS "Admins can update FAQs." ON public.faqs;
CREATE POLICY "Admins can update FAQs." ON public.faqs FOR UPDATE USING ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

DROP POLICY IF EXISTS "Admins can delete FAQs." ON public.faqs;
CREATE POLICY "Admins can delete FAQs." ON public.faqs FOR DELETE USING ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );
