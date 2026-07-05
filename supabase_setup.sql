-- ============================================================
--  Memoria — Supabase Database Setup
--  Run this in your Supabase SQL Editor after creating a project
-- ============================================================

-- 1. Enable UUID extension (should already be enabled)
create extension if not exists "uuid-ossp";

-- 2. Create the photos table
create table if not exists public.photos (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  title         text,
  storage_url   text not null,
  thumbnail_url text,
  storage_path  text,             -- file path inside the bucket (for deletion)
  notes         text,
  taken_at      date,
  uploaded_at   timestamptz default now(),
  tags          text[] default '{}',
  location      text,
  is_favorite   boolean default false
);

-- 3. Row Level Security: each user sees only their own photos
alter table public.photos enable row level security;

create policy "Users can view their own photos"
  on public.photos for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own photos"
  on public.photos for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own photos"
  on public.photos for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own photos"
  on public.photos for delete
  using ( auth.uid() = user_id );

-- 4. Index for fast user-scoped queries
create index if not exists idx_photos_user_id on public.photos(user_id);
create index if not exists idx_photos_uploaded_at on public.photos(uploaded_at desc);

-- ============================================================
--  Supabase Storage bucket setup
--  Run this in the SQL editor OR via the Supabase dashboard:
--    Storage → New Bucket → "memoria-photos" (public)
-- ============================================================

insert into storage.buckets (id, name, public)
values ('memoria-photos', 'memoria-photos', true)
on conflict do nothing;

-- Allow authenticated users to upload to their own folder
create policy "Authenticated users can upload"
  on storage.objects for insert
  to authenticated
  with check ( bucket_id = 'memoria-photos' );

-- Allow anyone to view photos (public CDN)
create policy "Public read access"
  on storage.objects for select
  using ( bucket_id = 'memoria-photos' );

-- Allow users to delete their own files
create policy "Users can delete their own files"
  on storage.objects for delete
  to authenticated
  using ( bucket_id = 'memoria-photos' and auth.uid()::text = (storage.foldername(name))[1] );
