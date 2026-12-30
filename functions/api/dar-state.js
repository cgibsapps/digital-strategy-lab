// Cloudflare Pages Function: /api/dar-state (v2 Role-Enforced Cloud Sync)
// Strictly requires role === 'owner' token before reading or writing private Cloudflare D1 / KV state.

async function verifyOwnerToken(secret, token) {
  try {
    const [payloadB64, sigB64] = String(token || '').split('.');
    if (!payloadB64 || !sigB64) return { ok: false, role: null };
    const payloadStr = atob(payloadB64);
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBytes = Uint8Array.from(atob(sigB64), c => c.charCodeAt(0));
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(payloadStr));
    if (!valid) return { ok: false, role: null };
    const parsed = JSON.parse(payloadStr);
    if (!parsed || parsed.exp <= Date.now()) return { ok: false, role: null };
    return { ok: true, role: parsed.role || 'owner' };
  } catch {
    return { ok: false, role: null };
  }
}

export async function onRequest(context) {
  const { request, env } = context;
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  const secret = String(env.DAR_COMMAND_PASSCODE || 'bison-ops-2027').trim() + '::dar-session-v2';

  const auth = request.headers.get('Authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  const check = await verifyOwnerToken(secret, token);

  if (!check.ok) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), { status: 401, headers });
  }
  if (check.role !== 'owner') {
    return new Response(JSON.stringify({ ok: false, error: 'Interview sessions run in isolated sandbox mode.' }), { status: 403, headers });
  }

  if (request.method === 'GET') {
    try {
      if (env.DAR_COMMAND_DB) {
        const row = await env.DAR_COMMAND_DB.prepare(
          'SELECT state_json, updated_at FROM dar_workspace_state WHERE id = ?'
        ).bind('primary').first();
        return new Response(JSON.stringify({
          ok: true,
          storage: 'cloudflare-d1',
          state: row ? JSON.parse(row.state_json) : null,
          updatedAt: row ? row.updated_at : null
        }), { status: 200, headers });
      }
      if (env.DAR_COMMAND_KV) {
        const raw = await env.DAR_COMMAND_KV.get('dar_workspace_state_v2');
        return new Response(JSON.stringify({
          ok: true,
          storage: 'cloudflare-kv',
          state: raw ? JSON.parse(raw) : null
        }), { status: 200, headers });
      }
      return new Response(JSON.stringify({ ok: true, storage: 'local-only', state: null }), { status: 200, headers });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 500, headers });
    }
  }

  if (request.method === 'POST') {
    try {
      const body = await request.json();
      const stateJson = JSON.stringify(body.state || {});
      const now = new Date().toISOString();

      if (env.DAR_COMMAND_DB) {
        await env.DAR_COMMAND_DB.prepare(
          'INSERT INTO dar_workspace_state (id, state_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at'
        ).bind('primary', stateJson, now).run();
        return new Response(JSON.stringify({ ok: true, storage: 'cloudflare-d1', updatedAt: now }), { status: 200, headers });
      }
      if (env.DAR_COMMAND_KV) {
        await env.DAR_COMMAND_KV.put('dar_workspace_state_v2', stateJson);
        return new Response(JSON.stringify({ ok: true, storage: 'cloudflare-kv', updatedAt: now }), { status: 200, headers });
      }
      return new Response(JSON.stringify({ ok: true, storage: 'local-only' }), { status: 200, headers });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 500, headers });
    }
  }

  return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405, headers });
}
