-- 0002_entries.sql - DevJourney Milestone 2
-- Unified entry log for problems, hackathons, skills, and certifications.

create table public.entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  type        text not null check (type in ('problem','hackathon','skill','certification')),
  title       text not null,
  notes       text,
  link        text,
  tags        text[] not null default '{}',
  occurred_on date not null default current_date,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index entries_user_date_idx on public.entries (user_id, occurred_on desc, created_at desc);
create index entries_user_type_idx on public.entries (user_id, type);
create index entries_tags_idx on public.entries using gin (tags);
create index entries_title_trgm_idx on public.entries using gin (title gin_trgm_ops);
create index entries_notes_trgm_idx on public.entries using gin (notes gin_trgm_ops);

alter table public.entries enable row level security;

create policy "entries_owner_select" on public.entries
  for select using (auth.uid() = user_id);

create policy "entries_owner_insert" on public.entries
  for insert with check (auth.uid() = user_id);

create policy "entries_owner_update" on public.entries
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "entries_owner_delete" on public.entries
  for delete using (auth.uid() = user_id);

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

create trigger entries_set_updated_at
  before update on public.entries
  for each row execute function public.set_updated_at();

create or replace function public.list_all_tags()
returns text[]
language sql
stable
security invoker
as $$
  select coalesce(array_agg(distinct tag order by tag), '{}')
  from public.entries e
  cross join unnest(e.tags) as tag
  where e.user_id = auth.uid();
$$;
