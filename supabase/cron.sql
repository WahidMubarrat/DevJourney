-- Run once after deploying ping-deployments and setting CRON_SECRET.
select cron.schedule(
  'devjourney-ping',
  '0 4 * * *',
  $$
    select net.http_post(
      url := 'https://<PROJECT_REF>.supabase.co/functions/v1/ping-deployments',
      headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>')
    );
  $$
);
