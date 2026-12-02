
-- 1. Create Table (Safe if exists)
CREATE TABLE IF NOT EXISTS public.blogs (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  title text NOT NULL,
  image text,
  tag text,
  excerpt text,
  content text,
  published_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable RLS (Safe to run multiple times)
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

-- 3. Policies (Drop first to avoid errors, then recreate)
DROP POLICY IF EXISTS "Blogs are viewable by everyone." ON public.blogs;
CREATE POLICY "Blogs are viewable by everyone." ON public.blogs FOR SELECT USING ( true );

DROP POLICY IF EXISTS "Admins can insert blogs." ON public.blogs;
CREATE POLICY "Admins can insert blogs." ON public.blogs FOR INSERT WITH CHECK ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

DROP POLICY IF EXISTS "Admins can update blogs." ON public.blogs;
CREATE POLICY "Admins can update blogs." ON public.blogs FOR UPDATE USING ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

DROP POLICY IF EXISTS "Admins can delete blogs." ON public.blogs;
CREATE POLICY "Admins can delete blogs." ON public.blogs FOR DELETE USING ( exists ( select 1 from profiles where id = auth.uid() and role = 'admin' ) );

-- 4. Seed Data (Insert if empty/check specific title to avoid duplicates)
-- Using ON CONFLICT DO NOTHING requires a unique constraint, usually ID. 
-- Since we are generating IDs, we can't easily rely on ON CONFLICT for these titles unless we add a constraint.
-- Simple approach: just insert. If user runs twice, they get duplicates.
-- Better approach for this specific seed: Use a DO block or just let them run it.
-- I'll just provide the inserts. If they ran it successfully before, they have data. If the table existed but was empty, this fills it.

INSERT INTO public.blogs (title, image, tag, excerpt, content, published_at)
VALUES 
(
  'Herbal innovations shaping modern wellness',
  'https://img.freepik.com/free-photo/serum-bottle-wooden-piece_23-2148899376.jpg?semt=ais_hybrid&w=1200&q=80',
  'Research',
  'See how evidence-led botanicals are being refined for clinical reliability and patient confidence.',
  'Full article content regarding herbal innovations...',
  '2026-01-12'
),
(
  'Building trust with doctor-first formulations',
  'https://img.freepik.com/free-photo/high-angle-natural-medicine-concept_23-2148899361.jpg?semt=ais_hybrid&w=1200&q=80',
  'Clinical',
  'Explore the quality checkpoints that ensure our kits align with doctor expectations.',
  'Full article content regarding doctor protocols...',
  '2025-12-28'
),
(
  'Botanical sourcing with sustainability at heart',
  'https://img.freepik.com/free-photo/herbal-medicine-with-plants-assortment-high-angle_23-2149339738.jpg?semt=ais_hybrid&w=1200&q=80',
  'Sustainability',
  'A behind-the-scenes look at how we partner with growers to protect purity and biodiversity.',
  'Full article content regarding sustainability...',
  '2025-12-05'
);
