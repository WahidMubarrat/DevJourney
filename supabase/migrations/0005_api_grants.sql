-- Explicit Data API grants for Supabase projects where public-schema defaults
-- are disabled. RLS policies from 0001-0003 still restrict each user's rows.

grant select on table public.profiles to authenticated;

grant select, insert, update, delete
  on table public.entries, public.projects, public.deployments
  to authenticated;

grant select on table public.deployment_checks to authenticated;

grant select, insert, update, delete
  on table public.profiles, public.entries, public.projects,
       public.deployments, public.deployment_checks
  to service_role;

grant usage, select on all sequences in schema public to service_role;

grant execute on function public.get_dashboard_stats() to authenticated;
grant execute on function public.search_entries(text) to authenticated;
grant execute on function public.list_all_tags() to authenticated;
