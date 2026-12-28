/**
 * Digital Strategy Lab — Flagship Multi-Module Workbench Runtime (v2.0)
 *
 * Upgrades all 13 workbenches centrally:
 *  - Auto-open skippable 3-slide tutorial (localStorage per suite, replay via ? Tour or ?tour=1)
 *  - Compact top bar + collapsible Notes/Notebook drawer + consolidated ⋯ utility menu
 *  - Unified Studio Frame fusing the unmistakable SWITCH PART selector rail to the live stage
 *  - Sticky <=94px mobile switcher + Bottom Sheet module picker
 *  - Same-origin mobile compaction styles + auto-collapsed secondary <details> + floating Results ↓ / Inputs ↑ pill
 *  - Keep-alive iframe mounting, ?module= deep-linking, and Human OS / Common Thread / Rollcall integrations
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

    document.body.classList.add('wb-v2');

    // Preserve existing guide URL before streamlining top navigation
    const existingGuideAnchor = document.querySelector('.wb-nav a[href*="docs/guides/"]');
    const guideUrl = existingGuideAnchor
        ? existingGuideAnchor.href
        : `https://github.com/cgibsapps/digital-strategy-lab/blob/main/docs/guides/${suite.id}-guide.md`;

    const navInner = document.querySelector('.wb-nav-inner');
    const mainContainer = document.querySelector('.wb-container');
    const workbenchSection = document.querySelector('section[aria-label="Interactive module workbench"]');
    const navMount = document.getElementById('wbModuleNav');
    const stageEl = document.getElementById('wbStage');
    const loadingEl = document.getElementById('wbLoading');
    const prevBtn = document.getElementById('wbPrevBtn');
    const nextBtn = document.getElementById('wbNextBtn');
    const activeBarEl = document.querySelector('.wb-active-bar');
    const wfFooterEl = document.querySelector('.wb-workflow-footer');

    const framesBySlug = new Map();
    const tabBtnsBySlug = new Map();
    const sheetBtnsBySlug = new Map();
    const resizeObservers = new Map();

    let activeSlug = '';
    let activeGroupFilter = '__ALL__';
    let activeCtTheme = 'loom';
    let jumpMode = 'to-results'; // 'to-results' | 'to-inputs'

    // Build ordered group map
    const groupsOrder = [];
    const byGroup = new Map();
    suite.modules.forEach((mod, idx) => {
        const g = mod.group || 'Modules';
        if (!byGroup.has(g)) {
            byGroup.set(g, []);
            groupsOrder.push(g);
        }
        byGroup.get(g).push({ ...mod, index: idx });
    });

    // Show wing filter bar on 7+ module suites with 2+ distinct categories
    const useCategoryTabs = suite.modules.length >= 7 && groupsOrder.length >= 2;
    // Default to active wing only on balanced large suites (e.g. Agency Ops 4+4+4, Music 4+4)
    const balancedWings = useCategoryTabs && suite.modules.length >= 8 && groupsOrder.every(g => byGroup.get(g).length >= 2);

    const CTX_KEY = `cgibsonlab_suite_ctx_${suite.id}_v1`;
    const TOUR_KEY = `wb_tour_seen_${suite.id}_v1`;

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function padNum(n) {
        return String(n).padStart(2, '0');
    }

    function cleanTabLabel(tabText) {
        return String(tabText || '').replace(/^\d{2}\s+/, '').trim();
    }

    async function copyToClipboard(text, btn, doneLabel) {
        const orig = btn.textContent;
        try {
            await navigator.clipboard.writeText(text);
            btn.textContent = doneLabel || 'Copied ✓';
        } catch {
            btn.textContent = 'Copy Failed';
        }
        window.setTimeout(() => { btn.textContent = orig; }, 1800);
    }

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

    function countFilledContext() {
        if (!suite.contextFields || !suite.contextFields.length) return 0;
        const ctx = loadContext();
        return suite.contextFields.filter(f => Boolean((ctx[f.key] || '').trim())).length;
    }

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

    // ------------------------------------------------------------------------
    // 1. Compact Top Bar + Collapsible Notes/Backup Drawer + ⋯ Utility Menu
    // ------------------------------------------------------------------------
    let drawerPanel = null;
    let moreMenu = null;
    let moreBtn = null;
    let notesToggleBtn = null;

    if (suite.specialMode === 'common-thread') {
        try {
            const params = new URLSearchParams(window.location.search);
            const tParam = (params.get('theme') || '').toLowerCase();
            const saved = (localStorage.getItem('common_thread_theme') || '').toLowerCase();
            activeCtTheme = (tParam === 'golden' || tParam === 'loom') ? tParam : (saved === 'golden' ? 'golden' : 'loom');
        } catch {
            activeCtTheme = 'loom';
        }
    }

    function syncCommonThreadTheme(theme) {
        activeCtTheme = theme === 'golden' ? 'golden' : 'loom';
        try { localStorage.setItem('common_thread_theme', activeCtTheme); } catch { /* ignore */ }
        document.querySelectorAll('[data-ct-pick]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.ctPick === activeCtTheme ? 'true' : 'false');
        });
        const pureOpen = document.getElementById('wbMenuPureAppOpen');
        if (pureOpen) pureOpen.href = `/projects/common-thread-app/?app=true&theme=${activeCtTheme}`;
        framesBySlug.forEach(iframe => {
            try {
                const doc = iframe.contentDocument;
                if (!doc) return;
                doc.body.setAttribute('data-ct-theme', activeCtTheme);
                const btn = doc.querySelector(`[data-theme="${activeCtTheme}"], [data-theme-choice="${activeCtTheme}"]`);
                if (btn) btn.click();
            } catch { /* ignore */ }
        });
    }

    function buildTopBarAndDrawer() {
        if (!navInner || !mainContainer) return;

        const notesLabel = suite.specialMode === 'human-os'
            ? 'Notebook <span id="wbTopHoCount">0/8</span>'
            : (suite.specialMode === 'workplace-os'
                ? 'Team Context <span id="wbTopWposCount">0/12</span>'
                : (suite.specialMode === 'travel-rollcall' ? 'Trip Notes' : 'Notes'));

        navInner.innerHTML = `
            <div class="wb-nav-left">
                <a href="/" class="wb-back-link" aria-label="Back to Digital Strategy Lab">&larr; <span class="wb-back-word">Lab</span></a>
                <span class="wb-nav-sep" aria-hidden="true">/</span>
                <span class="wb-nav-suite-title" title="${escapeHtml(suite.title)}">
                    <span class="wb-title-desktop">${escapeHtml(suite.title)}</span>
                    <span class="wb-title-mobile">${escapeHtml(suite.shortTitle || suite.title)}</span>
                </span>
            </div>
            <div class="wb-nav-right">
                ${suite.specialMode === 'common-thread' ? `
                    <div class="wb-nav-theme" role="group" aria-label="Common Thread theme">
                        <button type="button" class="wb-nav-theme-btn" data-ct-pick="loom" aria-pressed="${activeCtTheme === 'loom'}">Loom</button>
                        <button type="button" class="wb-nav-theme-btn" data-ct-pick="golden" aria-pressed="${activeCtTheme === 'golden'}">Golden</button>
                    </div>
                ` : ''}
                <button type="button" class="wb-nav-btn" id="wbNotesToggleBtn" aria-expanded="false" aria-controls="wbCollapsibleDrawer">
                    ${notesLabel}<span class="wb-dot-indicator" id="wbNotesDot" hidden></span>
                </button>
                <button type="button" class="wb-nav-btn wb-blueprint-btn" id="wbBlueprintBtn" aria-label="How this module is built and Element X-Ray">How It's Built</button>
                <button type="button" class="wb-nav-btn accent" id="wbTourTriggerBtn" aria-label="Open workbench tour">? Tour</button>
                <div class="wb-more-wrap">
                    <button type="button" class="wb-nav-btn wb-more-btn" id="wbMoreBtn" aria-haspopup="menu" aria-expanded="false" aria-label="More workbench actions">&ctdot;</button>
                    <div class="wb-more-menu" id="wbMoreMenu" role="menu" hidden>
                        <button type="button" class="wb-more-item" role="menuitem" id="wbMenuCopyLink">Copy Direct Part Link</button>
                        <a href="/projects/${escapeHtml(suite.modules[0].slug)}/" target="_blank" rel="noopener" class="wb-more-item" role="menuitem" id="wbMenuOpenStandalone">Open Active Part Standalone &#8599;</a>
                        ${suite.specialMode === 'travel-rollcall' ? `
                            <div class="wb-more-divider"></div>
                            <a href="/projects/rollcall-live/" class="wb-more-item is-accent" role="menuitem">Launch Rollcall Live (v2) &#8599;</a>
                            <a href="/projects/rollcall-live/?app=true" class="wb-more-item" role="menuitem">Rollcall Pure App Mode &#8599;</a>
                        ` : ''}
                        ${suite.specialMode === 'common-thread' ? `
                            <div class="wb-more-divider"></div>
                            <button type="button" class="wb-more-item" role="menuitem" id="wbMenuPureAppCopy">Copy Pure Consumer App Link</button>
                            <a href="/projects/common-thread-app/?app=true&theme=${activeCtTheme}" target="_blank" rel="noopener" class="wb-more-item is-accent" role="menuitem" id="wbMenuPureAppOpen">Open Pure Consumer App &#8599;</a>
                        ` : ''}
                        <div class="wb-more-divider"></div>
                        <button type="button" class="wb-more-item is-accent" role="menuitem" id="wbMenuBlueprint">How This Part Is Built (Blueprint)</button>
                        <button type="button" class="wb-more-item" role="menuitem" id="wbMenuXray">Inspect Elements (Live X-Ray)</button>
                        <a href="${escapeHtml(guideUrl)}" target="_blank" rel="noopener" class="wb-more-item" role="menuitem">Read Full Written Guide &#8599;</a>
                        <button type="button" class="wb-more-item" role="menuitem" id="wbMenuReplayTour">Replay Workbench Tour</button>
                    </div>
                </div>
            </div>
        `;

        drawerPanel = document.createElement('section');
        drawerPanel.id = 'wbCollapsibleDrawer';
        drawerPanel.className = 'wb-drawer';
        drawerPanel.hidden = true;
        drawerPanel.setAttribute('aria-label', 'Shared notes and workbench tools');

        const ctx = loadContext();
        let specialHtml = '';
        if (suite.specialMode === 'workplace-os') {
            const WPOS_CTX_KEY = 'workplace_os_context_v1';
            const WPOS_EXP_KEY = 'wp_os_explored_v1';
            const loadWposCtx = () => {
                try { return Object.assign({ teamSize: 15, workMode: 'hybrid', budgetMode: 'lean', roleLens: 'manager', avgSalary: 82000 }, JSON.parse(localStorage.getItem(WPOS_CTX_KEY) || '{}')); }
                catch { return { teamSize: 15, workMode: 'hybrid', budgetMode: 'lean', roleLens: 'manager', avgSalary: 82000 }; }
            };
            const updateWposProgress = () => {
                let count = 0;
                try {
                    const list = JSON.parse(localStorage.getItem(WPOS_EXP_KEY) || '[]');
                    if (Array.isArray(list)) count = Math.min(12, list.length);
                } catch { /* ignore */ }
                const topEl = document.getElementById('wbTopWposCount');
                const cntEl = document.getElementById('wbWposCount');
                const fillEl = document.getElementById('wbWposFill');
                if (topEl) topEl.textContent = `${count}/12`;
                if (cntEl) cntEl.textContent = `${count} of 12 Simulators Explored`;
                if (fillEl) fillEl.style.width = `${Math.round((count / 12) * 100)}%`;
            };
            const syncWposControls = () => {
                const c = loadWposCtx();
                const sEl = document.getElementById('wbWposSize');
                const bEl = document.getElementById('wbWposBudget');
                if (sEl) sEl.value = String(c.teamSize);
                if (bEl) bEl.value = c.budgetMode;
            };
            const broadcastWposCtx = (partial) => {
                const next = Object.assign(loadWposCtx(), partial);
                try { localStorage.setItem(WPOS_CTX_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                framesBySlug.forEach(iframe => {
                    try { iframe.contentWindow.postMessage({ type: 'wpos-context-update', ctx: next }, window.location.origin); }
                    catch { /* ignore */ }
                });
            };
            document.getElementById('wbWposSize')?.addEventListener('change', (e) => broadcastWposCtx({ teamSize: Number(e.target.value) }));
            document.getElementById('wbWposBudget')?.addEventListener('change', (e) => broadcastWposCtx({ budgetMode: e.target.value }));
            document.getElementById('wbExportWposBtn')?.addEventListener('click', () => {
                const c = loadWposCtx();
                const notes = loadContext();
                const md = [
                    '# Healthy Workplace OS — Executive Operating Playbook',
                    `Generated: ${new Date().toISOString().slice(0, 10)}`,
                    `Team Size: ${c.teamSize} | Work Mode: ${c.workMode} | Budget Mode: ${c.budgetMode} | Perspective: ${c.roleLens}`,
                    notes.orgNote ? `Department: ${notes.orgNote}` : '',
                    notes.topChallenge ? `Top Bottleneck: ${notes.topChallenge}` : '',
                    notes.nextHabit ? `First Habit to Install: ${notes.nextHabit}` : '',
                    '',
                    '## Core Operating Habits Across All 12 Workplace Challenges',
                    '1. Signal Loss: Monday 5-Bullet Context Relay + Team Capability Ledger + Visible Front Door + 3-Line Decision Receipts.',
                    '2. Rumor Vacuum: 4-Lane Decision Window (What Changed / Why Now / Fixed vs. Open Input / Exact Next Update Date).',
                    '3. Leadership Handover: Day-7 Keep / Pause / Evolve Ledger + Internal-First Promotion Audit before hiring middle management.',
                    '4. Invisible Work Ledger: Permanent Before/After Impact Receipts + Mic Access & Real Trust (even at $0 extra payroll).',
                    '5. Glass Box Ladder: Annual COLA Floor + Published Level Milestones + 5-Day SLA on unconventional staff pitches.',
                    '6. Motivation Equalizer: Clear the Fair Pay & Respect floor first, then run 1:1 discovery instead of blanket perks.',
                    '7. Flexibility Stress Test: Task-Matched Presence (in-person for physical anchors; anywhere for deep craft & virtual syncs).',
                    '8. Culture Drift: Manage noise without policing morale; replace "try harder" guilt with honest constraints and impartial standards.',
                    '9. Tolerance Tax: Independent speak-up channel + swift accountability regardless of title + active 30/60/90 anti-retaliation checks.',
                    '10. Stack Friction Tax: 5-Question Before-You-Buy Gate + Locked-Keys Advocacy OR formal Strategy & Stack-Owner Pivot.',
                    '11. Ownership Fog: Single-Threaded Owner (DRI) + Visible Front-Door Intake + Weekly Risk Flags before issues hit clients.',
                    '12. Day One Without a Map: Pre-Day-1 Keys & Gatekeeper Map + Cultural Peer Buddy + Co-Authored 30-60-90 Charter for solo specialists.'
                ].filter(Boolean).join('\n');
                const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `healthy-workplace-playbook-${new Date().toISOString().slice(0, 10)}.md`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            });
            window.addEventListener('message', (e) => {
                if (e.origin !== window.location.origin || !e.data) return;
                if (e.data.type === 'wpos-module-explored') updateWposProgress();
                if (e.data.type === 'wpos-context-changed') syncWposControls();
            });
            syncWposControls();
            updateWposProgress();
        }

        if (suite.specialMode === 'human-os') {
            specialHtml = `
                <div class="wb-drawer-special">
                    <div class="wb-drawer-special-meta">
                        <strong>Household Notebook Sync</strong>
                        <span id="wbHumanOsCount">0 of 8 Artifacts Saved</span>
                        <div class="wb-progress-track" aria-hidden="true"><div class="wb-progress-fill" id="wbHumanOsFill"></div></div>
                    </div>
                    <div class="wb-drawer-special-actions">
                        <button type="button" class="wb-btn primary" id="wbExportHumanOsBtn">Export Backup (.json)</button>
                        <button type="button" class="wb-btn" id="wbImportHumanOsBtn">Import Backup</button>
                        <input type="file" id="wbImportHumanOsFile" accept="application/json,.json" hidden>
                    </div>
                </div>
            `;
        } else if (suite.specialMode === 'workplace-os') {
            specialHtml = `
                <div class="wb-drawer-special">
                    <div class="wb-drawer-special-meta">
                        <strong>Healthy Workplace OS &bull; Live Team Context</strong>
                        <span id="wbWposCount">0 of 12 Simulators Explored</span>
                        <div class="wb-progress-track" aria-hidden="true"><div class="wb-progress-fill" id="wbWposFill"></div></div>
                    </div>
                    <div class="wb-drawer-special-actions">
                        <select id="wbWposSize" class="wb-btn" aria-label="Team Size">
                            <option value="8">8-Person Team</option>
                            <option value="15" selected>15-Person Dept</option>
                            <option value="35">35-Person Division</option>
                            <option value="120">120-Person Org</option>
                        </select>
                        <select id="wbWposBudget" class="wb-btn" aria-label="Budget Reality">
                            <option value="lean">Lean / Tight Budget</option>
                            <option value="funded">Funded Org</option>
                        </select>
                        <button type="button" class="wb-btn primary" id="wbExportWposBtn">Export Playbook (.md)</button>
                    </div>
                </div>
            `;
        } else if (suite.specialMode === 'travel-rollcall') {
            specialHtml = `
                <div class="wb-drawer-special">
                    <div class="wb-drawer-special-meta">
                        <strong>Zero-PII Sandbox</strong>
                        <span>Need live PINs &amp; friend sync? Launch isolated Rollcall Live.</span>
                    </div>
                    <div class="wb-drawer-special-actions">
                        <a href="/projects/rollcall-live/" class="wb-btn primary">Launch Rollcall Live (v2) &#8599;</a>
                    </div>
                </div>
            `;
        }

        const fieldsHtml = (suite.contextFields && suite.contextFields.length) ? `
            <div class="wb-drawer-head">
                <div>
                    <strong>${escapeHtml(suite.contextTitle || 'Shared Notes')}</strong>
                    <span class="wb-drawer-sub">Saved privately in your browser across all ${suite.modules.length} parts.</span>
                </div>
                <div class="wb-drawer-actions">
                    <button type="button" class="wb-btn subtle" id="wbCopyCtxBtn">Copy Notes</button>
                    <button type="button" class="wb-btn subtle" id="wbClearCtxBtn">Clear</button>
                    <button type="button" class="wb-btn subtle" id="wbCloseDrawerBtn" aria-label="Close drawer">Done</button>
                </div>
            </div>
            <div class="wb-context-grid">
                ${suite.contextFields.map(f => `
                    <div class="wb-field">
                        <label for="wb_ctx_${escapeHtml(f.key)}">${escapeHtml(f.label)}</label>
                        <input type="text" id="wb_ctx_${escapeHtml(f.key)}" data-ctx-key="${escapeHtml(f.key)}" placeholder="${escapeHtml(f.placeholder || '')}" value="${escapeHtml(ctx[f.key] || '')}">
                    </div>
                `).join('')}
            </div>
        ` : '';

        drawerPanel.innerHTML = `${specialHtml}${fieldsHtml}`;

        if (workbenchSection && workbenchSection.parentNode) {
            workbenchSection.parentNode.insertBefore(drawerPanel, workbenchSection);
        }

        notesToggleBtn = document.getElementById('wbNotesToggleBtn');
        moreBtn = document.getElementById('wbMoreBtn');
        moreMenu = document.getElementById('wbMoreMenu');

        const toggleDrawer = (force) => {
            const nextOpen = typeof force === 'boolean' ? force : drawerPanel.hidden;
            drawerPanel.hidden = !nextOpen;
            if (notesToggleBtn) notesToggleBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        };

        notesToggleBtn?.addEventListener('click', () => toggleDrawer());
        drawerPanel.querySelector('#wbCloseDrawerBtn')?.addEventListener('click', () => toggleDrawer(false));

        const updateNotesDot = () => {
            const dot = document.getElementById('wbNotesDot');
            if (dot) dot.hidden = countFilledContext() === 0;
        };
        updateNotesDot();

        drawerPanel.querySelectorAll('input[data-ctx-key]').forEach(inp => {
            inp.addEventListener('input', () => {
                const next = loadContext();
                next[inp.dataset.ctxKey] = inp.value;
                saveContext(next);
                updateNotesDot();
            });
        });

        drawerPanel.querySelector('#wbCopyCtxBtn')?.addEventListener('click', (e) => {
            const cur = loadContext();
            const lines = [`[${suite.title}]`];
            (suite.contextFields || []).forEach(f => {
                const v = (cur[f.key] || '').trim();
                if (v) lines.push(`${f.label}: ${v}`);
            });
            const mod = suite.modules.find(m => m.slug === activeSlug);
            if (mod) lines.push(`Active Part: ${cleanTabLabel(mod.tab)}`);
            copyToClipboard(lines.join('\n'), e.currentTarget, 'Copied ✓');
        });

        drawerPanel.querySelector('#wbClearCtxBtn')?.addEventListener('click', () => {
            saveContext({});
            drawerPanel.querySelectorAll('input[data-ctx-key]').forEach(inp => { inp.value = ''; });
            updateNotesDot();
        });

        document.querySelectorAll('[data-ct-pick]').forEach(btn => {
            btn.addEventListener('click', () => syncCommonThreadTheme(btn.dataset.ctPick));
        });

        if (suite.specialMode === 'human-os') {
            const exportBtn = document.getElementById('wbExportHumanOsBtn');
            const importBtn = document.getElementById('wbImportHumanOsBtn');
            const fileInput = document.getElementById('wbImportHumanOsFile');

            exportBtn?.addEventListener('click', () => {
                const payload = {
                    format: 'cgibsonlab-human-os-backup-v1',
                    exportedAt: new Date().toISOString(),
                    context: loadContext(),
                    artifacts: {}
                };
                Object.entries(HUMAN_OS_KEYS).forEach(([, key]) => {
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

            importBtn?.addEventListener('click', () => fileInput?.click());
            fileInput?.addEventListener('change', async () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) return;
                try {
                    const parsed = JSON.parse(await file.text());
                    const artifacts = parsed.artifacts || {};
                    let restored = 0;
                    Object.values(HUMAN_OS_KEYS).forEach(key => {
                        if (artifacts[key] !== undefined) {
                            const strVal = typeof artifacts[key] === 'string' ? artifacts[key] : JSON.stringify(artifacts[key]);
                            localStorage.setItem(key, strVal);
                            restored += 1;
                        }
                    });
                    if (parsed.context && typeof parsed.context === 'object') saveContext(parsed.context);
                    refreshHumanOsStatus();
                    framesBySlug.forEach(iframe => {
                        try { iframe.contentWindow.location.reload(); } catch { /* ignore */ }
                    });
                    importBtn.textContent = `Restored ${restored} ✓`;
                    window.setTimeout(() => { importBtn.textContent = 'Import Backup'; }, 2200);
                } catch {
                    importBtn.textContent = 'Invalid JSON';
                    window.setTimeout(() => { importBtn.textContent = 'Import Backup'; }, 2200);
                }
                fileInput.value = '';
            });

            window.addEventListener('storage', refreshHumanOsStatus);
            window.addEventListener('focus', refreshHumanOsStatus);
            window.setInterval(refreshHumanOsStatus, 3500);
        }

        const toggleMore = (force) => {
            if (!moreMenu || !moreBtn) return;
            const nextOpen = typeof force === 'boolean' ? force : moreMenu.hidden;
            moreMenu.hidden = !nextOpen;
            moreBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        };
        moreBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMore();
        });
        document.addEventListener('click', (e) => {
            if (moreMenu && !moreMenu.hidden && !moreMenu.contains(e.target) && e.target !== moreBtn) {
                toggleMore(false);
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && moreMenu && !moreMenu.hidden) toggleMore(false);
        });

        document.getElementById('wbMenuCopyLink')?.addEventListener('click', (e) => {
            const url = `https://cgibsonlab.com/projects/${suite.id}/?module=${encodeURIComponent(activeSlug)}`;
            copyToClipboard(url, e.currentTarget, 'Copied Link ✓');
        });
        document.getElementById('wbMenuPureAppCopy')?.addEventListener('click', (e) => {
            const url = `https://cgibsonlab.com/projects/common-thread-app/?app=true&theme=${activeCtTheme}`;
            copyToClipboard(url, e.currentTarget, 'Copied App Link ✓');
        });
        const bpMenuBtn = document.getElementById('wbMenuBlueprint');
        if (bpMenuBtn) {
            bpMenuBtn.dataset.bpWired = '1';
            bpMenuBtn.addEventListener('click', () => {
                closeMoreMenu();
                window.CGIBSONLAB_BLUEPRINT?.open('overview');
            });
        }
        const xrayMenuBtn = document.getElementById('wbMenuXray');
        if (xrayMenuBtn) {
            xrayMenuBtn.dataset.bpWired = '1';
            xrayMenuBtn.addEventListener('click', () => {
                closeMoreMenu();
                window.CGIBSONLAB_BLUEPRINT?.startXray();
            });
        }
        const topBpBtn = document.getElementById('wbBlueprintBtn');
        if (topBpBtn) {
            topBpBtn.dataset.bpWired = '1';
            topBpBtn.addEventListener('click', () => {
                window.CGIBSONLAB_BLUEPRINT?.open('overview');
            });
        }
        document.getElementById('wbMenuReplayTour')?.addEventListener('click', () => {
            toggleMore(false);
            openTour(0);
        });
        document.getElementById('wbTourTriggerBtn')?.addEventListener('click', () => openTour(0));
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
                    badge.textContent = '✓';
                    btn.appendChild(badge);
                } else if (!filled && badge) {
                    badge.remove();
                }
            }
        });
        const topCount = document.getElementById('wbTopHoCount');
        const drawerCount = document.getElementById('wbHumanOsCount');
        const fillEl = document.getElementById('wbHumanOsFill');
        if (topCount) topCount.textContent = `${done}/${total}`;
        if (drawerCount) drawerCount.textContent = `${done} of ${total} Artifacts Saved`;
        if (fillEl) fillEl.style.width = `${Math.round((done / total) * 100)}%`;
    }

    // ------------------------------------------------------------------------
    // 2. Unified Studio Frame: Explicit Selector Rail + Sticky Mobile Switcher
    // ------------------------------------------------------------------------
    let mobileBarEl = null;
    let bottomSheetEl = null;

    function closeBottomSheet() {
        if (!bottomSheetEl || bottomSheetEl.hidden) return;
        bottomSheetEl.hidden = true;
        document.body.style.overflow = '';
        document.getElementById('wbMobPickerBtn')?.setAttribute('aria-expanded', 'false');
        updateMobileJumpPill();
    }

    function buildStudioAndSelector() {
        if (!workbenchSection || !navMount) return;
        workbenchSection.classList.add('wb-studio');

        // Compact 1-line theme strip on desktop (hidden on phones)
        const themeLine = document.createElement('div');
        themeLine.className = 'wb-studio-intro';
        const themeTag = (suite.tour && suite.tour.themeLabel) ? suite.tour.themeLabel : `${suite.modules.length}-Part Suite`;
        const shortTagline = suite.shortTagline || suite.tagline || '';
        themeLine.innerHTML = `
            <span class="wb-theme-pill">${escapeHtml(themeTag)}</span>
            <p class="wb-studio-tagline">${escapeHtml(shortTagline)}</p>
        `;
        workbenchSection.insertBefore(themeLine, navMount);

        // Mobile Sticky Switcher Bar (<= 768px)
        mobileBarEl = document.createElement('div');
        mobileBarEl.className = 'wb-mobile-switcher';
        mobileBarEl.innerHTML = `
            <button type="button" class="wb-mob-step" id="wbMobPrev" aria-label="Previous part">&lsaquo;</button>
            <button type="button" class="wb-mob-picker-btn" id="wbMobPickerBtn" aria-haspopup="dialog" aria-expanded="false">
                <span class="wb-mob-pos" id="wbMobPos">01/${padNum(suite.modules.length)}</span>
                <span class="wb-mob-name" id="wbMobName">${escapeHtml(cleanTabLabel(suite.modules[0].tab))}</span>
                <span class="wb-mob-caret" aria-hidden="true">&#9662;</span>
            </button>
            <button type="button" class="wb-mob-step" id="wbMobNext" aria-label="Next part">&rsaquo;</button>
        `;
        workbenchSection.insertBefore(mobileBarEl, navMount);

        // Bottom Sheet Module Picker (for Mobile)
        bottomSheetEl = document.createElement('div');
        bottomSheetEl.className = 'wb-sheet-backdrop';
        bottomSheetEl.id = 'wbBottomSheet';
        bottomSheetEl.hidden = true;
        bottomSheetEl.innerHTML = `
            <div class="wb-sheet" role="dialog" aria-modal="true" aria-labelledby="wbSheetTitle">
                <div class="wb-sheet-handle" aria-hidden="true"></div>
                <div class="wb-sheet-head">
                    <div>
                        <span class="wb-sheet-kicker">${escapeHtml(suite.shortTitle || suite.title)}</span>
                        <h2 id="wbSheetTitle">Switch Part (${suite.modules.length} Connected Tools)</h2>
                    </div>
                    <button type="button" class="wb-sheet-close" id="wbSheetClose" aria-label="Close picker">&times;</button>
                </div>
                <div class="wb-sheet-body">
                    ${groupsOrder.map(gName => `
                        <div class="wb-sheet-group">
                            ${groupsOrder.length > 1 ? `<div class="wb-sheet-group-lbl">${escapeHtml(gName)}</div>` : ''}
                            ${byGroup.get(gName).map(mod => `
                                <button type="button" class="wb-sheet-item" data-sheet-slug="${escapeHtml(mod.slug)}">
                                    <span class="wb-sheet-num">${padNum(mod.index + 1)}</span>
                                    <span class="wb-sheet-copy">
                                        <strong>${escapeHtml(cleanTabLabel(mod.tab))}</strong>
                                        <span>${escapeHtml(mod.hint || '')}</span>
                                    </span>
                                    <span class="wb-sheet-active-mark" aria-hidden="true">Active</span>
                                </button>
                            `).join('')}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        document.body.appendChild(bottomSheetEl);

        bottomSheetEl.querySelectorAll('[data-sheet-slug]').forEach(btn => {
            sheetBtnsBySlug.set(btn.dataset.sheetSlug, btn);
            btn.addEventListener('click', () => {
                activateModule(btn.dataset.sheetSlug, { syncUrl: true });
                closeBottomSheet();
            });
        });

        const openBottomSheet = () => {
            bottomSheetEl.hidden = false;
            document.body.style.overflow = 'hidden';
            document.getElementById('wbMobPickerBtn')?.setAttribute('aria-expanded', 'true');
            updateMobileJumpPill();
            const activeItem = sheetBtnsBySlug.get(activeSlug);
            if (activeItem) activeItem.scrollIntoView({ block: 'nearest' });
        };

        document.getElementById('wbMobPickerBtn')?.addEventListener('click', openBottomSheet);
        document.getElementById('wbSheetClose')?.addEventListener('click', closeBottomSheet);
        bottomSheetEl.addEventListener('click', (e) => {
            if (e.target === bottomSheetEl) closeBottomSheet();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !bottomSheetEl.hidden) closeBottomSheet();
        });

        // Desktop Selector Rail
        navMount.className = 'wb-selector-rail';
        navMount.innerHTML = `
            <div class="wb-selector-top">
                <div class="wb-selector-label">
                    <span class="wb-selector-dot" aria-hidden="true"></span>
                    <span>SWITCH PART</span>
                    <span class="wb-selector-count" id="wbSelectorCount">1 of ${suite.modules.length}</span>
                </div>
                ${useCategoryTabs ? `
                    <div class="wb-wing-bar" id="wbWingBar" role="group" aria-label="Filter parts by section">
                        <button type="button" class="wb-wing-btn" data-wing="__ALL__" aria-pressed="false">All (${suite.modules.length})</button>
                        ${groupsOrder.map(g => `
                            <button type="button" class="wb-wing-btn" data-wing="${escapeHtml(g)}" aria-pressed="false">${escapeHtml(g)} <span>${byGroup.get(g).length}</span></button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            <div class="wb-tab-strip" id="wbTabStrip" role="tablist" aria-label="${escapeHtml(suite.title)} parts"></div>
        `;

        const tabStrip = document.getElementById('wbTabStrip');
        suite.modules.forEach((mod, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'wb-tab';
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', 'false');
            btn.dataset.moduleSlug = mod.slug;
            btn.dataset.groupName = mod.group || 'Modules';
            btn.title = mod.hint || mod.fullTitle || mod.tab;
            btn.innerHTML = `<span class="wb-tab-num">${padNum(idx + 1)}</span><span class="wb-tab-text">${escapeHtml(cleanTabLabel(mod.tab))}</span>`;
            btn.addEventListener('click', () => activateModule(mod.slug, { syncUrl: true }));
            tabStrip.appendChild(btn);
            tabBtnsBySlug.set(mod.slug, btn);
        });

        tabStrip.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            const visibleTabs = Array.from(tabStrip.querySelectorAll('.wb-tab:not([hidden])'));
            const curIdx = visibleTabs.indexOf(document.activeElement);
            if (curIdx === -1) return;
            e.preventDefault();
            const nextIdx = e.key === 'ArrowRight'
                ? (curIdx + 1) % visibleTabs.length
                : (curIdx - 1 + visibleTabs.length) % visibleTabs.length;
            visibleTabs[nextIdx].focus();
            visibleTabs[nextIdx].click();
        });

        if (useCategoryTabs) {
            document.querySelectorAll('.wb-wing-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    applyWingFilter(btn.dataset.wing, { autoSelectFirst: true });
                });
            });
        }

        // Sleek 1-line orientation strip
        if (activeBarEl) {
            activeBarEl.innerHTML = `
                <div class="wb-active-inline">
                    <span class="wb-active-num" id="wbActiveNum">01</span>
                    <strong class="wb-active-name" id="wbActiveTitle"></strong>
                    <span class="wb-active-dash" aria-hidden="true">&mdash;</span>
                    <span class="wb-active-hint" id="wbActiveDesc"></span>
                </div>
                <div class="wb-active-steppers">
                    <button type="button" class="wb-step-icon" id="wbMiniPrev" aria-label="Previous part" title="Previous part">&lsaquo;</button>
                    <span class="wb-step-indicator" id="wbStepIndicator">1 / ${suite.modules.length}</span>
                    <button type="button" class="wb-step-icon" id="wbMiniNext" aria-label="Next part" title="Next part">&rsaquo;</button>
                </div>
            `;
        }

        if (wfFooterEl) {
            const midSpan = wfFooterEl.querySelector('.wb-step-indicator');
            if (midSpan) midSpan.textContent = `Part 1 of ${suite.modules.length}`;
        }
    }

    function applyWingFilter(wingName, { autoSelectFirst = false } = {}) {
        activeGroupFilter = wingName;
        document.querySelectorAll('.wb-wing-btn').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.wing === wingName ? 'true' : 'false');
        });
        tabBtnsBySlug.forEach(btn => {
            btn.hidden = wingName !== '__ALL__' && btn.dataset.groupName !== wingName;
        });
        if (autoSelectFirst && wingName !== '__ALL__') {
            const activeMod = suite.modules.find(m => m.slug === activeSlug);
            if (!activeMod || (activeMod.group || 'Modules') !== wingName) {
                const firstInWing = byGroup.get(wingName)?.[0];
                if (firstInWing) activateModule(firstInWing.slug, { syncUrl: true, keepWing: true });
            }
        }
    }

    // ------------------------------------------------------------------------
    // 3. Built-In Skippable 3-Slide Workbench Tutorial (Auto-Open First Visit)
    // ------------------------------------------------------------------------
    let tourBackdrop = null;
    let tourSlideIdx = 0;

    function markTourSeen() {
        try { localStorage.setItem(TOUR_KEY, '1'); } catch { /* ignore */ }
    }

    function hasSeenTour() {
        try { return localStorage.getItem(TOUR_KEY) === '1'; } catch { return false; }
    }

    function buildTourModal() {
        tourBackdrop = document.createElement('div');
        tourBackdrop.className = 'wb-tour-backdrop';
        tourBackdrop.id = 'wbTourModal';
        tourBackdrop.hidden = true;

        const t = suite.tour || {};
        const themeLabel = t.themeLabel || `${suite.modules.length}-Part Workbench`;
        const headline = t.headline || `One theme, ${suite.modules.length} connected tools.`;
        const whyCopy = t.why || `${suite.problem || ''} ${suite.howItWorks || ''}`.trim();
        const tipCopy = t.tip || 'Switch parts anytime in the top selector—every tool keeps your work live while you move between tabs.';

        tourBackdrop.innerHTML = `
            <div class="wb-tour-card" role="dialog" aria-modal="true" aria-labelledby="wbTourTitle">
                <div class="wb-tour-top">
                    <span class="wb-tour-badge">${escapeHtml(themeLabel)}</span>
                    <button type="button" class="wb-tour-skip-top" id="wbTourSkipTop">Skip Tour &times;</button>
                </div>

                <div class="wb-tour-slides">
                    <div class="wb-tour-slide" data-slide="0">
                        <p class="wb-tour-step-lbl">1 of 3 &bull; Why This Bench Exists</p>
                        <h2 id="wbTourTitle">${escapeHtml(headline)}</h2>
                        <p class="wb-tour-body">${escapeHtml(whyCopy)}</p>
                        <div class="wb-tour-tip">
                            <strong>Good to know:</strong> ${escapeHtml(tipCopy)}
                        </div>
                    </div>

                    <div class="wb-tour-slide" data-slide="1" hidden>
                        <p class="wb-tour-step-lbl">2 of 3 &bull; How the ${suite.modules.length} Parts Fit Together</p>
                        <h2>Pick any part to jump straight in</h2>
                        <div class="wb-tour-map">
                            ${groupsOrder.map(gName => `
                                <div class="wb-tour-group">
                                    ${groupsOrder.length > 1 ? `<div class="wb-tour-group-lbl">${escapeHtml(gName)}</div>` : ''}
                                    ${byGroup.get(gName).map(mod => `
                                        <button type="button" class="wb-tour-part" data-tour-jump="${escapeHtml(mod.slug)}">
                                            <span class="wb-tour-part-num">${padNum(mod.index + 1)}</span>
                                            <span class="wb-tour-part-copy">
                                                <strong>${escapeHtml(cleanTabLabel(mod.tab))}${mod.index === 0 ? ' <em class="wb-start-pill">Start Here</em>' : ''}</strong>
                                                <span>${escapeHtml(mod.hint || '')}</span>
                                            </span>
                                            <span class="wb-tour-part-go" aria-hidden="true">&rarr;</span>
                                        </button>
                                    `).join('')}
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="wb-tour-slide" data-slide="2" hidden>
                        <p class="wb-tour-step-lbl">3 of 3 &bull; How to Use It</p>
                        <h2>Three quick controls</h2>
                        <ul class="wb-tour-rules">
                            <li><strong>Switch parts without losing work:</strong> Use the <em>Switch Part</em> bar at the top (or the sticky dropdown on mobile). Every tool stays live in memory.</li>
                            <li><strong>Optional notes &amp; links:</strong> Tap <em>${suite.specialMode === 'human-os' ? 'Notebook' : 'Notes'}</em> in the top bar for shared context, and <em>&ctdot;</em> to copy deep-links, open standalone, or read the full guide.</li>
                            <li><strong>Replay anytime:</strong> Hit <em>? Tour</em> in the top bar whenever you want a quick map of the bench.</li>
                        </ul>
                    </div>
                </div>

                <div class="wb-tour-footer">
                    <button type="button" class="wb-tour-link" id="wbTourSkipBottom">Skip Tour</button>
                    <div class="wb-tour-dots" aria-hidden="true">
                        <span class="wb-tour-dot is-active" data-dot="0"></span>
                        <span class="wb-tour-dot" data-dot="1"></span>
                        <span class="wb-tour-dot" data-dot="2"></span>
                    </div>
                    <div class="wb-tour-nav">
                        <button type="button" class="wb-btn subtle" id="wbTourPrev" hidden>Back</button>
                        <button type="button" class="wb-btn primary" id="wbTourNext">Next &rarr;</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(tourBackdrop);

        tourBackdrop.querySelector('#wbTourSkipTop')?.addEventListener('click', closeTour);
        tourBackdrop.querySelector('#wbTourSkipBottom')?.addEventListener('click', closeTour);
        tourBackdrop.addEventListener('click', (e) => {
            if (e.target === tourBackdrop) closeTour();
        });

        tourBackdrop.querySelector('#wbTourPrev')?.addEventListener('click', () => showTourSlide(tourSlideIdx - 1));
        tourBackdrop.querySelector('#wbTourNext')?.addEventListener('click', () => {
            if (tourSlideIdx < 2) showTourSlide(tourSlideIdx + 1);
            else closeTour();
        });

        tourBackdrop.querySelectorAll('[data-tour-jump]').forEach(btn => {
            btn.addEventListener('click', () => {
                activateModule(btn.dataset.tourJump, { syncUrl: true });
                closeTour();
            });
        });

        document.addEventListener('keydown', (e) => {
            if (tourBackdrop.hidden) return;
            if (e.key === 'Escape') closeTour();
            if (e.key === 'ArrowRight' && tourSlideIdx < 2) showTourSlide(tourSlideIdx + 1);
            if (e.key === 'ArrowLeft' && tourSlideIdx > 0) showTourSlide(tourSlideIdx - 1);
        });
    }

    function showTourSlide(idx) {
        tourSlideIdx = Math.max(0, Math.min(2, idx));
        tourBackdrop.querySelectorAll('.wb-tour-slide').forEach(s => {
            s.hidden = Number(s.dataset.slide) !== tourSlideIdx;
        });
        tourBackdrop.querySelectorAll('.wb-tour-dot').forEach(d => {
            d.classList.toggle('is-active', Number(d.dataset.dot) === tourSlideIdx);
        });
        const prev = tourBackdrop.querySelector('#wbTourPrev');
        const next = tourBackdrop.querySelector('#wbTourNext');
        if (prev) prev.hidden = tourSlideIdx === 0;
        if (next) {
            next.textContent = tourSlideIdx === 2
                ? `Start Using ${suite.shortTitle || 'Bench'} →`
                : 'Next →';
        }
    }

    function openTour(startSlide = 0) {
        if (!tourBackdrop) return;
        showTourSlide(startSlide);
        tourBackdrop.hidden = false;
        document.body.style.overflow = 'hidden';
        updateMobileJumpPill();
    }

    function closeTour() {
        if (!tourBackdrop) return;
        markTourSeen();
        tourBackdrop.hidden = true;
        document.body.style.overflow = '';
        updateMobileJumpPill();
    }

    // ------------------------------------------------------------------------
    // 4. Mobile Floating Jump Pill (Results ↓ <-> Inputs ↑)
    // ------------------------------------------------------------------------
    let jumpPill = null;

    function buildMobileJumpPill() {
        jumpPill = document.createElement('button');
        jumpPill.type = 'button';
        jumpPill.className = 'wb-mobile-jump-pill';
        jumpPill.id = 'wbMobileJumpPill';
        jumpPill.hidden = true;
        jumpPill.textContent = 'Results ↓';
        document.body.appendChild(jumpPill);

        jumpPill.addEventListener('click', () => {
            const frame = framesBySlug.get(activeSlug);
            if (!frame) return;
            const frameTop = frame.getBoundingClientRect().top + window.scrollY;
            if (jumpMode === 'to-results') {
                const resultsOffset = findResultsOffsetInFrame(frame);
                window.scrollTo({ top: Math.max(0, frameTop + resultsOffset - 104), behavior: 'smooth' });
            } else {
                window.scrollTo({ top: Math.max(0, frameTop - 104), behavior: 'smooth' });
            }
        });

        window.addEventListener('scroll', updateMobileJumpPill, { passive: true });
        window.addEventListener('resize', () => { const f = framesBySlug.get(activeSlug); if (f) scheduleMeasureFrame(f); updateMobileJumpPill(); }, { passive: true });
    }

    function findResultsOffsetInFrame(iframe) {
        try {
            const doc = iframe.contentDocument;
            if (!doc || !doc.body) return Math.round(iframe.offsetHeight * 0.45);
            const selectors = [
                '#results', '#resultsContainer', '#dashboardRoot', '#qaPreviewRoot',
                '#metricsSummaryRoot', '#podSummaryRoot', '#blueprintPreview', '#festPlanRoot',
                '[id*="result" i]', '[id*="output" i]', '[id*="verdict" i]',
                '[id*="summary" i]', '[id*="dashboard" i]', '[id*="preview" i]',
                '.results-panel', '.output-panel', '.preview-panel', 'canvas'
            ];
            for (const sel of selectors) {
                const el = doc.querySelector(sel);
                if (el && el.offsetHeight > 40) {
                    const top = el.getBoundingClientRect().top;
                    if (top > 180) return top;
                }
            }
            return Math.round(doc.body.scrollHeight * 0.42);
        } catch {
            return Math.round(iframe.offsetHeight * 0.45);
        }
    }

    function updateMobileJumpPill() {
        if (!jumpPill) return;
        const isMobile = window.innerWidth <= 768;
        const frame = framesBySlug.get(activeSlug);
        const modalOpen = (tourBackdrop && !tourBackdrop.hidden) || (bottomSheetEl && !bottomSheetEl.hidden);
        if (!isMobile || !frame || frame.hidden || modalOpen) {
            jumpPill.hidden = true;
            return;
        }
        const frameH = frame.offsetHeight || 0;
        if (frameH < window.innerHeight * 1.45) {
            jumpPill.hidden = true;
            return;
        }
        const frameTop = frame.getBoundingClientRect().top + window.scrollY;
        const resultsY = frameTop + findResultsOffsetInFrame(frame);
        const currentY = window.scrollY + 140;

        if (currentY < resultsY - 120) {
            jumpMode = 'to-results';
            jumpPill.textContent = 'Results ↓';
        } else {
            jumpMode = 'to-inputs';
            jumpPill.textContent = 'Inputs ↑';
        }

        // Lift cleanly above .wb-workflow-footer whenever the footer enters the bottom of the screen
        let bottomOffset = 14;
        if (wfFooterEl) {
            const wfRect = wfFooterEl.getBoundingClientRect();
            if (wfRect.top < window.innerHeight - 8) {
                bottomOffset = Math.max(14, Math.min(window.innerHeight - 160, Math.ceil(window.innerHeight - wfRect.top) + 10));
            }
        }
        jumpPill.style.bottom = `calc(${bottomOffset}px + env(safe-area-inset-bottom))`;
        jumpPill.hidden = false;
    }

    // ------------------------------------------------------------------------
    // 5. Same-Origin Embed Normalization + Mobile Compaction + True Auto-Height
    // ------------------------------------------------------------------------
    const frameMeasureTimers = new WeakMap();

    function computeTrueContentHeight(doc, win) {
        const body = doc.body;
        if (!body) return 420;
        const bodyRect = body.getBoundingClientRect();
        const bodyCs = win.getComputedStyle(body);
        const padBottom = parseFloat(bodyCs.paddingBottom) || 0;
        let maxBottom = 0;

        for (const el of Array.from(body.children)) {
            if (!el || el.hidden) continue;
            const tag = el.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'TEMPLATE' || tag === 'NOSCRIPT') continue;
            const cls = typeof el.className === 'string' ? el.className : '';
            if (/(?:lab-jargon-popover|lab-bp-|lab-xray-|toast|modal-backdrop|overlay-backdrop)/i.test(cls)) continue;
            const cs = win.getComputedStyle(el);
            if (!cs || cs.display === 'none' || cs.visibility === 'hidden') continue;
            if (cs.position === 'fixed' || cs.position === 'absolute') continue;
            const r = el.getBoundingClientRect();
            if (r.height <= 0 && r.width <= 0) continue;
            const mb = parseFloat(cs.marginBottom) || 0;
            const bottom = (r.bottom - bodyRect.top) + mb;
            if (bottom > maxBottom) maxBottom = bottom;
        }

        if (maxBottom < 120) {
            maxBottom = body.offsetHeight || 420;
        }
        const minH = window.innerWidth <= 768 ? 340 : 480;
        return Math.max(minH, Math.ceil(maxBottom + padBottom) + 8);
    }

    function measureAndResizeFrame(iframe) {
        try {
            const doc = iframe.contentDocument;
            const win = iframe.contentWindow;
            if (!doc || !doc.body || !win) return;
            const target = computeTrueContentHeight(doc, win);
            const current = parseInt(iframe.style.height || '0', 10);
            if (Math.abs(target - current) > 4) {
                iframe.style.height = `${target}px`;
            }
        } catch {
            iframe.style.height = '960px';
        }
        updateMobileJumpPill();
    }

    function scheduleMeasureFrame(iframe) {
        const existing = frameMeasureTimers.get(iframe);
        if (existing) clearTimeout(existing);
        frameMeasureTimers.set(iframe, setTimeout(() => {
            frameMeasureTimers.delete(iframe);
            measureAndResizeFrame(iframe);
        }, 65));
    }

    function normalizeEmbeddedFrame(iframe, slug) {
        try {
            const doc = iframe.contentDocument;
            if (!doc || !doc.body) return;

            doc.body.classList.add('embed-mode');
            if (suite.specialMode === 'common-thread') {
                doc.body.setAttribute('data-ct-theme', activeCtTheme);
            }

            if (!doc.getElementById('wb-embed-normalize')) {
                const st = doc.createElement('style');
                st.id = 'wb-embed-normalize';
                st.textContent = `
                    html, body {
                        overflow-x: clip !important;
                        height: auto !important;
                        min-height: 0 !important;
                    }
                    body.embed-mode {
                        height: auto !important;
                        min-height: 0 !important;
                        padding-bottom: 14px !important;
                    }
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
                        padding-top: 0.95rem !important;
                        padding-bottom: 1.25rem !important;
                    }
                    @media (max-width: 768px) {
                        body.embed-mode .tool-container,
                        body.embed-mode .page-wrap,
                        body.embed-mode main {
                            padding-left: 0.7rem !important;
                            padding-right: 0.7rem !important;
                            padding-top: 0.7rem !important;
                        }
                        body.embed-mode .panel,
                        body.embed-mode .card,
                        body.embed-mode section[class*="panel"],
                        body.embed-mode section[class*="card"] {
                            padding: 0.8rem !important;
                            margin-bottom: 0.75rem !important;
                        }
                        body.embed-mode [class*="grid"] {
                            gap: 0.65rem !important;
                        }
                        body.embed-mode h1 { font-size: 1.3rem !important; line-height: 1.2 !important; }
                        body.embed-mode h2 { font-size: 1.1rem !important; line-height: 1.25 !important; }
                        html, body, body.embed-mode {
                            overflow-x: clip !important;
                            max-width: 100% !important;
                        }
                        body.embed-mode .grid-2,
                        body.embed-mode .grid-3,
                        body.embed-mode .grid-4,
                        body.embed-mode .split-layout,
                        body.embed-mode .two-col,
                        body.embed-mode .two-column,
                        body.embed-mode .main-grid,
                        body.embed-mode .workspace-grid,
                        body.embed-mode .app-grid,
                        body.embed-mode .dashboard-grid,
                        body.embed-mode .tool-grid {
                            grid-template-columns: minmax(0, 1fr) !important;
                        }
                        body.embed-mode [class*="grid"] > *,
                        body.embed-mode [class*="layout"] > *,
                        body.embed-mode .panel,
                        body.embed-mode .card {
                            min-width: 0 !important;
                            max-width: 100% !important;
                        }
                        body.embed-mode input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
                        body.embed-mode select,
                        body.embed-mode textarea {
                            font-size: 16px !important;
                            max-width: 100% !important;
                        }
                        body.embed-mode textarea {
                            min-height: 88px !important;
                            line-height: 1.48 !important;
                        }
                        body.embed-mode button,
                        body.embed-mode .btn {
                            min-height: 40px;
                        }
                        body.embed-mode img,
                        body.embed-mode svg,
                        body.embed-mode canvas {
                            max-width: 100% !important;
                            height: auto;
                        }
                        body.embed-mode th,
                        body.embed-mode td,
                        body.embed-mode button,
                        body.embed-mode .btn,
                        body.embed-mode [class*="badge"] {
                            word-break: normal !important;
                        }
                        body.embed-mode table:not(.lab-mob-card-table) {
                            display: block !important;
                            width: 100% !important;
                            max-width: 100% !important;
                            overflow-x: auto !important;
                            -webkit-overflow-scrolling: touch;
                        }
                        body.embed-mode table:not(.lab-mob-card-table) th,
                        body.embed-mode table:not(.lab-mob-card-table) td {
                            min-width: 96px;
                        }
                        body.embed-mode pre,
                        body.embed-mode code {
                            max-width: 100% !important;
                            overflow-x: auto !important;
                            white-space: pre-wrap !important;
                            word-break: break-word !important;
                        }
                    }
                `;
                doc.head.appendChild(st);
            }

            if (window.innerWidth <= 768) {
                doc.querySelectorAll('details[open]:not([data-keep-open])').forEach(d => {
                    if (!d.querySelector('input, select, textarea')) d.open = false;
                });
            }

            const internalSwitcher = doc.getElementById('suiteSwitcher');
            if (internalSwitcher && suite.specialMode === 'human-os') {
                internalSwitcher.addEventListener('change', (ev) => {
                    const match = String(ev.target.value || '').match(/\/projects\/([^\/]+)\//);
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
                const ro = new ResizeObserver(() => scheduleMeasureFrame(iframe));
                const mainTarget = doc.querySelector('main, .tool-container, .page-wrap') || doc.body;
                ro.observe(mainTarget);
                if (mainTarget !== doc.body) ro.observe(doc.body);
                resizeObservers.set(slug, ro);
            }
            const mo = new MutationObserver((mutations) => {
                let relevant = false;
                for (const m of mutations) {
                    const t = m.target;
                    if (t && t.closest && t.closest('.lab-jargon-popover, .lab-bp-drawer, .lab-xray-popover')) continue;
                    relevant = true;
                    break;
                }
                if (relevant) scheduleMeasureFrame(iframe);
            });
            mo.observe(doc.body, { childList: true, subtree: true });

            // Trigger immediate re-measure on <details> toggle or picker change inside iframe
            doc.addEventListener('toggle', () => scheduleMeasureFrame(iframe), true);
            doc.addEventListener('change', () => scheduleMeasureFrame(iframe), true);

            window.setTimeout(() => measureAndResizeFrame(iframe), 220);
            window.setTimeout(() => measureAndResizeFrame(iframe), 850);
        } catch {
            iframe.style.height = '1100px';
        }
    }

    function buildModuleUrl(slug) {
        const params = new URLSearchParams();
        params.set('embed', 'true');
        params.set('wb', suite.id);
        if (suite.specialMode === 'common-thread') params.set('theme', activeCtTheme);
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
            if (activeSlug === slug && loadingEl) loadingEl.hidden = true;
            refreshHumanOsStatus();
        });

        stageEl.appendChild(iframe);
        framesBySlug.set(slug, iframe);
        return iframe;
    }

    // ------------------------------------------------------------------------
    // 6. Activate Module & Keep All Selectors / Steppers / URL in Sync
    // ------------------------------------------------------------------------
    function activateModule(slug, { syncUrl = false, keepWing = false } = {}) {
        const idx = suite.modules.findIndex(m => m.slug === slug);
        const mod = idx >= 0 ? suite.modules[idx] : suite.modules[0];
        if (!mod) return;

        activeSlug = mod.slug;
        const activeIdx = suite.modules.findIndex(m => m.slug === activeSlug);
        const modGroup = mod.group || 'Modules';
        const cleanName = cleanTabLabel(mod.tab);

        if (useCategoryTabs && !keepWing) {
            const desiredWing = balancedWings ? modGroup : '__ALL__';
            if (activeGroupFilter !== '__ALL__' && activeGroupFilter !== modGroup) {
                applyWingFilter(modGroup);
            } else if (!activeGroupFilter) {
                applyWingFilter(desiredWing);
            }
        }

        tabBtnsBySlug.forEach((btn, s) => {
            btn.setAttribute('aria-selected', s === activeSlug ? 'true' : 'false');
        });
        sheetBtnsBySlug.forEach((btn, s) => {
            btn.classList.toggle('is-active', s === activeSlug);
        });

        const numStr = padNum(activeIdx + 1);
        const countEl = document.getElementById('wbSelectorCount');
        const activeNumEl = document.getElementById('wbActiveNum');
        const activeTitleEl = document.getElementById('wbActiveTitle');
        const activeDescEl = document.getElementById('wbActiveDesc');
        const stepEl = document.getElementById('wbStepIndicator');
        const mobPosEl = document.getElementById('wbMobPos');
        const mobNameEl = document.getElementById('wbMobName');
        const menuStandalone = document.getElementById('wbMenuOpenStandalone');

        if (countEl) countEl.textContent = `${activeIdx + 1} of ${suite.modules.length}`;
        if (activeNumEl) activeNumEl.textContent = numStr;
        if (activeTitleEl) activeTitleEl.textContent = cleanName;
        if (activeDescEl) activeDescEl.textContent = mod.hint || mod.desc || '';
        if (stepEl) stepEl.textContent = `${activeIdx + 1} / ${suite.modules.length}`;
        if (mobPosEl) mobPosEl.textContent = `${numStr}/${padNum(suite.modules.length)}`;
        if (mobNameEl) mobNameEl.textContent = cleanName;
        if (menuStandalone) menuStandalone.href = `/projects/${mod.slug}/`;

        const wfMid = wfFooterEl?.querySelector('.wb-step-indicator');
        if (wfMid) wfMid.textContent = `Part ${activeIdx + 1} of ${suite.modules.length}`;

        const alreadyMounted = framesBySlug.has(mod.slug);
        const frame = ensureFrameMounted(mod.slug);
        framesBySlug.forEach((f, s) => { f.hidden = s !== activeSlug; });

        if (alreadyMounted) {
            if (loadingEl) loadingEl.hidden = true;
            measureAndResizeFrame(frame);
        }

        const prevMod = suite.modules[activeIdx - 1];
        const nextMod = suite.modules[activeIdx + 1];

        const bindStep = (btn, targetMod, labelWhenActive, labelWhenDisabled) => {
            if (!btn) return;
            if (targetMod) {
                btn.disabled = false;
                if (labelWhenActive !== null) btn.textContent = labelWhenActive;
                btn.onclick = () => activateModule(targetMod.slug, { syncUrl: true });
            } else {
                btn.disabled = true;
                if (labelWhenDisabled !== null) btn.textContent = labelWhenDisabled;
                btn.onclick = null;
            }
        };

        bindStep(prevBtn, prevMod, prevMod ? `← ${cleanTabLabel(prevMod.tab)}` : '', '← Start');
        bindStep(nextBtn, nextMod, nextMod ? `${cleanTabLabel(nextMod.tab)} →` : '', 'End ✓');
        bindStep(document.getElementById('wbMiniPrev'), prevMod, null, null);
        bindStep(document.getElementById('wbMiniNext'), nextMod, null, null);
        bindStep(document.getElementById('wbMobPrev'), prevMod, null, null);
        bindStep(document.getElementById('wbMobNext'), nextMod, null, null);

        try { sessionStorage.setItem(`wb_last_${suite.id}`, activeSlug); } catch { /* ignore */ }

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.set('module', activeSlug);
            window.history.replaceState({}, '', url.toString());
        }

        refreshHumanOsStatus();
        updateMobileJumpPill();
        notifyModuleChange(activeSlug);
    }

    window.addEventListener('resize', () => {
        const curFrame = framesBySlug.get(activeSlug);
        if (curFrame) measureAndResizeFrame(curFrame);
    });

    // Blueprint Drawer & Live X-Ray Bridge API
    const moduleChangeListeners = new Set();
    function notifyModuleChange(slug) {
        moduleChangeListeners.forEach(fn => {
            try { fn(slug); } catch { /* ignore */ }
        });
    }
    window.LAB_WORKBENCH_API = {
        getSuite: () => suite,
        getActiveSlug: () => activeSlug,
        getActiveFrame: () => framesBySlug.get(activeSlug) || null,
        onModuleChange: (fn) => {
            if (typeof fn === 'function') moduleChangeListeners.add(fn);
        }
    };

    // Boot
    buildTopBarAndDrawer();
    buildStudioAndSelector();
    buildTourModal();
    buildMobileJumpPill();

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

    const initMod = suite.modules.find(m => m.slug === initialSlug) || suite.modules[0];
    if (useCategoryTabs) {
        applyWingFilter(balancedWings ? (initMod.group || 'Modules') : '__ALL__');
    }

    activateModule(initialSlug, { syncUrl: false });

    // Auto-open skippable tutorial on first visit (or when ?tour=1 is passed)
    if (params.get('tour') === '1' || !hasSeenTour()) {
        openTour(0);
    }
})();
