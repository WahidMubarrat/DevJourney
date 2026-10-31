-- DevJourney Milestone 4: projects, deployments, and check history.

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  status text not null default 'building'
    check (status in ('idea', 'building', 'shipped', 'archived')),
  repo_url text,
  tags text[] not null default '{}',
  completed_on date,
  related_entry_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;
create policy "projects_owner_all" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index projects_user_idx on public.projects (user_id, created_at desc);

create table public.deployments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'production',
  url text not null,
  provider text,
  current_status text not null default 'unknown'
    check (current_status in ('up', 'down', 'unknown')),
  last_checked_at timestamptz,
  last_latency_ms integer,
  uptime_30d numeric(5,2),
  created_at timestamptz not null default now()
);

alter table public.deployments enable row level security;
create policy "deployments_owner_all" on public.deployments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index deployments_project_idx on public.deployments (project_id);

create table public.deployment_checks (
  id bigint generated always as identity primary key,
  deployment_id uuid not null references public.deployments(id) on delete cascade,
  checked_at timestamptz not null default now(),
  ok boolean not null,
  status_code integer,
  latency_ms integer,
  error text
);

alter table public.deployment_checks enable row level security;
create policy "checks_owner_read" on public.deployment_checks
  for select using (exists (
    select 1 from public.deployments d
    where d.id = deployment_id and d.user_id = auth.uid()
  ));
create policy "checks_owner_insert" on public.deployment_checks
  for insert with check (exists (
    select 1 from public.deployments d
    where d.id = deployment_id and d.user_id = auth.uid()
  ));
create index checks_dep_time_idx on public.deployment_checks (deployment_id, checked_at desc);

create or replace function public.touch_project_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

create trigger projects_touch_updated_at
  before update on public.projects
  for each row execute function public.touch_project_updated_at();
