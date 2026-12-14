-- Movieghar shared catalog
-- Run once in Supabase SQL Editor for project kcksyvjmngrozamjnrha.
create table if not exists public.movieghar_titles (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.movieghar_titles enable row level security;

grant select on public.movieghar_titles to anon, authenticated;
grant insert, update, delete on public.movieghar_titles to authenticated;

drop policy if exists "Public can read Movieghar titles" on public.movieghar_titles;
create policy "Public can read Movieghar titles"
  on public.movieghar_titles for select
  to anon, authenticated
  using (true);

drop policy if exists "Movieghar admin can insert titles" on public.movieghar_titles;
create policy "Movieghar admin can insert titles"
  on public.movieghar_titles for insert
  to authenticated
  with check (public.is_movieghar_admin());

drop policy if exists "Movieghar admin can update titles" on public.movieghar_titles;
create policy "Movieghar admin can update titles"
  on public.movieghar_titles for update
  to authenticated
  using (public.is_movieghar_admin())
  with check (public.is_movieghar_admin());

drop policy if exists "Movieghar admin can delete titles" on public.movieghar_titles;
create policy "Movieghar admin can delete titles"
  on public.movieghar_titles for delete
  to authenticated
  using (public.is_movieghar_admin());

create or replace function public.movieghar_set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists movieghar_titles_updated_at on public.movieghar_titles;
create trigger movieghar_titles_updated_at
before update on public.movieghar_titles
for each row execute function public.movieghar_set_updated_at();
