/**
 * Shared Cloudflare Pages auth helpers for the Upset Parlay Engine.
 * Uses Web Crypto HMAC-SHA256 signed cookies derived from env.PARLAY_ENGINE_PASSWORD.
 * Changing PARLAY_ENGINE_PASSWORD in Cloudflare immediately invalidates old sessions.
 */

export const COOKIE_NAME = 'upe_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours
export const LOCAL_DEV_FALLBACK_KEY = 'matrix-local';

const encoder = new TextEncoder();

export function isLocalDevRequest(request) {
    try {
        const host = new URL(request.url).hostname.toLowerCase();
        return host === 'localhost' || host === '127.0.0.1' || host === '::1';
    } catch {
        return false;
    }
}

export function resolvePasswordConfig(env, request) {
    const configuredPassword = String(env?.PARLAY_ENGINE_PASSWORD || '').trim();
    if (configuredPassword.length > 0) {
        return {
            password: configuredPassword,
            configured: true,
            isLocalFallback: false
        };
    }

    if (isLocalDevRequest(request)) {
        return {
            password: LOCAL_DEV_FALLBACK_KEY,
            configured: false,
            isLocalFallback: true
        };
    }

    // Fail closed on production if PARLAY_ENGINE_PASSWORD is not configured in Cloudflare.
    return {
        password: '',
        configured: false,
        isLocalFallback: false
    };
}

function bytesToHex(bytes) {
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export async function timingSafeEqualStr(a, b) {
    const [hashA, hashB] = await Promise.all([
        crypto.subtle.digest('SHA-256', encoder.encode(String(a))),
        crypto.subtle.digest('SHA-256', encoder.encode(String(b)))
    ]);
    const viewA = new Uint8Array(hashA);
    const viewB = new Uint8Array(hashB);
    let diff = 0;
    for (let i = 0; i < viewA.length; i++) {
        diff |= viewA[i] ^ viewB[i];
    }
    return diff === 0;
}

async function computeHmacHex(secret, message) {
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(`upe-hmac-v1::${secret}`),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
    return bytesToHex(new Uint8Array(sig));
}

export async function signSessionToken(password, ttlSeconds = SESSION_TTL_SECONDS) {
    const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
    const payload = `v1.${exp}`;
    const sig = await computeHmacHex(password, payload);
    return `${payload}.${sig}`;
}

export function parseCookieHeader(cookieHeader, name) {
    if (!cookieHeader) return '';
    const parts = cookieHeader.split(';');
    for (const part of parts) {
        const idx = part.indexOf('=');
        if (idx === -1) continue;
        const k = part.slice(0, idx).trim();
        if (k === name) {
            return decodeURIComponent(part.slice(idx + 1).trim());
        }
    }
    return '';
}

export async function verifySessionCookie(request, password) {
    if (!password) return false;
    const token = parseCookieHeader(request.headers.get('Cookie') || '', COOKIE_NAME);
    if (!token) return false;

    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'v1') return false;

    const exp = Number(parts[1]);
    if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
        return false;
    }

    const expectedSig = await computeHmacHex(password, `${parts[0]}.${parts[1]}`);
    return timingSafeEqualStr(parts[2], expectedSig);
}

export function isHttpsRequest(request) {
    try {
        return new URL(request.url).protocol === 'https:';
    } catch {
        return true;
    }
}

export function buildSessionCookie(token, isHttps, maxAge = SESSION_TTL_SECONDS) {
    const attrs = [
        `${COOKIE_NAME}=${encodeURIComponent(token)}`,
        'Path=/',
        'HttpOnly',
        'SameSite=Strict',
        `Max-Age=${maxAge}`
    ];
    if (isHttps) attrs.push('Secure');
    return attrs.join('; ');
}

export function buildClearCookie(isHttps) {
    const attrs = [
        `${COOKIE_NAME}=`,
        'Path=/',
        'HttpOnly',
        'SameSite=Strict',
        'Max-Age=0'
    ];
    if (isHttps) attrs.push('Secure');
    return attrs.join('; ');
}

export function jsonResp(payload, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store, max-age=0',
            'X-Robots-Tag': 'noindex, nofollow',
            ...extraHeaders
        }
    });
}
