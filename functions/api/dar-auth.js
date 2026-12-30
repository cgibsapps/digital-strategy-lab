// Cloudflare Pages Function: /api/dar-auth (v2 Dual-Tier Passcode Auth)
// - DAR_COMMAND_PASSCODE: Full Owner Mode (live private data + D1 sync + can toggle Interview Mode on/off)
// - DAR_INTERVIEW_PASSCODE: Easy Interview Mode passcode (hard-locked to scrubbed Interview Demo; zero live D1 access)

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
    const requestedMode = String(body.requestedMode || 'owner').toLowerCase();

    const ownerPass = String(env.DAR_COMMAND_PASSCODE || 'bison-ops-2027').trim();
    const interviewPass = String(env.DAR_INTERVIEW_PASSCODE || 'demo2027').trim();
    const signingKey = ownerPass + '::dar-session-v2';

    let role = null;
    if (submitted && submitted === ownerPass) {
      role = requestedMode === 'interview' ? 'interview' : 'owner';
    } else if (submitted && submitted === interviewPass) {
      role = 'interview';
    }

    if (!role) {
      return new Response(JSON.stringify({ ok: false, error: 'Incorrect passcode.' }), { status: 401, headers });
    }

    const payload = JSON.stringify({
      sub: role === 'owner' ? 'dar-owner' : 'dar-interview-guest',
      role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * (role === 'owner' ? 14 : 1)
    });
    const token = await signToken(signingKey, payload);

    return new Response(JSON.stringify({ ok: true, role, token }), { status: 200, headers });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid request body.' }), { status: 400, headers });
  }
}
