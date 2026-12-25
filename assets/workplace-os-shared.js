/**
 * The Healthy Workplace OS — Shared Module Runtime
 * Handles:
 *  - ?embed=true detection (body.embed-mode)
 *  - Shared Team Context sync via localStorage ('workplace_os_context_v1') + workbench postMessage
 *  - Explored-module tracking ('wp_os_explored_v1') for the 0/12 workbench counter
 *  - Clipboard copy helpers + Operating Habit template rendering
 */
(function () {
    'use strict';

    const CTX_STORAGE_KEY = 'workplace_os_context_v1';
    const EXPLORED_KEY = 'wp_os_explored_v1';

    const DEFAULT_CTX = {
        teamSize: 15,
        workMode: 'hybrid',      // 'hybrid' | 'in-office' | 'remote'
        budgetMode: 'lean',      // 'lean' | 'funded'
        roleLens: 'manager',     // 'manager' | 'ic' | 'executive'
        avgSalary: 82000
    };

    // Detect embed mode immediately
    try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('embed') === 'true' || window.self !== window.top) {
            document.body.classList.add('embed-mode');
        }
    } catch { /* ignore */ }

    function loadContext() {
        try {
            const raw = localStorage.getItem(CTX_STORAGE_KEY);
            if (!raw) return { ...DEFAULT_CTX };
            const parsed = JSON.parse(raw);
            return {
                teamSize: Math.max(4, Math.min(500, Number(parsed.teamSize) || DEFAULT_CTX.teamSize)),
                workMode: ['hybrid', 'in-office', 'remote'].includes(parsed.workMode) ? parsed.workMode : DEFAULT_CTX.workMode,
                budgetMode: ['lean', 'funded'].includes(parsed.budgetMode) ? parsed.budgetMode : DEFAULT_CTX.budgetMode,
                roleLens: ['manager', 'ic', 'executive'].includes(parsed.roleLens) ? parsed.roleLens : DEFAULT_CTX.roleLens,
                avgSalary: Math.max(40000, Math.min(250000, Number(parsed.avgSalary) || DEFAULT_CTX.avgSalary))
            };
        } catch {
            return { ...DEFAULT_CTX };
        }
    }

    function saveContext(partial) {
        const next = { ...loadContext(), ...partial };
        try {
            localStorage.setItem(CTX_STORAGE_KEY, JSON.stringify(next));
        } catch { /* ignore */ }
        notifyListeners(next);
        try {
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'wpos-context-changed', ctx: next }, window.location.origin);
            }
        } catch { /* ignore */ }
        return next;
    }

    const listeners = new Set();
    function notifyListeners(ctx) {
        listeners.forEach(fn => {
            try { fn(ctx); } catch { /* ignore */ }
        });
    }

    function onContextChange(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
    }

    function markExplored(slug) {
        if (!slug) return;
        try {
            const raw = localStorage.getItem(EXPLORED_KEY);
            const list = raw ? JSON.parse(raw) : [];
            if (Array.isArray(list) && !list.includes(slug)) {
                list.push(slug);
                localStorage.setItem(EXPLORED_KEY, JSON.stringify(list));
            }
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'wpos-module-explored', slug }, window.location.origin);
            }
        } catch { /* ignore */ }
    }

    // Listen for live updates broadcast from the parent workbench drawer
    window.addEventListener('message', (e) => {
        if (e.origin !== window.location.origin) return;
        if (e.data && e.data.type === 'wpos-context-update' && e.data.ctx) {
            const merged = { ...loadContext(), ...e.data.ctx };
            try { localStorage.setItem(CTX_STORAGE_KEY, JSON.stringify(merged)); } catch { /* ignore */ }
            notifyListeners(merged);
            syncContextStripUI(merged);
        }
    });

    function syncContextStripUI(ctx) {
        const sizeEl = document.getElementById('wpCtxSize');
        const modeEl = document.getElementById('wpCtxMode');
        const budgetEl = document.getElementById('wpCtxBudget');
        const lensEl = document.getElementById('wpCtxLens');
        if (sizeEl) sizeEl.value = String(ctx.teamSize);
        if (modeEl) modeEl.value = ctx.workMode;
        if (budgetEl) budgetEl.value = ctx.budgetMode;
        if (lensEl) lensEl.value = ctx.roleLens;
    }

    function mountContextStrip(mountId) {
        const el = document.getElementById(mountId || 'wpContextMount');
        if (!el) return;
        const ctx = loadContext();
        el.innerHTML = `
            <div class="wp-context-strip" role="region" aria-label="Shared Team Context">
                <div class="wp-context-left">
                    <span class="wp-context-tag">Team Context</span>
                    <div class="wp-context-pills">
                        <select id="wpCtxSize" class="wp-ctx-select" aria-label="Team Size">
                            <option value="8" ${ctx.teamSize <= 10 ? 'selected' : ''}>8-Person Team</option>
                            <option value="15" ${ctx.teamSize > 10 && ctx.teamSize <= 22 ? 'selected' : ''}>15-Person Dept</option>
                            <option value="35" ${ctx.teamSize > 22 && ctx.teamSize <= 60 ? 'selected' : ''}>35-Person Division</option>
                            <option value="120" ${ctx.teamSize > 60 ? 'selected' : ''}>120-Person Org</option>
                        </select>
                        <select id="wpCtxMode" class="wp-ctx-select" aria-label="Work Mode">
                            <option value="hybrid" ${ctx.workMode === 'hybrid' ? 'selected' : ''}>Hybrid</option>
                            <option value="in-office" ${ctx.workMode === 'in-office' ? 'selected' : ''}>In-Office</option>
                            <option value="remote" ${ctx.workMode === 'remote' ? 'selected' : ''}>Remote</option>
                        </select>
                        <select id="wpCtxBudget" class="wp-ctx-select" aria-label="Budget Reality">
                            <option value="lean" ${ctx.budgetMode === 'lean' ? 'selected' : ''}>Lean / Tight Budget</option>
                            <option value="funded" ${ctx.budgetMode === 'funded' ? 'selected' : ''}>Funded Org</option>
                        </select>
                        <select id="wpCtxLens" class="wp-ctx-select" aria-label="Perspective">
                            <option value="manager" ${ctx.roleLens === 'manager' ? 'selected' : ''}>Manager Lens</option>
                            <option value="ic" ${ctx.roleLens === 'ic' ? 'selected' : ''}>Builder / IC Lens</option>
                            <option value="executive" ${ctx.roleLens === 'executive' ? 'selected' : ''}>Executive Lens</option>
                        </select>
                    </div>
                </div>
                <span class="wp-muted" style="font-size:0.75rem;">Synced across all 12 Healthy Workplace OS modules</span>
            </div>
        `;

        const bind = (id, key, transform) => {
            const node = document.getElementById(id);
            if (!node) return;
            node.addEventListener('change', () => {
                saveContext({ [key]: transform ? transform(node.value) : node.value });
            });
        };
        bind('wpCtxSize', 'teamSize', Number);
        bind('wpCtxMode', 'workMode');
        bind('wpCtxBudget', 'budgetMode');
        bind('wpCtxLens', 'roleLens');
    }

    async function copyText(text, btn, doneLabel) {
        const orig = btn ? btn.textContent : '';
        try {
            await navigator.clipboard.writeText(text);
            if (btn) btn.textContent = doneLabel || 'Copied ✓';
        } catch {
            // Fallback textarea
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); if (btn) btn.textContent = doneLabel || 'Copied ✓'; }
            catch { if (btn) btn.textContent = 'Copy Failed'; }
            ta.remove();
        }
        if (btn) window.setTimeout(() => { btn.textContent = orig; }, 1700);
    }

    function fmtMoney(n) {
        const sign = n < 0 ? '-' : '';
        return `${sign}$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderHabitDrawer(mountId, title, templates) {
        const el = document.getElementById(mountId);
        if (!el || !Array.isArray(templates)) return;
        el.innerHTML = `
            <details class="wp-habit-drawer">
                <summary>Steal the Operating Habit: ${escapeHtml(title)}</summary>
                <div class="wp-habit-body">
                    <div class="wp-template-grid">
                        ${templates.map((t, idx) => `
                            <article class="wp-template-card">
                                <div>
                                    <h4>${escapeHtml(t.title)}</h4>
                                    <p class="wp-muted" style="margin:0 0 0.5rem;font-size:0.78rem;">${escapeHtml(t.note || '')}</p>
                                    <pre class="wp-template-pre" id="wpTpl_${mountId}_${idx}">${escapeHtml(t.body)}</pre>
                                </div>
                                <button type="button" class="wp-btn" data-copy-tpl="wpTpl_${mountId}_${idx}">Copy Template</button>
                            </article>
                        `).join('')}
                    </div>
                </div>
            </details>
        `;
        el.querySelectorAll('[data-copy-tpl]').forEach(btn => {
            btn.addEventListener('click', () => {
                const pre = document.getElementById(btn.dataset.copyTpl);
                if (pre) copyText(pre.textContent, btn, 'Copied Template ✓');
            });
        });
    }

    // Export public helper
    window.WPOS = {
        loadContext,
        saveContext,
        onContextChange,
        markExplored,
        mountContextStrip,
        copyText,
        fmtMoney,
        escapeHtml,
        renderHabitDrawer
    };

    // Auto-track explored module on load
    const slug = document.body.dataset.moduleSlug;
    if (slug) markExplored(slug);
})();
