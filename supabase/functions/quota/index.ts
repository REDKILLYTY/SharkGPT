import { createClient } from 'npm:@supabase/supabase-js@2.90.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
const siteOrigin = Deno.env.get('SITE_ORIGIN') ?? 'https://redkillyty.github.io';

const corsHeaders = {
  'Access-Control-Allow-Origin': siteOrigin,
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('origin');
  if (origin && origin !== siteOrigin) return json(403, { code: 'SG-454', error: 'Origine refusée.' });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== 'POST') return json(405, { code: 'SG-001', error: 'Méthode refusée.' });
  if (!supabaseUrl || !anonKey) return json(503, { code: 'SG-351', error: 'Service Supabase non configuré.' });

  const authorization = request.headers.get('authorization') ?? '';
  if (!authorization.startsWith('Bearer ')) return json(401, { code: 'SG-352', error: 'Session requise.' });
  const client = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userResult, error: userError } = await client.auth.getUser();
  if (userError || !userResult.user) return json(401, { code: 'SG-352', error: 'Session invalide ou expirée.' });
  if (!userResult.user.email_confirmed_at) return json(403, { code: 'SG-353', error: 'Vérifie ton adresse e-mail.' });

  let payload: Record<string, unknown>;
  try { payload = await request.json(); } catch { return json(400, { code: 'SG-001', error: 'JSON invalide.' }); }
  const action = payload.action;
  if (action === 'reserve') {
    const tokens = Number(payload.tokens);
    if (!Number.isInteger(tokens) || tokens < 1 || tokens > 5000) return json(400, { code: 'SG-354', error: 'Estimation de tokens invalide.' });
    const { data, error } = await client.rpc('reserve_daily_tokens', { requested_tokens: tokens });
    if (error) return json(400, { code: error.message.startsWith('SG-353') ? 'SG-353' : 'SG-354', error: error.message });
    return json(200, { ok: true, quota: data });
  }
  if (action === 'settle') {
    const reservationId = String(payload.reservationId ?? '');
    const tokens = Number(payload.tokens);
    if (!/^[0-9a-f-]{36}$/i.test(reservationId) || !Number.isInteger(tokens) || tokens < 0 || tokens > 5000) {
      return json(400, { code: 'SG-354', error: 'Règlement de tokens invalide.' });
    }
    const { data, error } = await client.rpc('settle_daily_tokens', {
      reservation_id: reservationId,
      actual_tokens: tokens,
    });
    if (error) return json(400, { code: 'SG-354', error: error.message });
    return json(200, { ok: true, quota: data });
  }
  return json(400, { code: 'SG-001', error: 'Action de quota inconnue.' });
});
