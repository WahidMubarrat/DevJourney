-- DevJourney Milestone 3: dashboard and search RPCs.

create or replace function public.get_dashboard_stats()
returns jsonb
language sql stable security invoker as $$
  select jsonb_build_object(
    'totals', (select jsonb_build_object(
      'all', count(*),
      'problem', count(*) filter (where type = 'problem'),
      'hackathon', count(*) filter (where type = 'hackathon'),
      'skill', count(*) filter (where type = 'skill'),
      'certification', count(*) filter (where type = 'certification'))
      from public.entries where user_id = auth.uid()),
    'this_month', (select count(*) from public.entries
      where user_id = auth.uid()
      and occurred_on >= date_trunc('month', current_date)),
    'problems_by_difficulty', (select coalesce(jsonb_object_agg(difficulty, count), '{}'::jsonb)
      from (select metadata->>'difficulty' difficulty, count(*) from public.entries
        where user_id = auth.uid() and type = 'problem'
        group by metadata->>'difficulty') grouped),
    'problems_by_platform', (select coalesce(jsonb_object_agg(platform, count), '{}'::jsonb)
      from (select metadata->>'platform' platform, count(*) from public.entries
        where user_id = auth.uid() and type = 'problem'
        group by metadata->>'platform') grouped),
    'entries_per_month', (select coalesce(jsonb_agg(jsonb_build_object(
      'month', to_char(month_start, 'YYYY-MM'), 'count', count) order by month_start), '[]'::jsonb)
      from (select date_trunc('month', occurred_on) month_start, count(*)
        from public.entries where user_id = auth.uid()
        and occurred_on >= current_date - interval '6 months'
        group by date_trunc('month', occurred_on)) grouped),
    'active_dates', (select coalesce(jsonb_agg(occurred_on order by occurred_on), '[]'::jsonb)
      from (select distinct occurred_on from public.entries where user_id = auth.uid()) dates),
    'project_count', (select count(*) from public.projects where user_id = auth.uid()),
    'live_deployments', (select count(*) from public.deployments
      where user_id = auth.uid() and current_status = 'up')
  );
$$;

create or replace function public.search_entries(q text)
returns setof public.entries
language sql stable security invoker as $$
  select * from public.entries
  where user_id = auth.uid()
    and (title ilike '%' || q || '%' or coalesce(notes, '') ilike '%' || q || '%')
  order by occurred_on desc, created_at desc
  limit 100;
$$;
