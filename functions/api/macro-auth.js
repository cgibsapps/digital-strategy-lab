import {
    createSessionCookie,
    clearSessionCookie,
    verifyMacroSession,
    jsonResponse
} from './_macroAuthHelper.js';

export async function onRequestGet({ request, env }) {
    const status = await verifyMacroSession(request, env);
    return jsonResponse({
        configured: status.configured,
        authenticated: status.authenticated,
        hasFinnhub: Boolean((env?.FINNHUB_API_KEY || '').trim()),
        hasKv: Boolean(env?.MACRO_KV)
    });
}

export async function onRequestPost({ request, env }) {
    const secret = (env?.MACRO_ENGINE_PASSWORD || '').trim();
    if (!secret) {
        return jsonResponse({
            ok: false,
            configured: false,
            error: 'MACRO_ENGINE_PASSWORD is not set in Cloudflare Pages Environment Variables yet.'
        }, 503);
    }

    let body = {};
    try {
        body = await request.json();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
    }

    const passkey = String(body.passkey || '').trim();
    if (!passkey || passkey !== secret) {
        await new Promise(r => setTimeout(r, 350));
        return jsonResponse({ ok: false, error: 'Access denied — passkey did not match.' }, 401);
    }

    const cookie = await createSessionCookie(secret);
    return jsonResponse({
        ok: true,
        authenticated: true,
        hasFinnhub: Boolean((env?.FINNHUB_API_KEY || '').trim()),
        hasKv: Boolean(env?.MACRO_KV)
    }, 200, { 'Set-Cookie': cookie });
}

export async function onRequestDelete() {
    return jsonResponse({ ok: true, authenticated: false }, 200, {
        'Set-Cookie': clearSessionCookie()
    });
}
