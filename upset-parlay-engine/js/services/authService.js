/**
 * Client service for Cloudflare Pages /api/parlay-auth endpoint.
 */

export async function checkSession() {
    try {
        const res = await fetch('/api/parlay-auth', {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store'
        });
        if (!res.ok) {
            return { authenticated: false, passwordConfigured: false, apiReachable: false };
        }
        const data = await res.json();
        return { ...data, apiReachable: true };
    } catch {
        // Static preview without Wrangler Functions (e.g., opening index.html directly)
        return {
            authenticated: false,
            passwordConfigured: false,
            apiReachable: false,
            isStaticPreview: true
        };
    }
}

export async function submitPasskey(password) {
    try {
        const res = await fetch('/api/parlay-auth', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.authenticated) {
            return { ok: true, ...data };
        }
        return {
            ok: false,
            status: res.status,
            error: data.error || 'ACCESS DENIED // INVALID PASSKEY',
            passwordConfigured: data.passwordConfigured
        };
    } catch {
        return {
            ok: false,
            status: 0,
            error: 'AUTH ENDPOINT UNREACHABLE // Deploy to Cloudflare Pages or run `npx wrangler pages dev .`'
        };
    }
}

export async function lockTerminalSession() {
    try {
        await fetch('/api/parlay-auth', {
            method: 'DELETE',
            credentials: 'same-origin'
        });
    } catch {
        // Ignore network errors on logout
    }
}
