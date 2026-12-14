import { checkSession, submitPasskey, lockTerminalSession } from '../services/authService.js';

export function initAuthGate({ onAuthenticated, onLocked }) {
    const gateEl = document.getElementById('authGate');
    const appEl = document.getElementById('appShell');
    const formEl = document.getElementById('authForm');
    const inputEl = document.getElementById('passkeyInput');
    const toggleBtn = document.getElementById('togglePasskeyBtn');
    const submitBtn = document.getElementById('authSubmitBtn');
    const statusEl = document.getElementById('authStatusMsg');
    const envNoteEl = document.getElementById('authEnvHint');
    const lockBtn = document.getElementById('lockTerminalBtn');

    function showGate(message = '', isError = false) {
        gateEl.hidden = false;
        appEl.hidden = true;
        if (message) {
            statusEl.textContent = message;
            statusEl.className = `auth-status ${isError ? 'is-error' : 'is-info'}`;
        }
        window.setTimeout(() => inputEl?.focus(), 60);
    }

    function showApp() {
        gateEl.hidden = true;
        appEl.hidden = false;
    }

    toggleBtn?.addEventListener('click', () => {
        const isPass = inputEl.type === 'password';
        inputEl.type = isPass ? 'text' : 'password';
        toggleBtn.textContent = isPass ? '[HIDE]' : '[SHOW]';
        inputEl.focus();
    });

    formEl?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const passkey = inputEl.value.trim();
        if (!passkey) {
            statusEl.textContent = '> PASSKEY REQUIRED // ENTER ACCESS KEY';
            statusEl.className = 'auth-status is-error';
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = '[DECRYPTING...]';
        statusEl.textContent = '> VERIFYING HMAC SIGNATURE AGAINST CLOUDFLARE SECRET...';
        statusEl.className = 'auth-status is-info';

        const result = await submitPasskey(passkey);
        submitBtn.disabled = false;
        submitBtn.textContent = '[JACK IN]';

        if (result.ok) {
            inputEl.value = '';
            statusEl.textContent = '> ACCESS GRANTED // LOADING MORNING SLATE...';
            statusEl.className = 'auth-status is-success';
            window.setTimeout(() => {
                showApp();
                onAuthenticated();
            }, 240);
        } else {
            statusEl.textContent = `> ${result.error}`;
            statusEl.className = 'auth-status is-error';
            inputEl.select();
        }
    });

    lockBtn?.addEventListener('click', async () => {
        await lockTerminalSession();
        showGate('> SESSION TERMINATED // ENTER PASSKEY TO RECONNECT', false);
        onLocked?.();
    });

    async function bootstrap() {
        statusEl.textContent = '> CHECKING ENCRYPTED SESSION TOKEN...';
        statusEl.className = 'auth-status is-info';

        const session = await checkSession();

        if (session.isLocalFallback) {
            envNoteEl.hidden = false;
            envNoteEl.innerHTML = 'LOCAL DEV MODE DETECTED: <code>PARLAY_ENGINE_PASSWORD</code> is not set in <code>.dev.vars</code>. Use local test passkey <code>matrix-local</code> (production always fails closed until set in Cloudflare).';
        } else if (!session.apiReachable) {
            envNoteEl.hidden = false;
            envNoteEl.innerHTML = 'STATIC FILE PREVIEW: Run <code>npx wrangler pages dev .</code> locally or deploy to Cloudflare Pages so <code>/api/parlay-auth</code> can verify your <code>PARLAY_ENGINE_PASSWORD</code> secret.';
        } else if (!session.passwordConfigured) {
            envNoteEl.hidden = false;
            envNoteEl.innerHTML = 'CLOUDFLARE SETUP REQUIRED: Add secret <code>PARLAY_ENGINE_PASSWORD</code> in Cloudflare Pages &rarr; Settings &rarr; Variables &amp; Secrets and redeploy.';
        } else {
            envNoteEl.hidden = true;
        }

        if (session.authenticated) {
            showApp();
            onAuthenticated();
        } else {
            showGate('> TERMINAL LOCKED // AUTHENTICATION REQUIRED', false);
        }
    }

    return {
        bootstrap,
        forceLock(msg) {
            showGate(msg || '> SESSION EXPIRED // RE-ENTER PASSKEY', true);
        }
    };
}
