// Cloudflare Pages Function: /api/dar-auth
// Validates passcode against env.DAR_COMMAND_PASSCODE (set in Cloudflare Pages > Settings > Environment Variables)
// Returns a signed HMAC session token so work & home browsers can sync securely via /api/dar-state

async function signToken(secret, payload) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const b64 = btoa(String.fromCharCode(...new Uint8Array(sig)));
  return `${btoa(payload)}.${b64}`;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };

  try {
    const body = await request.json();
    const submitted = String(body.passcode || '').trim();
    const expected = String(env.DAR_COMMAND_PASSCODE || 'bison-ops-2027').trim();

    if (!submitted || submitted !== expected) {
      return new Response(JSON.stringify({ ok: false, error: 'Incorrect passcode.' }), { status: 401, headers });
    }

    const payload = JSON.stringify({ sub: 'dar-owner', exp: Date.now() + 1000 * 60 * 60 * 24 * 14 });
    const token = await signToken(expected + '::dar-session-v1', payload);

    return new Response(JSON.stringify({ ok: true, token }), { status: 200, headers });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid request body.' }), { status: 400, headers });
  }
}
