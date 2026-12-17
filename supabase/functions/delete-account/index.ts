// Deletes the signed-in user's account. Their rows are removed by "on delete cascade".
// Deployed from the Supabase dashboard (Edge Functions), or: npx supabase functions deploy delete-account --no-verify-jwt
// JWT verification is done here with getUser, so the gateway check can stay off.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function secretKey(): string | undefined {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
    if (keys.default) return keys.default;
  } catch { /* fall back to the legacy key */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405);
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Not signed in' }, 401);

  const key = secretKey();
  if (!key) return json({ error: 'Server is missing its secret key' }, 500);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Confirms the token is a real, current session and gives us whose it is.
  const { data: { user }, error } = await admin.auth.getUser(token);
  if (error || !user) return json({ error: 'Not signed in' }, 401);

  // End every session first: deleting a user does not cancel tokens already handed out.
  await admin.auth.admin.signOut(token, 'global');
  const { error: delErr } = await admin.auth.admin.deleteUser(user.id);
  if (delErr) return json({ error: delErr.message }, 500);
  return json({ ok: true });
});
