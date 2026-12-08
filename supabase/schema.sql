-- Banj Emmanuel dynamic gaming website schema
-- Run this entire script in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now()
);
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  description text default '',
  image_url text not null,
  storage_path text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  description text default '',
  created_at timestamptz not null default now()
);
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade,
  media_id uuid references public.media(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 50),
  body text not null check (char_length(body) between 1 and 1000),
  status text not null default 'pending' check (status in ('pending','approved')),
  created_at timestamptz not null default now(),
  constraint comments_target_check check (
    (post_id is not null and media_id is null) or
    (post_id is null and media_id is not null)
  )
);

alter table public.posts enable row level security;
alter table public.media enable row level security;
alter table public.achievements enable row level security;
alter table public.comments enable row level security;

-- Public visitors can read published content.
drop policy if exists "Public read posts" on public.posts;
create policy "Public read posts" on public.posts for select to anon, authenticated using (true);
drop policy if exists "Public read media" on public.media;
create policy "Public read media" on public.media for select to anon, authenticated using (true);
drop policy if exists "Public read achievements" on public.achievements;
create policy "Public read achievements" on public.achievements for select to anon, authenticated using (true);
drop policy if exists "Public read approved comments" on public.comments;
create policy "Public read approved comments" on public.comments for select to anon, authenticated using (status = 'approved' or auth.uid() is not null);

-- Anyone can submit a comment. It is hidden until the owner approves it.
drop policy if exists "Visitors submit pending comments" on public.comments;
create policy "Visitors submit pending comments" on public.comments for insert to anon, authenticated
with check (
  status = 'pending'
  and char_length(trim(name)) between 1 and 50
  and char_length(trim(body)) between 1 and 1000
  and ((post_id is not null and media_id is null) or (post_id is null and media_id is not null))
);

-- Only signed-in admins can create, edit or delete site content.
drop policy if exists "Admins insert posts" on public.posts;
create policy "Admins insert posts" on public.posts for insert to authenticated with check (auth.uid() is not null);
drop policy if exists "Admins update posts" on public.posts;
create policy "Admins update posts" on public.posts for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
drop policy if exists "Admins delete posts" on public.posts;
create policy "Admins delete posts" on public.posts for delete to authenticated using (auth.uid() is not null);

drop policy if exists "Admins insert media" on public.media;
create policy "Admins insert media" on public.media for insert to authenticated with check (auth.uid() is not null);
drop policy if exists "Admins update media" on public.media;
create policy "Admins update media" on public.media for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
drop policy if exists "Admins delete media" on public.media;
create policy "Admins delete media" on public.media for delete to authenticated using (auth.uid() is not null);

drop policy if exists "Admins insert achievements" on public.achievements;
create policy "Admins insert achievements" on public.achievements for insert to authenticated with check (auth.uid() is not null);
drop policy if exists "Admins update achievements" on public.achievements;
create policy "Admins update achievements" on public.achievements for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
drop policy if exists "Admins delete achievements" on public.achievements;
create policy "Admins delete achievements" on public.achievements for delete to authenticated using (auth.uid() is not null);

drop policy if exists "Admins update comments" on public.comments;
create policy "Admins update comments" on public.comments for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
drop policy if exists "Admins delete comments" on public.comments;
create policy "Admins delete comments" on public.comments for delete to authenticated using (auth.uid() is not null);

-- Public image bucket. Upload/delete permissions are restricted to signed-in users.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public view gallery images" on storage.objects;
create policy "Public view gallery images" on storage.objects for select to anon, authenticated using (bucket_id = 'gallery');
drop policy if exists "Admins upload gallery images" on storage.objects;
create policy "Admins upload gallery images" on storage.objects for insert to authenticated with check (bucket_id = 'gallery');
drop policy if exists "Admins delete gallery images" on storage.objects;
create policy "Admins delete gallery images" on storage.objects for delete to authenticated using (bucket_id = 'gallery');

-- IMPORTANT: create your owner account in Authentication > Users.
-- The app's admin panel is not a substitute for Supabase RLS. Never expose service_role keys.