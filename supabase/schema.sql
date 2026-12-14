-- Movieghar Supabase foundation
-- Apply this file in Supabase Dashboard > SQL Editor.
-- This creates private per-user sync storage. It does not change the live site
-- until the frontend is explicitly connected to Supabase Auth and this table.

create table if not exists public.user_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('watchlist', 'favorite', 'history', 'progress')),
  item_id text not null,
  item_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

alter table public.user_library enable row level security;

drop policy if exists "Users can read their own Movieghar library" on public.user_library;
create policy "Users can read their own Movieghar library"
  on public.user_library for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add to their own Movieghar library" on public.user_library;
create policy "Users can add to their own Movieghar library"
  on public.user_library for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own Movieghar library" on public.user_library;
create policy "Users can update their own Movieghar library"
  on public.user_library for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own Movieghar library" on public.user_library;
create policy "Users can delete their own Movieghar library"
  on public.user_library for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create index if not exists user_library_user_type_idx
  on public.user_library (user_id, item_type);
