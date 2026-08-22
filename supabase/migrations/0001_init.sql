-- 0001_init.sql — DevJourney Milestone 1 (HLD §5.1)
-- Extensions, profiles table, auto-create trigger, RLS.

create extension if not exists pg_trgm;

create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  university   text,
  avatar_url   text,
  bio          text,
  github_url   text,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_owner_all" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Auto-create a profile for every new auth user (email/password AND OAuth).
-- Prefers provider metadata so Google/GitHub signups get real names + avatars.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name',
             new.raw_user_meta_data->>'full_name',     -- Google metadata
             new.raw_user_meta_data->>'user_name',     -- GitHub metadata
             split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
