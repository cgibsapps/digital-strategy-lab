import {
    resolvePasswordConfig,
    timingSafeEqualStr,
    signSessionToken,
    verifySessionCookie,
    isHttpsRequest,
    buildSessionCookie,
    buildClearCookie,
    jsonResp
} from './_parlayAuthHelper.js';

export async function onRequest(context) {
    const { request, env } = context;
    const method = request.method.toUpperCase();
    const isHttps = isHttpsRequest(request);
    const cfg = resolvePasswordConfig(env, request);

    if (method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: { 'Allow': 'GET, POST, DELETE, OPTIONS' }
        });
    }

    // GET /api/parlay-auth -> verify current session cookie
    if (method === 'GET') {
        const authenticated = cfg.password
            ? await verifySessionCookie(request, cfg.password)
            : false;

        return jsonResp({
            authenticated,
            passwordConfigured: cfg.configured,
            isLocalFallback: cfg.isLocalFallback
        }, 200);
    }

    // DELETE /api/parlay-auth -> lock terminal / clear cookie
    if (method === 'DELETE') {
        return jsonResp(
            { authenticated: false, locked: true },
            200,
            { 'Set-Cookie': buildClearCookie(isHttps) }
        );
    }

    // POST /api/parlay-auth -> validate password & issue HttpOnly HMAC session cookie
    if (method === 'POST') {
        if (!cfg.password) {
            return jsonResp({
                authenticated: false,
                passwordConfigured: false,
                error: 'NODE LOCKED // Set PARLAY_ENGINE_PASSWORD in Cloudflare Pages > Settings > Variables & Secrets, then redeploy.'
            }, 503);
        }

        let body = {};
        try {
            body = await request.json();
        } catch {
            return jsonResp({ authenticated: false, error: 'MALFORMED PAYLOAD' }, 400);
        }

        const submitted = String(body?.password || '').trim();
        if (!submitted) {
            return jsonResp({ authenticated: false, error: 'PASSKEY REQUIRED' }, 400);
        }

        const matched = await timingSafeEqualStr(submitted, cfg.password);
        if (!matched) {
            // Brief constant delay to slow brute-force attempts
            await new Promise(resolve => setTimeout(resolve, 350));
            return jsonResp({
                authenticated: false,
                passwordConfigured: cfg.configured,
                error: 'ACCESS DENIED // INVALID PASSKEY'
            }, 401);
        }

        const token = await signSessionToken(cfg.password);
        return jsonResp(
            {
                authenticated: true,
                passwordConfigured: cfg.configured,
                isLocalFallback: cfg.isLocalFallback
            },
            200,
            { 'Set-Cookie': buildSessionCookie(token, isHttps) }
        );
    }

    return jsonResp({ error: 'Method Not Allowed' }, 405);
}
