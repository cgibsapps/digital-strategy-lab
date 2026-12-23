/**
 * Digital Strategy Lab — Flagship Multi-Module Workbench Runtime (v1.0)
 *
 * Zero-breakage modular shell that unites related standalone tools under one roof:
 *  - Keep-alive lazy iframe mounting (zero CSS/DOM ID collisions, preserved state across tabs)
 *  - Instant ?module=<slug> URL deep-linking & workflow next/prev stepping
 *  - Same-origin defensive embed normalization (handles tools without embed CSS & preserves ct-header controls)
 *  - Smooth ResizeObserver + MutationObserver auto-height sizing (zero double scrollbars)
 *  - Shared Workflow Context Strip saved in localStorage
 *  - Native superpowers for Human OS (8-key artifact meter + JSON backup/restore),
 *    Common Thread (synced Loom/Golden theme + Pure App share link), and Travel (Rollcall Live link)
 */
(function () {
    'use strict';

    const HUMAN_OS_KEYS = {
        'ordinary-tuesday-architect': 'humanos_ordinary_tuesday_v1',
        'upstairs-downstairs-sim': 'humanos_consultant_scripts_v1',
        'praise-monologue-xray': 'humanos_praise_sheet_v1',
        'stimulus-response-lab': 'humanos_stimulus_gap_v1',
        'gardener-carpenter-diagnostic': 'humanos_gardener_v1',
        'home-cue-studio': 'humanos_home_cue_v1',
        'anti-algorithm-learning-diet': 'humanos_learning_diet_v1',
        'monday-seminar-engine': 'humanos_monday_seminar_v1'
    };

    const suiteId = document.body.dataset.suite;
    const registry = window.LAB_WORKBENCH_REGISTRY;
    if (!suiteId || !registry || !Array.isArray(registry.workbenches)) return;

    const suite = registry.workbenches.find(w => w.id === suiteId);
    if (!suite) return;

    const specialMount = document.getElementById('wbSpecialMount');
    const contextMount = document.getElementById('wbContextMount');
    const navMount = document.getElementById('wbModuleNav');
    const activeTitleEl = document.getElementById('wbActiveTitle');
    const activeDescEl = document.getElementById('wbActiveDesc');
    const copyModuleLinkBtn = document.getElementById('wbCopyModuleLinkBtn');
    const openStandaloneLink = document.getElementById('wbOpenStandaloneLink');
    const stageEl = document.getElementById('wbStage');
    const loadingEl = document.getElementById('wbLoading');
    const prevBtn = document.getElementById('wbPrevBtn');
    const nextBtn = document.getElementById('wbNextBtn');
    const stepIndicator = document.getElementById('wbStepIndicator');

    const framesBySlug = new Map();
    const tabBtnsBySlug = new Map();
    const resizeObservers = new Map();

    let activeSlug = '';
    let activeCtTheme = 'loom';

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    async function copyToClipboard(text, btn, doneLabel) {
        const orig = btn.textContent;
        try {
            await navigator.clipboard.writeText(text);
            btn.textContent = doneLabel || 'Copied ✓';
        } catch {
            btn.textContent = 'Copy Failed';
        }
        window.setTimeout(() => { btn.textContent = orig; }, 2000);
    }

    // ------------------------------------------------------------------------
    // 1. Shared Workflow Context Strip (Persisted per Suite in localStorage)
    // ------------------------------------------------------------------------
    const CTX_KEY = `cgibsonlab_suite_ctx_${suite.id}_v1`;

    function loadContext() {
        try {
            const raw = localStorage.getItem(CTX_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch {
            return {};
        }
    }

    function saveContext(obj) {
        try {
            localStorage.setItem(CTX_KEY, JSON.stringify(obj));
        } catch { /* ignore quota */ }
    }

    function renderContextStrip() {
        if (!contextMount || !suite.contextFields || !suite.contextFields.length) return;
        const ctx = loadContext();

        const buildPreview = (data) => {
            const filled = suite.contextFields
                .map(f => (data[f.key] || '').trim())
                .filter(Boolean);
            return filled.length ? filled.join(' • ') : 'Optional — pin details here so they stay visible across every module';
        };

        const details = document.createElement('details');
        details.className = 'wb-context-card';
        const hasValues = suite.contextFields.some(f => Boolean((ctx[f.key] || '').trim()));
        if (hasValues) details.open = true;

        details.innerHTML = `
            <summary>
                <span><strong>${escapeHtml(suite.contextTitle || 'Shared Workflow Context')}</strong><span class="wb-context-preview" id="wbCtxPreview">${escapeHtml(buildPreview(ctx))}</span></span>
                <span style="font-size:0.75rem;color:var(--accent);white-space:nowrap;">Edit Context</span>
            </summary>
            <div class="wb-context-body">
                <div class="wb-context-grid">
                    ${suite.contextFields.map(f => `
                        <div class="wb-field">
                            <label for="wb_ctx_${escapeHtml(f.key)}">${escapeHtml(f.label)}</label>
                            <input type="text" id="wb_ctx_${escapeHtml(f.key)}" data-ctx-key="${escapeHtml(f.key)}" placeholder="${escapeHtml(f.placeholder || '')}" value="${escapeHtml(ctx[f.key] || '')}">
                        </div>
                    `).join('')}
                </div>
                <div class="wb-context-footer">
                    <span>Saved locally in your browser only (zero cloud accounts).</span>
                    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                        <button type="button" class="wb-btn subtle" id="wbCopyCtxBtn">Copy Context Summary</button>
                        <button type="button" class="wb-btn subtle" id="wbClearCtxBtn">Clear</button>
                    </div>
                </div>
            </div>
        `;
        contextMount.appendChild(details);

        const previewEl = details.querySelector('#wbCtxPreview');
        details.querySelectorAll('input[data-ctx-key]').forEach(inp => {
            inp.addEventListener('input', () => {
                const next = loadContext();
                next[inp.dataset.ctxKey] = inp.value;
                saveContext(next);
                if (previewEl) previewEl.textContent = buildPreview(next);
            });
        });

        const copyBtn = details.querySelector('#wbCopyCtxBtn');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                const cur = loadContext();
                const lines = [`[${suite.title}]`];
                suite.contextFields.forEach(f => {
                    const v = (cur[f.key] || '').trim();
                    if (v) lines.push(`${f.label}: ${v}`);
                });
                const mod = suite.modules.find(m => m.slug === activeSlug);
                if (mod) lines.push(`Active Module: ${mod.fullTitle || mod.tab}`);
                copyToClipboard(lines.join('\n'), copyBtn, 'Copied Summary ✓');
            });
        }

        const clearBtn = details.querySelector('#wbClearCtxBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                saveContext({});
                details.querySelectorAll('input[data-ctx-key]').forEach(inp => { inp.value = ''; });
                if (previewEl) previewEl.textContent = buildPreview({});
            });
        }
    }

    // ------------------------------------------------------------------------
    // 2. Special Superpower Bars (Human OS / Common Thread / Travel Rollcall)
    // ------------------------------------------------------------------------
    function hasStoredData(key) {
        try {
            const val = localStorage.getItem(key);
            if (!val) return false;
            const trimmed = val.trim();
            return trimmed.length > 2 && trimmed !== '{}' && trimmed !== '[]';
        } catch {
            return false;
        }
    }

    function refreshHumanOsStatus() {
        if (suite.specialMode !== 'human-os') return;
        let done = 0;
        const total = Object.keys(HUMAN_OS_KEYS).length;
        Object.entries(HUMAN_OS_KEYS).forEach(([slug, key]) => {
            const filled = hasStoredData(key);
            if (filled) done += 1;
            const btn = tabBtnsBySlug.get(slug);
            if (btn) {
                let badge = btn.querySelector('.wb-tab-check');
                if (filled && !badge) {
                    badge = document.createElement('span');
                    badge.className = 'wb-tab-check';
                    badge.title = 'Saved artifact in browser storage';
                    badge.textContent = '✓';
                    btn.appendChild(badge);
                } else if (!filled && badge) {
                    badge.remove();
                }
            }
        });

        const countEl = document.getElementById('wbHumanOsCount');
        const fillEl = document.getElementById('wbHumanOsFill');
        if (countEl) countEl.textContent = `${done} of ${total} Artifacts Saved`;
        if (fillEl) fillEl.style.width = `${Math.round((done / total) * 100)}%`;
    }

    function renderSpecialBar() {
        if (!specialMount || !suite.specialMode) return;

        if (suite.specialMode === 'human-os') {
            specialMount.innerHTML = `
                <div class="wb-special-bar">
                    <div class="wb-special-copy">
                        <div class="wb-special-title">
                            <span>Household Values Notebook Sync</span>
                            <span id="wbHumanOsCount" style="color:var(--accent);">0 of 8 Artifacts Saved</span>
                        </div>
                        <div class="wb-special-note">Every artifact you save across all 8 modules lives privately in your browser and feeds your Monday Seminar. Back up or restore all 8 in one file.</div>
                        <div class="wb-progress-track" aria-hidden="true"><div class="wb-progress-fill" id="wbHumanOsFill"></div></div>
                    </div>
                    <div class="wb-special-actions">
                        <button type="button" class="wb-btn primary" id="wbExportHumanOsBtn">Export Household Backup (.json)</button>
                        <button type="button" class="wb-btn" id="wbImportHumanOsBtn">Import Backup</button>
                        <input type="file" id="wbImportHumanOsFile" accept="application/json,.json" hidden>
                    </div>
                </div>
            `;

            const exportBtn = document.getElementById('wbExportHumanOsBtn');
            const importBtn = document.getElementById('wbImportHumanOsBtn');
            const fileInput = document.getElementById('wbImportHumanOsFile');

            exportBtn.addEventListener('click', () => {
                const payload = {
                    format: 'cgibsonlab-human-os-backup-v1',
                    exportedAt: new Date().toISOString(),
                    context: loadContext(),
                    artifacts: {}
                };
                Object.entries(HUMAN_OS_KEYS).forEach(([slug, key]) => {
                    const raw = localStorage.getItem(key);
                    if (raw) {
                        try { payload.artifacts[key] = JSON.parse(raw); }
                        catch { payload.artifacts[key] = raw; }
                    }
                });
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `human-os-household-backup-${new Date().toISOString().slice(0, 10)}.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            });

            importBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', async () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) return;
                try {
                    const text = await file.text();
                    const parsed = JSON.parse(text);
                    const artifacts = parsed.artifacts || {};
                    let restored = 0;
                    Object.values(HUMAN_OS_KEYS).forEach(key => {
                        if (artifacts[key] !== undefined) {
                            const strVal = typeof artifacts[key] === 'string' ? artifacts[key] : JSON.stringify(artifacts[key]);
                            localStorage.setItem(key, strVal);
                            restored += 1;
                        }
                    });
                    if (parsed.context && typeof parsed.context === 'object') {
                        saveContext(parsed.context);
                    }
                    refreshHumanOsStatus();
                    // Reload mounted frames so restored data renders immediately
                    framesBySlug.forEach(iframe => {
                        try { iframe.contentWindow.location.reload(); } catch { /* ignore */ }
                    });
                    importBtn.textContent = `Restored ${restored} Artifacts ✓`;
                    window.setTimeout(() => { importBtn.textContent = 'Import Backup'; }, 2400);
                } catch {
                    importBtn.textContent = 'Invalid JSON File';
                    window.setTimeout(() => { importBtn.textContent = 'Import Backup'; }, 2400);
                }
                fileInput.value = '';
            });

            window.addEventListener('storage', refreshHumanOsStatus);
            window.addEventListener('focus', refreshHumanOsStatus);
            window.setInterval(refreshHumanOsStatus, 3500);
        }

        if (suite.specialMode === 'common-thread') {
            try {
                const params = new URLSearchParams(window.location.search);
                const tParam = (params.get('theme') || '').toLowerCase();
                const saved = (localStorage.getItem('common_thread_theme') || '').toLowerCase();
                activeCtTheme = (tParam === 'golden' || tParam === 'loom') ? tParam : (saved === 'golden' ? 'golden' : 'loom');
            } catch {
                activeCtTheme = 'loom';
            }

            specialMount.innerHTML = `
                <div class="wb-special-bar">
                    <div class="wb-special-copy">
                        <div class="wb-special-title">Synced Common Thread Theme Studio</div>
                        <div class="wb-special-note">Flip between <strong>The Loom &amp; Stitch</strong> and <strong>Golden Hour Patio</strong> across all 4 modules—or copy a clean send-to-a-friend Pure App link.</div>
                    </div>
                    <div class="wb-special-actions">
                        <div class="wb-theme-toggle" role="group" aria-label="Switch Common Thread visual theme">
                            <button type="button" class="wb-theme-btn" data-ct-pick="loom" aria-pressed="${activeCtTheme === 'loom'}">The Loom &amp; Stitch</button>
                            <button type="button" class="wb-theme-btn" data-ct-pick="golden" aria-pressed="${activeCtTheme === 'golden'}">Golden Hour Patio</button>
                        </div>
                        <button type="button" class="wb-btn primary" id="wbCopyPureAppBtn">Copy Pure App Link</button>
                        <a href="/projects/common-thread-app/?app=true&theme=${activeCtTheme}" target="_blank" rel="noopener" class="wb-btn" id="wbOpenPureAppBtn">Open Pure App &#8599;</a>
                    </div>
                </div>
            `;

            const syncCtTheme = (theme) => {
                activeCtTheme = theme === 'golden' ? 'golden' : 'loom';
                try { localStorage.setItem('common_thread_theme', activeCtTheme); } catch { /* ignore */ }
                specialMount.querySelectorAll('.wb-theme-btn').forEach(b => {
                    b.setAttribute('aria-pressed', b.dataset.ctPick === activeCtTheme ? 'true' : 'false');
                });
                const openLink = document.getElementById('wbOpenPureAppBtn');
                if (openLink) openLink.href = `/projects/common-thread-app/?app=true&theme=${activeCtTheme}`;

                // Apply smoothly inside every mounted same-origin Common Thread iframe
                framesBySlug.forEach((iframe) => {
                    try {
                        const doc = iframe.contentDocument;
                        if (!doc) return;
                        doc.body.setAttribute('data-ct-theme', activeCtTheme);
                        const matchingBtn = doc.querySelector(`[data-theme="${activeCtTheme}"], [data-theme-choice="${activeCtTheme}"]`);
                        if (matchingBtn) matchingBtn.click();
                    } catch { /* ignore */ }
                });
            };

            specialMount.querySelectorAll('.wb-theme-btn').forEach(btn => {
                btn.addEventListener('click', () => syncCtTheme(btn.dataset.ctPick));
            });

            const copyPureBtn = document.getElementById('wbCopyPureAppBtn');
            copyPureBtn.addEventListener('click', () => {
                const url = `https://cgibsonlab.com/projects/common-thread-app/?app=true&theme=${activeCtTheme}`;
                copyToClipboard(url, copyPureBtn, 'Copied Pure App Link ✓');
            });
        }

        if (suite.specialMode === 'travel-rollcall') {
            specialMount.innerHTML = `
                <div class="wb-special-bar">
                    <div class="wb-special-copy">
                        <div class="wb-special-title">Zero-PII Planning Sandbox &bull; Ready to Host a Real Friend Trip?</div>
                        <div class="wb-special-note">Everything inside this suite runs locally in your browser with zero logins. When you're ready to host a real trip with PINs and live Cloudflare D1 sync, launch isolated Rollcall Live.</div>
                    </div>
                    <div class="wb-special-actions">
                        <a href="/projects/rollcall-live/" class="wb-btn primary">Launch Rollcall Live (v2) &#8599;</a>
                        <a href="/projects/rollcall-live/?app=true" class="wb-btn">Pure App Mode</a>
                    </div>
                </div>
            `;
        }
    }

    // ------------------------------------------------------------------------
    // 3. Build Module Navigation Bar (Grouped or Linear)
    // ------------------------------------------------------------------------
    function renderModuleNav() {
        if (!navMount) return;
        navMount.innerHTML = '';

        const groupsOrder = [];
        const byGroup = new Map();
        suite.modules.forEach(mod => {
            const g = mod.group || 'Modules';
            if (!byGroup.has(g)) {
                byGroup.set(g, []);
                groupsOrder.push(g);
            }
            byGroup.get(g).push(mod);
        });

        const showGroupLabels = groupsOrder.length > 1;
        const row = document.createElement('div');
        row.className = 'wb-group-row';
        row.setAttribute('role', 'tablist');
        row.setAttribute('aria-label', `${suite.title} modules`);

        groupsOrder.forEach(gName => {
            const cluster = document.createElement('div');
            cluster.className = 'wb-group-cluster';
            if (showGroupLabels) {
                const lbl = document.createElement('span');
                lbl.className = 'wb-group-label';
                lbl.textContent = gName;
                cluster.appendChild(lbl);
            }
            const tabWrap = document.createElement('div');
            tabWrap.className = 'wb-tabs';

            byGroup.get(gName).forEach(mod => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'wb-tab';
                btn.setAttribute('role', 'tab');
                btn.setAttribute('aria-selected', 'false');
                btn.dataset.moduleSlug = mod.slug;
                btn.title = mod.hint || mod.fullTitle || mod.tab;
                btn.textContent = mod.tab;
                btn.addEventListener('click', () => activateModule(mod.slug, { syncUrl: true }));
                tabWrap.appendChild(btn);
                tabBtnsBySlug.set(mod.slug, btn);
            });

            cluster.appendChild(tabWrap);
            row.appendChild(cluster);
        });

        navMount.appendChild(row);
    }

    // ------------------------------------------------------------------------
    // 4. Defensive Same-Origin Embed Normalization + Auto-Height Engine
    // ------------------------------------------------------------------------
    function measureAndResizeFrame(iframe) {
        try {
            const doc = iframe.contentDocument;
            if (!doc || !doc.body) return;
            const bodyHeight = doc.body.scrollHeight || 0;
            const docHeight = doc.documentElement ? doc.documentElement.scrollHeight : 0;
            const contentHeight = Math.max(bodyHeight, docHeight);
            const target = Math.max(600, contentHeight + 28);
            const current = parseInt(iframe.style.height || '0', 10);
            if (Math.abs(target - current) > 6) {
                iframe.style.height = `${target}px`;
            }
        } catch {
            // Cross-origin fallback
            iframe.style.height = '1200px';
        }
    }

    function normalizeEmbeddedFrame(iframe, slug) {
        try {
            const doc = iframe.contentDocument;
            if (!doc || !doc.body) return;

            doc.body.classList.add('embed-mode');

            if (suite.specialMode === 'common-thread') {
                doc.body.setAttribute('data-ct-theme', activeCtTheme);
            }

            // Inject defensive embed styles so EVERY tool (including aeo-grader,
            // big-tent-calibrator, ops-triage, and ct-header tools) renders cleanly inside the workbench
            if (!doc.getElementById('wb-embed-normalize')) {
                const st = doc.createElement('style');
                st.id = 'wb-embed-normalize';
                st.textContent = `
                    html, body { overflow-x: hidden; }
                    body.embed-mode { padding-bottom: 12px !important; }
                    body.embed-mode .embed-bar,
                    body.embed-mode .lab-nav,
                    body.embed-mode .tool-notes-drawer,
                    body.embed-mode .framing-grid,
                    body.embed-mode .framing-triad,
                    body.embed-mode .triad-grid,
                    body.embed-mode .guide-panel,
                    body.embed-mode .glossary-panel,
                    body.embed-mode .walkthrough,
                    body.embed-mode footer,
                    body.embed-mode .lab-footer {
                        display: none !important;
                    }
                    body.embed-mode header.tool-header:not(.ct-header),
                    body.embed-mode header.hero {
                        display: none !important;
                    }
                    body.embed-mode .tool-container,
                    body.embed-mode .page-wrap {
                        padding-top: 1rem !important;
                        padding-bottom: 1.5rem !important;
                    }
                `;
                doc.head.appendChild(st);
            }

            // If a Human OS child tool has its internal suiteSwitcher dropdown, wire it to switch parent tabs cleanly
            const internalSwitcher = doc.getElementById('suiteSwitcher');
            if (internalSwitcher && suite.specialMode === 'human-os') {
                internalSwitcher.addEventListener('change', (ev) => {
                    const val = String(ev.target.value || '');
                    const match = val.match(/\/projects\/([^\/]+)\//);
                    if (match && tabBtnsBySlug.has(match[1])) {
                        ev.preventDefault();
                        ev.stopImmediatePropagation();
                        activateModule(match[1], { syncUrl: true });
                    }
                }, true);
            }

            measureAndResizeFrame(iframe);

            if (resizeObservers.has(slug)) {
                try { resizeObservers.get(slug).disconnect(); } catch { /* ignore */ }
            }

            if (typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => measureAndResizeFrame(iframe));
                ro.observe(doc.body);
                resizeObservers.set(slug, ro);
            }

            const mo = new MutationObserver(() => measureAndResizeFrame(iframe));
            mo.observe(doc.body, { childList: true, subtree: true, attributes: true });

            // Re-check once fonts/charts settle
            window.setTimeout(() => measureAndResizeFrame(iframe), 350);
            window.setTimeout(() => measureAndResizeFrame(iframe), 1100);
        } catch {
            iframe.style.height = '1200px';
        }
    }

    function buildModuleUrl(slug) {
        const params = new URLSearchParams();
        params.set('embed', 'true');
        params.set('wb', suite.id);
        if (suite.specialMode === 'common-thread') {
            params.set('theme', activeCtTheme);
        }
        return `/projects/${slug}/?${params.toString()}`;
    }

    function ensureFrameMounted(slug) {
        if (framesBySlug.has(slug)) return framesBySlug.get(slug);

        const mod = suite.modules.find(m => m.slug === slug);
        const iframe = document.createElement('iframe');
        iframe.className = 'wb-frame';
        iframe.title = mod ? (mod.fullTitle || mod.tab) : slug;
        iframe.dataset.moduleSlug = slug;
        iframe.src = buildModuleUrl(slug);
        iframe.loading = 'eager';
        iframe.hidden = true;

        if (loadingEl) loadingEl.hidden = false;

        iframe.addEventListener('load', () => {
            normalizeEmbeddedFrame(iframe, slug);
            if (activeSlug === slug && loadingEl) {
                loadingEl.hidden = true;
            }
            refreshHumanOsStatus();
        });

        stageEl.appendChild(iframe);
        framesBySlug.set(slug, iframe);
        return iframe;
    }

    // ------------------------------------------------------------------------
    // 5. Activate Module & Sync URL / Workflow Footer
    // ------------------------------------------------------------------------
    function activateModule(slug, { syncUrl = false } = {}) {
        const idx = suite.modules.findIndex(m => m.slug === slug);
        const mod = idx >= 0 ? suite.modules[idx] : suite.modules[0];
        if (!mod) return;

        activeSlug = mod.slug;
        const activeIdx = suite.modules.findIndex(m => m.slug === activeSlug);

        tabBtnsBySlug.forEach((btn, s) => {
            btn.setAttribute('aria-selected', s === activeSlug ? 'true' : 'false');
        });

        if (activeTitleEl) activeTitleEl.textContent = mod.fullTitle || mod.tab;
        if (activeDescEl) activeDescEl.textContent = mod.desc || mod.hint || '';
        if (openStandaloneLink) openStandaloneLink.href = `/projects/${mod.slug}/`;

        const alreadyMounted = framesBySlug.has(mod.slug);
        const frame = ensureFrameMounted(mod.slug);

        framesBySlug.forEach((f, s) => {
            f.hidden = s !== activeSlug;
        });

        if (alreadyMounted) {
            if (loadingEl) loadingEl.hidden = true;
            measureAndResizeFrame(frame);
        }

        if (stepIndicator) {
            stepIndicator.textContent = `Module ${activeIdx + 1} of ${suite.modules.length} • ${mod.tab}`;
        }

        if (prevBtn) {
            const prevMod = suite.modules[activeIdx - 1];
            if (prevMod) {
                prevBtn.disabled = false;
                prevBtn.textContent = `← ${prevMod.tab}`;
                prevBtn.onclick = () => activateModule(prevMod.slug, { syncUrl: true });
            } else {
                prevBtn.disabled = true;
                prevBtn.textContent = '← Start of Suite';
                prevBtn.onclick = null;
            }
        }

        if (nextBtn) {
            const nextMod = suite.modules[activeIdx + 1];
            if (nextMod) {
                nextBtn.disabled = false;
                nextBtn.textContent = `${nextMod.tab} →`;
                nextBtn.onclick = () => activateModule(nextMod.slug, { syncUrl: true });
            } else {
                nextBtn.disabled = true;
                nextBtn.textContent = 'End of Suite ✓';
                nextBtn.onclick = null;
            }
        }

        try { sessionStorage.setItem(`wb_last_${suite.id}`, activeSlug); } catch { /* ignore */ }

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.set('module', activeSlug);
            window.history.replaceState({}, '', url.toString());
        }

        refreshHumanOsStatus();
    }

    if (copyModuleLinkBtn) {
        copyModuleLinkBtn.addEventListener('click', () => {
            const url = `https://cgibsonlab.com/projects/${suite.id}/?module=${encodeURIComponent(activeSlug)}`;
            copyToClipboard(url, copyModuleLinkBtn, 'Copied Module Link ✓');
        });
    }

    window.addEventListener('resize', () => {
        const curFrame = framesBySlug.get(activeSlug);
        if (curFrame) measureAndResizeFrame(curFrame);
    });

    // Boot
    renderSpecialBar();
    renderContextStrip();
    renderModuleNav();

    const params = new URLSearchParams(window.location.search);
    const requested = (params.get('module') || window.location.hash.replace(/^#/, '') || '').trim();
    let initialSlug = suite.modules[0].slug;
    if (requested && suite.modules.some(m => m.slug === requested)) {
        initialSlug = requested;
    } else {
        try {
            const remembered = sessionStorage.getItem(`wb_last_${suite.id}`);
            if (remembered && suite.modules.some(m => m.slug === remembered)) {
                initialSlug = remembered;
            }
        } catch { /* ignore */ }
    }

    activateModule(initialSlug, { syncUrl: false });
})();
