import { createClient } from 'jsr:@supabase/supabase-js@2';

const admin = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

async function authorizedUser(request) {
  const authorization = request.headers.get('Authorization') || '';
  const cronSecret = Deno.env.get('CRON_SECRET');
  if (cronSecret && authorization === `Bearer ${cronSecret}`) return null;
  const token = authorization.replace(/^Bearer\s+/i, '');
  if (!token) throw new Error('Unauthorized');
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) throw new Error('Unauthorized');
  return data.user.id;
}

async function ping(deployment) {
  const started = Date.now();
  let ok = false;
  let statusCode = null;
  let error = null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(deployment.url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
    });
    statusCode = response.status;
    ok = response.ok;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : String(caught);
  } finally {
    clearTimeout(timeout);
  }
  const latency = Date.now() - started;
  const { error: checkError } = await admin.from('deployment_checks').insert({
    deployment_id: deployment.id,
    ok,
    status_code: statusCode,
    latency_ms: latency,
    error,
  });
  if (checkError) throw checkError;

  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data: checks, error: checksError } = await admin
    .from('deployment_checks')
    .select('ok')
    .eq('deployment_id', deployment.id)
    .gte('checked_at', since);
  if (checksError) throw checksError;
  const uptime = checks?.length
    ? Number(((checks.filter((check) => check.ok).length / checks.length) * 100).toFixed(2))
    : null;
  const { error: updateError } = await admin.from('deployments').update({
    current_status: ok ? 'up' : 'down',
    last_checked_at: new Date().toISOString(),
    last_latency_ms: latency,
    uptime_30d: uptime,
  }).eq('id', deployment.id);
  if (updateError) throw updateError;
  return { id: deployment.id, ok, statusCode, latency };
}

Deno.serve(async (request) => {
  try {
    const userId = await authorizedUser(request);
    const body = await request.json().catch(() => ({}));
    let query = admin.from('deployments').select('*');
    if (userId) query = query.eq('user_id', userId);
    if (body.deployment_id) query = query.eq('id', body.deployment_id);
    const { data: deployments, error } = await query;
    if (error) throw error;
    const results = await Promise.all((deployments || []).map(ping));
    return Response.json({ pinged: results.length, results });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return new Response(message, { status: message === 'Unauthorized' ? 401 : 500 });
  }
});
