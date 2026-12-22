import { checkAuthSession, submitPasskey, lockTerminalSession } from '../services/authService.js';

export function initAuthGate({ onAuthenticated, onLocked }) {
    const authGate = document.getElementById('authGate');
    const appShell = document.getElementById('appShell');
    const form = document.getElementById('authForm');
    const input = document.getElementById('passkeyInput');
    const toggleBtn = document.getElementById('togglePasskeyBtn');
    const submitBtn = document.getElementById('authSubmitBtn');
    const statusMsg = document.getElementById('authStatusMsg');
    const envHint = document.getElementById('authEnvHint');
    const lockBtn = document.getElementById('lockTerminalBtn');

    function setStatus(text, tone = 'is-info') {
        if (!statusMsg) return;
        statusMsg.textContent = text;
        statusMsg.className = `auth-status ${tone}`;
    }

    function showShell(meta = {}) {
        if (authGate) authGate.hidden = true;
        if (appShell) appShell.hidden = false;
        onAuthenticated(meta);
    }

    function showGate(msg = '> LOCKED // ENTER PERSONAL WORKBENCH PASSKEY', tone = 'is-info') {
        if (appShell) appShell.hidden = true;
        if (authGate) authGate.hidden = false;
        setStatus(msg, tone);
        if (input) {
            input.value = '';
            setTimeout(() => input.focus(), 60);
        }
        onLocked();
    }

    toggleBtn?.addEventListener('click', () => {
        if (!input) return;
        const hidden = input.type === 'password';
        input.type = hidden ? 'text' : 'password';
        toggleBtn.textContent = hidden ? '[HIDE]' : '[SHOW]';
    });

    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = input?.value || '';
        if (!val.trim()) return;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = '[VERIFYING PASSKEY...]';
        }
        setStatus('> CHECKING ENCRYPTED ACCESS TOKEN...', 'is-info');

        const res = await submitPasskey(val);

        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = '[ENTER WORKBENCH]';
        }

        if (res.ok && res.authenticated) {
            setStatus('> ACCESS GRANTED // LOADING MACRO CONSTRUCT...', 'is-good');
            showShell(res);
        } else {
            setStatus(`> ${res.error || 'ACCESS DENIED — PASSKEY DID NOT MATCH.'}`, 'is-danger');
            input?.select();
        }
    });

    lockBtn?.addEventListener('click', async () => {
        await lockTerminalSession();
        showGate('> SESSION LOCKED // ENTER PASSKEY TO RE-ENTER', 'is-info');
    });

    return {
        async bootstrap() {
            const session = await checkAuthSession();
            if (session.localPreview && envHint) {
                envHint.hidden = false;
                envHint.innerHTML = '<strong>Local Static Preview Mode:</strong> Cloudflare Functions are not running locally, so type <code>PREVIEW</code> to test everything right now. Once pushed to Cloudflare Pages, your real <code>MACRO_ENGINE_PASSWORD</code> secret takes over automatically.';
            } else if (!session.configured && envHint) {
                envHint.hidden = false;
                envHint.innerHTML = '<strong>Setup Needed:</strong> Add <code>MACRO_ENGINE_PASSWORD</code> in Cloudflare Pages &rarr; Settings &rarr; Environment Variables, then redeploy.';
            } else if (envHint) {
                envHint.hidden = true;
            }

            if (session.authenticated) {
                showShell(session);
            } else {
                setStatus(
                    session.localPreview
                        ? '> LOCAL PREVIEW READY // TYPE "PREVIEW" TO TEST'
                        : '> SECURE WORKBENCH READY // ENTER YOUR PASSKEY',
                    'is-info'
                );
                input?.focus();
            }
        },
        forceLock(msg) {
            showGate(msg || '> SESSION EXPIRED // PLEASE RE-ENTER PASSKEY', 'is-warn');
        }
    };
}
