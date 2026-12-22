/**
 * Stateless HMAC-SHA256 Cookie Auth Helper for Macro Catalyst Engine
 * Uses Cloudflare Pages Secret: MACRO_ENGINE_PASSWORD
 */

const COOKIE_NAME = 'mce_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 14; // 14 days

function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

async function hmacSign(secret, payload) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
    return toHex(sig);
}

function timingSafeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
        diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
}

export function parseCookies(cookieHeader = '') {
    const out = {};
    cookieHeader.split(';').forEach(part => {
        const idx = part.indexOf('=');
        if (idx === -1) return;
        const k = part.slice(0, idx).trim();
        const v = part.slice(idx + 1).trim();
        if (k) out[k] = decodeURIComponent(v);
    });
    return out;
}

export async function createSessionCookie(secret) {
    const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
    const payload = `mce_v1.${exp}`;
    const sig = await hmacSign(secret, payload);
    const token = `${payload}.${sig}`;
    return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}`;
}

export function clearSessionCookie() {
    return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function verifyMacroSession(request, env) {
    const secret = (env?.MACRO_ENGINE_PASSWORD || '').trim();
    if (!secret) {
        return { configured: false, authenticated: false };
    }
    const cookies = parseCookies(request.headers.get('Cookie') || '');
    const token = cookies[COOKIE_NAME];
    if (!token) {
        return { configured: true, authenticated: false };
    }
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'mce_v1') {
        return { configured: true, authenticated: false };
    }
    const exp = Number(parts[1]);
    if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
        return { configured: true, authenticated: false };
    }
    const payload = `${parts[0]}.${parts[1]}`;
    const expectedSig = await hmacSign(secret, payload);
    const ok = timingSafeEqual(parts[2], expectedSig);
    return { configured: true, authenticated: ok };
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'private, no-store',
            'X-Robots-Tag': 'noindex, nofollow',
            ...extraHeaders
        }
    });
}
