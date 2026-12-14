-- Movieghar: secure admin authorization and private admin data
-- Run in Supabase SQL Editor for project kcksyvjmngrozamjnrha.
-- Admin access is granted only to the explicitly approved Auth user below.

create table if not exists public.movieghar_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

insert into public.movieghar_admins (user_id)
values ('293d5b55-406b-4f54-8b67-2892dde67bb3'::uuid)
on conflict (user_id) do nothing;

alter table public.movieghar_admins enable row level security;

-- No client-facing policies on the allowlist: users cannot read or modify it.
revoke all on table public.movieghar_admins from anon, authenticated;

create or replace function public.is_movieghar_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.movieghar_admins a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_movieghar_admin() from public;
grant execute on function public.is_movieghar_admin() to authenticated;

create table if not exists public.movieghar_admin_data (
  data_key text primary key,
  data_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.movieghar_admin_data enable row level security;

drop policy if exists "Only Movieghar admins can read admin data" on public.movieghar_admin_data;
create policy "Only Movieghar admins can read admin data"
  on public.movieghar_admin_data
  for select to authenticated
  using ((select public.is_movieghar_admin()));

drop policy if exists "Only Movieghar admins can insert admin data" on public.movieghar_admin_data;
create policy "Only Movieghar admins can insert admin data"
  on public.movieghar_admin_data
  for insert to authenticated
  with check ((select public.is_movieghar_admin()) and updated_by = (select auth.uid()));

drop policy if exists "Only Movieghar admins can update admin data" on public.movieghar_admin_data;
create policy "Only Movieghar admins can update admin data"
  on public.movieghar_admin_data
  for update to authenticated
  using ((select public.is_movieghar_admin()))
  with check ((select public.is_movieghar_admin()) and updated_by = (select auth.uid()));

drop policy if exists "Only Movieghar admins can delete admin data" on public.movieghar_admin_data;
create policy "Only Movieghar admins can delete admin data"
  on public.movieghar_admin_data
  for delete to authenticated
  using ((select public.is_movieghar_admin()));

create index if not exists movieghar_admin_data_updated_at_idx
  on public.movieghar_admin_data (updated_at desc);
