-- ============================================================
--  Run this in your Supabase SQL Editor
--  This makes your gallery publicly readable (no login needed)
--  while keeping write operations (upload/edit/delete) admin-only
-- ============================================================

-- 1. Drop the old "users see only their own" select policy
drop policy if exists "Users can view their own photos" on public.photos;

-- 2. Anyone can read all photos (public gallery)
create policy "Public can view all photos"
  on public.photos for select
  using (true);

-- The INSERT / UPDATE / DELETE policies already require auth.uid() = user_id
-- so only you (the logged-in admin) can modify photos.

-- ============================================================
--  Storage: make sure the public read policy exists
-- ============================================================

-- Drop old if needed
drop policy if exists "Public read access" on storage.objects;

-- Recreate
create policy "Public read access"
  on storage.objects for select
  using (bucket_id = 'memoria-photos');
