/**
 * Handles password authentication against /api/macro-auth (Cloudflare Pages HMAC cookie).
 * Automatically detects static local preview mode (when /api/macro-auth returns 404)
 * so you can test the UI locally before pushing to Cloudflare Pages.
 */

const LOCAL_PREVIEW_KEY = 'mce_local_preview_unlocked';

export async function checkAuthSession() {
    try {
        const res = await fetch('/api/macro-auth', {
            method: 'GET',
            credentials: 'same-origin',
            headers: { Accept: 'application/json' }
        });
        if (res.status === 404) {
            return {
                localPreview: true,
                configured: true,
                authenticated: sessionStorage.getItem(LOCAL_PREVIEW_KEY) === '1',
                hasFinnhub: false,
                hasKv: false
            };
        }
        const data = await res.json();
        return { localPreview: false, ...data };
    } catch {
        return {
            localPreview: true,
            configured: true,
            authenticated: sessionStorage.getItem(LOCAL_PREVIEW_KEY) === '1',
            hasFinnhub: false,
            hasKv: false
        };
    }
}

export async function submitPasskey(passkey) {
    try {
        const res = await fetch('/api/macro-auth', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ passkey })
        });
        if (res.status === 404) {
            if (String(passkey).trim().toLowerCase() === 'preview') {
                sessionStorage.setItem(LOCAL_PREVIEW_KEY, '1');
                return { ok: true, localPreview: true, authenticated: true };
            }
            return { ok: false, localPreview: true, error: 'Local static preview mode detected — type "PREVIEW" to test locally, or deploy to Cloudflare Pages for real server-side passkey protection.' };
        }
        const data = await res.json();
        return { ok: res.ok && data.ok, ...data };
    } catch {
        if (String(passkey).trim().toLowerCase() === 'preview') {
            sessionStorage.setItem(LOCAL_PREVIEW_KEY, '1');
            return { ok: true, localPreview: true, authenticated: true };
        }
        return { ok: false, localPreview: true, error: 'Offline preview mode — type "PREVIEW" to enter locally.' };
    }
}

export async function lockTerminalSession() {
    sessionStorage.removeItem(LOCAL_PREVIEW_KEY);
    try {
        await fetch('/api/macro-auth', { method: 'DELETE', credentials: 'same-origin' });
    } catch {
        // Ignore offline errors
    }
}
