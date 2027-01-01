/**
 * CGIBSONLAB UNIVERSAL "HOW IT'S BUILT" BLUEPRINT DRAWER & LIVE ELEMENT X-RAY v2.0
 *
 * Covers every workbench, module, standalone tool, unlisted app, password-gated workspace,
 * and the lab homepage:
 *   1. Route-complete slug detection across /, /projects/<slug>/, /npr/, /dar-command/,
 *      /zillow-academy/, /zillow-comms/, /zillow-rentals/, /upset-parlay-engine/,
 *      and /macro-catalyst-engine/.
 *   2. Gate-aware live Element X-Ray: highlights visible controls directly on the active
 *      screen (or inside same-origin workbench iframes), respects locked auth gates, and
 *      re-syncs automatically when a gate unlocks or a tab changes.
 *   3. Concept-first "Build It Yourself": teaches architecture layers, design trade offs,
 *      and spreadsheet mental models without dumping exact code recipes or file manifests.
 */
(function initCgibsonLabBlueprintDrawer() {
    if (window.__CGIBSONLAB_BLUEPRINT_LOADED__) return;
    window.__CGIBSONLAB_BLUEPRINT_LOADED__ = true;

    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === 'true' || params.get('app') === 'true') return;

    const isWorkbenchPage = Boolean(document.body && document.body.dataset && document.body.dataset.suite);
    const blueprintCache = new Map();

    let drawerEl = null;
    let backdropEl = null;
    let xrayBannerEl = null;
    let xrayPopoverEl = null;

    let currentScope = isWorkbenchPage ? 'module' : 'page'; // 'module' | 'suite' | 'page'
    let activeTab = 'overview'; // 'overview' | 'brain' | 'elements' | 'build' | 'jargon'
    let currentBlueprint = null;
    let currentSlug = '';
    let isOpen = false;
    let xrayActive = false;
    let xrayCleanupFns = [];
    let liveDiscoveredElements = [];
    let lastLockedState = null;

    const TOP_LEVEL_ROUTE_MAP = {
        '/npr': 'npr-network-portal',
        '/dar-command': 'dar-command',
        '/zillow-academy': 'zillow-academy',
        '/zillow-comms': 'zillow-comms',
        '/zillow-rentals': 'zillow-rentals',
        '/redwood-talent': 'redwood-talent',
        '/upset-parlay-engine': 'upset-parlay-engine',
        '/macro-catalyst-engine': 'macro-catalyst-engine'
    };

    function esc(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function hasText(val) {
        return typeof val === 'string' && val.trim().length > 0;
    }

    function isAuthGateLocked(doc) {
        const d = doc || document;
        const gates = d.querySelectorAll('#lockScreen, #authGate, #passkeyGate, [data-auth-gate], .auth-gate, .lock-screen');
        for (const g of gates) {
            if (!g || g.hidden) continue;
            const style = (d.defaultView || window).getComputedStyle(g);
            if (style && style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0) {
                const r = g.getBoundingClientRect();
                if (r.width > 40 && r.height > 40) return true;
            }
        }
        const shell = d.getElementById('appShell');
        if (shell && shell.hidden) return true;
        return false;
    }

    function detectPageSlug() {
        if (isWorkbenchPage) {
            const wbApi = window.LAB_WORKBENCH_API;
            if (currentScope === 'suite') return document.body.dataset.suite;
            if (wbApi && typeof wbApi.getActiveSlug === 'function') {
                const s = wbApi.getActiveSlug();
                if (s) return s;
            }
            return document.body.dataset.suite;
        }
        const path = window.location.pathname.replace(/\/+$/, '') || '/';
        if (path === '/' || path === '/index.html') return '_lab-home';

        for (const [prefix, mappedSlug] of Object.entries(TOP_LEVEL_ROUTE_MAP)) {
            if (path === prefix || path === prefix + '/index.html' || path.startsWith(prefix + '/')) {
                return mappedSlug;
            }
        }

        const mProj = path.match(/^\/projects\/([^/]+)/);
        if (mProj) return mProj[1];

        return '_lab-home';
    }

    function getTargetDocumentAndWindow() {
        if (isWorkbenchPage && window.LAB_WORKBENCH_API && typeof window.LAB_WORKBENCH_API.getActiveFrame === 'function') {
            const frame = window.LAB_WORKBENCH_API.getActiveFrame();
            if (frame && !frame.hidden) {
                try {
                    const doc = frame.contentDocument || frame.contentWindow?.document;
                    if (doc && doc.body) {
                        return { doc, win: frame.contentWindow, iframe: frame };
                    }
                } catch { /* fallback to top doc */ }
            }
        }
        return { doc: document, win: window, iframe: null };
    }

    async function fetchBlueprint(slug) {
        if (blueprintCache.has(slug)) return blueprintCache.get(slug);
        try {
            const res = await fetch(`/docs/blueprints/${encodeURIComponent(slug)}.json`, { cache: 'no-cache' });
            if (res.ok) {
                const data = await res.json();
                blueprintCache.set(slug, data);
                return data;
            }
        } catch { /* fall through */ }

        const fallback = {
            slug,
            title: document.title.split('|')[0].trim() || slug,
            kind: isWorkbenchPage ? 'module' : 'tool',
            track: 'Digital Strategy Lab',
            oneLiner: document.querySelector('meta[name="description"]')?.content || 'Interactive browser tool built with lightweight client side web standards.',
            analogy: 'Think of this tool like an interactive worksheet where every toggle or slider updates the answers right in your browser.',
            ingredients: {
                staticData: 'Structured reference lists, sample scenarios, and domain rules bundled locally.',
                liveFeeds: 'Runs directly in your browser without requiring external paid accounts.',
                storagePrivacy: 'Your choices stay private inside your browser memory without logins or tracking.'
            },
            howItWorksSteps: [
                { title: 'Capture your inputs', detail: 'Controls on screen listen for clicks, selections, or edits and update the active state.' },
                { title: 'Apply the domain rules', detail: 'A focused calculation layer turns your current choices into updated scores, verdicts, or summaries.' },
                { title: 'Redraw the workspace', detail: 'Result cards, charts, and tables update immediately without reloading the page.' }
            ],
            workedExample: 'Try adjusting any single control or loading a preset to watch the summary cards recalculate right away.',
            elements: [],
            files: [
                { path: 'Interface Layer', role: 'Structure & Styling', plain: 'Arranges headings, controls, and responsive result panels so the workflow reads cleanly.' },
                { path: 'Data Layer', role: 'Reference Scenarios', plain: 'Keeps domain examples, presets, and copy separated from calculation logic.' },
                { path: 'Logic Layer', role: 'Rules & State', plain: 'Translates user interactions into updated readouts and keeps browser state synced.' }
            ],
            buildRecipe: [
                'Start by defining the single real world decision or bottleneck the tool should clarify.',
                'Separate reference facts and presets from your scoring or transformation rules so assumptions stay easy to refine.',
                'Design one clear state model so every slider, filter, or tab change produces predictable visual feedback.',
                'Test messy edge cases (empty inputs, extreme values, mobile layouts) before adding extra polish.'
            ],
            spreadsheetEquivalent: 'Imagine one tab holding your inputs, a second tab holding reference assumptions, and a summary dashboard recalculating live whenever you edit a cell.',
            guidePath: null
        };
        blueprintCache.set(slug, fallback);
        return fallback;
    }

    // ========================================================================
    // LIVE ELEMENT X-RAY DISCOVERY & HIGHLIGHTER (Gate-Aware & IP-Safe)
    // ========================================================================
    function inferKind(tag, type) {
        if (tag === 'input' && type === 'range') return 'Slider';
        if (tag === 'input' && (type === 'checkbox' || type === 'radio')) return 'Toggle';
        if (tag === 'input' || tag === 'textarea') return 'Input';
        if (tag === 'select') return 'Dropdown';
        if (tag === 'button') return 'Button';
        if (tag === 'table') return 'Data Table';
        if (tag === 'canvas' || tag === 'svg') return 'Visual / Chart';
        return 'Output Panel';
    }

    function humanizeElementInfo(el, matchedCurated) {
        const tag = el.tagName.toLowerCase();
        const type = (el.getAttribute('type') || '').toLowerCase();
        let label = matchedCurated?.name || matchedCurated?.label || '';

        if (!label) {
            const id = el.id;
            if (id && el.ownerDocument) {
                try {
                    const lbl = el.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`);
                    if (lbl) label = lbl.textContent.trim();
                } catch { /* ignore */ }
            }
            if (!label) {
                const parentLabel = el.closest('label');
                if (parentLabel) label = parentLabel.textContent.trim();
            }
            if (!label) {
                label = el.getAttribute('aria-label') ||
                        el.getAttribute('title') ||
                        el.getAttribute('placeholder') ||
                        (tag === 'button' ? el.textContent.trim() : '') ||
                        el.querySelector?.('h2, h3, h4, .card-title, .kpi-label, .stat-label')?.textContent?.trim() ||
                        (id ? id.replace(/([A-Z])/g, ' $1').replace(/[-_]+/g, ' ').trim() : '');
            }
            label = label.replace(/\s+/g, ' ').trim().slice(0, 62);
        }

        if (!label) {
            if (tag === 'input' && type === 'range') label = 'Adjustment Slider';
            else if (tag === 'select') label = 'Option Dropdown';
            else if (tag === 'textarea') label = 'Text Input Area';
            else if (tag === 'table') label = 'Comparison Table';
            else if (tag === 'canvas' || tag === 'svg') label = 'Live Visual Chart';
            else label = 'Interactive Control';
        }

        if (matchedCurated) {
            return {
                el,
                name: label,
                kind: matchedCurated.kind || inferKind(tag, type),
                whatItDoes: matchedCurated.whatItDoes || matchedCurated.explanation || '',
                behindTheScenes: matchedCurated.behindTheScenes || '',
                designPattern: matchedCurated.designPattern || matchedCurated.howToBuild || ''
            };
        }

        const kind = inferKind(tag, type);
        let whatItDoes = '';
        let behindTheScenes = '';
        let designPattern = '';

        if (tag === 'input' && type === 'range') {
            whatItDoes = `Lets you adjust "${label}" smoothly to test different scenarios live.`;
            behindTheScenes = 'As you drag, the page updates its current state, recalculates dependent metrics, and refreshes linked readouts immediately.';
            designPattern = 'Continuous range control paired with instant recalculation so trade offs feel tangible instead of abstract.';
        } else if (tag === 'select') {
            whatItDoes = `Lets you switch "${label}" across preset choices.`;
            behindTheScenes = 'Selecting a new option pulls the matching record from the tool reference data and updates the active view.';
            designPattern = 'Constrained option selector paired with structured lookup data so visitors avoid typing messy inputs.';
        } else if (tag === 'input' && (type === 'checkbox' || type === 'radio')) {
            whatItDoes = `Switches "${label}" on or off to compare how that rule changes the result.`;
            behindTheScenes = 'Flipping this control toggles a boolean rule in the active model and refreshes the display.';
            designPattern = 'Binary rule switch that isolates one assumption at a time for clean side by side comparison.';
        } else if (tag === 'textarea' || (tag === 'input' && ['text', 'number', 'search', 'email', 'url', 'date', 'password'].includes(type))) {
            whatItDoes = type === 'password'
                ? `Accepts an access code for "${label}" before unlocking the private workspace.`
                : `Accepts your own input for "${label}" so you can test realistic cases alongside built in examples.`;
            behindTheScenes = type === 'password'
                ? 'Validates your entry against the server side gate before revealing the protected workspace.'
                : 'Cleans and validates your entry locally, then feeds it straight into the active model or filter.';
            designPattern = type === 'password'
                ? 'Private access gate separating public static shell from authenticated workspace views.'
                : 'Validated freeform input field designed to handle custom scenarios gracefully without breaking calculations.';
        } else if (tag === 'button') {
            const txt = label.toLowerCase();
            if (/copy|export|download|csv|print|share/.test(txt)) {
                whatItDoes = `Packages your current results ("${label}") for quick sharing or saving.`;
                behindTheScenes = 'Formats the active state into clean text or a local download directly in your browser.';
                designPattern = 'Client side export action turning interactive work into a portable takeaway.';
            } else if (/reset|clear/.test(txt)) {
                whatItDoes = 'Restores controls back to the starting sample configuration.';
                behindTheScenes = 'Clears saved session overrides and redraws the default scenario.';
                designPattern = 'Safe reset escape hatch encouraging experimentation without fear of breaking the view.';
            } else {
                whatItDoes = `Triggers "${label}" to switch views, load a preset, or run an action.`;
                behindTheScenes = 'Updates the active state or view selection and redraws the affected panels cleanly.';
                designPattern = 'Direct action trigger tied to a single predictable state transition.';
            }
        } else if (tag === 'table') {
            whatItDoes = 'Displays structured rows and columns side by side for quick comparison.';
            behindTheScenes = 'Renders sorted or filtered records from the current model state whenever controls change.';
            designPattern = 'Structured comparison grid built for scanning differences across options quickly.';
        } else if (tag === 'canvas' || tag === 'svg') {
            whatItDoes = 'Renders a live visual chart, map, or diagram that updates as inputs change.';
            behindTheScenes = 'Maps calculated values onto proportional visual geometry in real time.';
            designPattern = 'Data driven visual canvas translating raw numbers into immediate spatial intuition.';
        } else {
            whatItDoes = `Displays live calculated results or guidance for "${label}".`;
            behindTheScenes = 'Updates automatically whenever upstream inputs or filters change.';
            designPattern = 'Reactive summary panel surfacing clear verdicts alongside supporting detail.';
        }

        return {
            el,
            name: label,
            kind,
            whatItDoes,
            behindTheScenes,
            designPattern
        };
    }

    function isElementVisible(el, win) {
        if (!el || !el.isConnected) return false;
        if (el.closest('.lab-bp-drawer, .lab-bp-fab-wrap, .lab-xray-banner, .lab-xray-popover, .lab-jargon-popover, .wb-nav, .wb-tour-backdrop, nav.lab-nav, footer')) {
            return false;
        }
        const style = win.getComputedStyle(el);
        if (!style || style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return false;
        const rect = el.getBoundingClientRect();
        return rect.width >= 20 && rect.height >= 16;
    }

    function discoverLiveElements(doc, win, bp) {
        const picked = [];
        const usedEls = new Set();
        const locked = isAuthGateLocked(doc);

        const addMatch = (el, curated) => {
            if (!el || usedEls.has(el)) return;
            if (locked && el.closest('#appShell')) return;
            if (!isElementVisible(el, win)) return;
            for (const existing of usedEls) {
                if (existing.contains(el) && existing.getBoundingClientRect().height < 120) return;
            }
            usedEls.add(el);
            picked.push(humanizeElementInfo(el, curated));
        };

        // 1. Match curated selectors from blueprint JSON first (when visible on current screen)
        if (!locked && bp && Array.isArray(bp.elements)) {
            for (const item of bp.elements) {
                if (!item.selector) continue;
                try {
                    const el = doc.querySelector(item.selector);
                    if (el) addMatch(el, item);
                } catch { /* invalid selector ignored */ }
            }
        }

        // 2. Auto-discover visible interactive controls & key readouts
        const MAX_BEACONS = 16;
        const scanSelectors = locked
            ? [
                '#lockScreen input, #authGate input',
                '#lockScreen button, #authGate button'
            ]
            : [
                'main input[type="range"], input[type="range"]',
                'main select, select',
                'main textarea, textarea',
                'main input[type="number"], main input[type="text"], main input[type="search"]',
                'main input[type="checkbox"]',
                'main button[class*="preset"], main button[class*="tab"], main button[class*="mode"], main button[class*="primary"], main button[class*="copy"], main button[class*="export"], main button[id]',
                'main canvas, main svg[viewBox]',
                'main table',
                'main [class*="kpi"], main [class*="score"], main [class*="verdict"], main [class*="result"]'
            ];

        for (const sel of scanSelectors) {
            if (picked.length >= MAX_BEACONS) break;
            let nodes = [];
            try { nodes = Array.from(doc.querySelectorAll(sel)); } catch { nodes = []; }
            let addedInBucket = 0;
            for (const el of nodes) {
                if (picked.length >= MAX_BEACONS || addedInBucket >= 4) break;
                if (el.tagName === 'SVG') {
                    const r = el.getBoundingClientRect();
                    if (r.width < 90 || r.height < 60) continue;
                }
                const before = picked.length;
                addMatch(el, null);
                if (picked.length > before) addedInBucket++;
            }
        }

        if (!locked && picked.length < 3) {
            const btns = Array.from(doc.querySelectorAll('main button, section button'));
            for (const b of btns) {
                if (picked.length >= 10) break;
                addMatch(b, null);
            }
        }

        return picked;
    }

    function ensureXrayFrameStyles(doc) {
        if (doc.getElementById('lab-xray-injected-styles')) return;
        const st = doc.createElement('style');
        st.id = 'lab-xray-injected-styles';
        st.textContent = `
            .lab-xray-target {
                outline: 2.5px dashed #c2410c !important;
                outline-offset: 3px !important;
                position: relative !important;
                transition: outline-color 0.15s ease, box-shadow 0.15s ease !important;
            }
            .lab-xray-target.is-xray-focused {
                outline: 3px solid #0f766e !important;
                box-shadow: 0 0 0 6px rgba(15, 118, 110, 0.22) !important;
            }
            .lab-xray-beacon {
                position: fixed !important;
                z-index: 9940 !important;
                width: 26px !important;
                height: 26px !important;
                border-radius: 50% !important;
                background: #c2410c !important;
                color: #ffffff !important;
                border: 2px solid #ffffff !important;
                font-family: 'Plus Jakarta Sans', system-ui, sans-serif !important;
                font-size: 12px !important;
                font-weight: 800 !important;
                line-height: 1 !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                cursor: pointer !important;
                box-shadow: 0 4px 14px rgba(194, 65, 12, 0.45) !important;
                padding: 0 !important;
                margin: 0 !important;
                transition: transform 0.14s ease, background 0.14s ease !important;
            }
            .lab-xray-beacon:hover,
            .lab-xray-beacon.is-active {
                transform: scale(1.18) !important;
                background: #0f766e !important;
            }
        `;
        (doc.head || doc.documentElement).appendChild(st);
    }

    function closeXrayPopover() {
        if (xrayPopoverEl) xrayPopoverEl.hidden = true;
    }

    function showXrayPopover(item, idx, anchorRect, iframe) {
        ensureXrayPopover();
        let top = anchorRect.bottom + 10;
        let left = anchorRect.left;

        if (iframe) {
            const fRect = iframe.getBoundingClientRect();
            top = fRect.top + anchorRect.bottom + 10;
            left = fRect.left + anchorRect.left;
        }

        const popW = Math.min(390, window.innerWidth - 24);
        left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
        if (top + 280 > window.innerHeight) {
            top = Math.max(62, top - 300);
        }

        const hideBuild = Boolean(currentBlueprint?.hideBuildDetails);
        const patternText = item.designPattern || item.howToBuild || '';

        xrayPopoverEl.innerHTML = `
            <div class="lab-xray-pop-head">
                <div>
                    <span class="lab-xray-pop-tag">Element #${idx + 1} &bull; ${esc(item.kind)}</span>
                    <h4 class="lab-xray-pop-title">${esc(item.name)}</h4>
                </div>
                <button type="button" class="lab-bp-close" id="labXrayPopClose" aria-label="Close element card">&times;</button>
            </div>
            <div class="lab-xray-pop-body">
                ${hasText(item.whatItDoes) ? `<p><strong>What it does:</strong> ${esc(item.whatItDoes)}</p>` : ''}
                ${hasText(item.behindTheScenes) ? `<p><strong>Behind the scenes:</strong> ${esc(item.behindTheScenes)}</p>` : ''}
                ${(!hideBuild && hasText(patternText)) ? `<p><strong>Design pattern:</strong> ${esc(patternText)}</p>` : ''}
            </div>
            <div class="lab-xray-pop-foot">
                <button type="button" class="lab-bp-btn" id="labXrayOpenDrawerBtn">${hideBuild ? 'Open Overview' : 'Open Full Overview'}</button>
                <button type="button" class="lab-bp-btn is-xray-on" id="labXrayPopExitBtn">Exit X-Ray</button>
            </div>
        `;
        xrayPopoverEl.style.top = Math.round(top) + 'px';
        xrayPopoverEl.style.left = Math.round(left) + 'px';
        xrayPopoverEl.hidden = false;

        if (window.CGIBSONLAB_JARGON?.annotate) {
            window.CGIBSONLAB_JARGON.annotate(xrayPopoverEl);
        }

        xrayPopoverEl.querySelector('#labXrayPopClose')?.addEventListener('click', closeXrayPopover);
        xrayPopoverEl.querySelector('#labXrayPopExitBtn')?.addEventListener('click', stopXray);
        xrayPopoverEl.querySelector('#labXrayOpenDrawerBtn')?.addEventListener('click', () => {
            closeXrayPopover();
            openDrawer('elements');
        });
    }

    function stopXray() {
        xrayActive = false;
        closeXrayPopover();
        for (const fn of xrayCleanupFns) {
            try { fn(); } catch { /* ignore */ }
        }
        xrayCleanupFns = [];
        if (xrayBannerEl) xrayBannerEl.hidden = true;
        updateXrayToggleButtons();
    }

    async function startXray() {
        stopXray();
        const slug = detectPageSlug();
        currentSlug = slug;
        currentBlueprint = await fetchBlueprint(slug);

        if (isOpen) closeDrawer();

        const { doc, win, iframe } = getTargetDocumentAndWindow();
        ensureXrayFrameStyles(doc);

        liveDiscoveredElements = discoverLiveElements(doc, win, currentBlueprint);
        if (!liveDiscoveredElements.length) {
            openDrawer('elements');
            return;
        }

        xrayActive = true;
        const beacons = [];

        const positionAllBeacons = () => {
            liveDiscoveredElements.forEach((item, idx) => {
                const b = beacons[idx];
                if (!b || !item.el.isConnected) return;
                const r = item.el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) {
                    b.style.display = 'none';
                    return;
                }
                b.style.display = 'inline-flex';
                b.style.top = Math.max(4, Math.round(r.top - 10)) + 'px';
                b.style.left = Math.max(4, Math.min(win.innerWidth - 32, Math.round(r.left - 10))) + 'px';
            });
        };

        liveDiscoveredElements.forEach((item, idx) => {
            item.el.classList.add('lab-xray-target');
            const beacon = doc.createElement('button');
            beacon.type = 'button';
            beacon.className = 'lab-xray-beacon';
            beacon.textContent = String(idx + 1);
            beacon.title = `Inspect #${idx + 1}: ${item.name}`;
            beacon.setAttribute('aria-label', `Inspect element ${idx + 1}: ${item.name}`);

            const onPick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                liveDiscoveredElements.forEach(x => x.el.classList.remove('is-xray-focused'));
                beacons.forEach(x => x.classList.remove('is-active'));
                item.el.classList.add('is-xray-focused');
                beacon.classList.add('is-active');
                showXrayPopover(item, idx, item.el.getBoundingClientRect(), iframe);
            };

            beacon.addEventListener('click', onPick);
            doc.body.appendChild(beacon);
            beacons.push(beacon);

            xrayCleanupFns.push(() => {
                item.el.classList.remove('lab-xray-target', 'is-xray-focused');
                beacon.remove();
            });
        });

        positionAllBeacons();

        const onScrollOrResize = () => positionAllBeacons();
        win.addEventListener('scroll', onScrollOrResize, { passive: true });
        win.addEventListener('resize', onScrollOrResize, { passive: true });
        window.addEventListener('scroll', onScrollOrResize, { passive: true });
        window.addEventListener('resize', onScrollOrResize, { passive: true });

        xrayCleanupFns.push(() => {
            win.removeEventListener('scroll', onScrollOrResize);
            win.removeEventListener('resize', onScrollOrResize);
            window.removeEventListener('scroll', onScrollOrResize);
            window.removeEventListener('resize', onScrollOrResize);
        });

        ensureXrayBanner();
        const countSpan = xrayBannerEl.querySelector('#labXrayCount');
        if (countSpan) {
            const lockedNote = isAuthGateLocked(doc) ? ' (Lock screen active; unlock to inspect full workspace)' : '';
            countSpan.textContent = `X-Ray Active (${liveDiscoveredElements.length} elements)${lockedNote}. Click any orange badge to see how it works.`;
        }
        xrayBannerEl.hidden = false;
        updateXrayToggleButtons();
    }

    function updateXrayToggleButtons() {
        document.querySelectorAll('[data-lab-xray-toggle]').forEach(btn => {
            btn.classList.toggle('is-active', xrayActive);
            btn.classList.toggle('is-xray-on', xrayActive);
            if (btn.dataset.labXrayLabel === 'short') {
                btn.textContent = xrayActive ? 'Exit X-Ray' : 'X-Ray';
            } else {
                btn.textContent = xrayActive ? 'Exit Live Element X-Ray' : 'Launch Live Element X-Ray on Page';
            }
        });
    }

    // ========================================================================
    // IP-SAFE CONCEPT SUMMARY (High-level overview only; never an LLM clone spec)
    // ========================================================================
    function buildConceptSummaryText(bp) {
        const lines = [];
        lines.push(`${bp.title} (cgibsonlab.com)`);
        lines.push(`Category: ${bp.track || 'Digital Strategy Lab'}`);
        lines.push('');
        lines.push('Overview:');
        lines.push(bp.oneLiner || '');
        if (bp.problem) {
            lines.push('');
            lines.push(`Problem solved: ${bp.problem}`);
        }
        if (bp.analogy) {
            lines.push('');
            lines.push(`Mental model: ${bp.analogy}`);
        }
        if (bp.spreadsheetEquivalent) {
            lines.push('');
            lines.push(`Spreadsheet parallel: ${bp.spreadsheetEquivalent}`);
        }
        lines.push('');
        lines.push('Original tool created by Christian Gibson at https://cgibsonlab.com/. Shared as conceptual inspiration; please ask before copying or republishing the underlying work.');
        return lines.join('\n');
    }

    // ========================================================================
    // RENDER DRAWER UI & 5 TABS
    // ========================================================================
    function ensureXrayBanner() {
        if (xrayBannerEl) return xrayBannerEl;
        xrayBannerEl = document.createElement('div');
        xrayBannerEl.className = 'lab-xray-banner';
        xrayBannerEl.hidden = true;
        xrayBannerEl.innerHTML = `
            <span class="lab-xray-banner-dot" aria-hidden="true"></span>
            <span id="labXrayCount">X-Ray Active. Click any orange number badge to inspect how it works.</span>
            <button type="button" class="lab-xray-banner-btn" id="labXrayBannerDrawerBtn">Full Overview</button>
            <button type="button" class="lab-xray-banner-btn" id="labXrayBannerExitBtn">Exit X-Ray (Esc)</button>
        `;
        document.body.appendChild(xrayBannerEl);
        xrayBannerEl.querySelector('#labXrayBannerExitBtn')?.addEventListener('click', stopXray);
        xrayBannerEl.querySelector('#labXrayBannerDrawerBtn')?.addEventListener('click', () => {
            closeXrayPopover();
            openDrawer('elements');
        });
        return xrayBannerEl;
    }

    function ensureXrayPopover() {
        if (xrayPopoverEl) return xrayPopoverEl;
        xrayPopoverEl = document.createElement('div');
        xrayPopoverEl.className = 'lab-xray-popover';
        xrayPopoverEl.setAttribute('role', 'dialog');
        xrayPopoverEl.setAttribute('aria-label', 'Element X-Ray explanation');
        xrayPopoverEl.hidden = true;
        document.body.appendChild(xrayPopoverEl);
        return xrayPopoverEl;
    }

    function ensureDrawer() {
        if (drawerEl) return;

        backdropEl = document.createElement('div');
        backdropEl.className = 'lab-bp-backdrop';
        backdropEl.hidden = true;
        backdropEl.addEventListener('click', closeDrawer);
        document.body.appendChild(backdropEl);

        drawerEl = document.createElement('aside');
        drawerEl.className = 'lab-bp-drawer';
        drawerEl.setAttribute('role', 'dialog');
        drawerEl.setAttribute('aria-modal', 'true');
        drawerEl.setAttribute('aria-labelledby', 'labBpTitle');
        drawerEl.hidden = true;

        drawerEl.innerHTML = `
            <header class="lab-bp-header">
                <div class="lab-bp-head-top">
                    <div>
                        <p class="lab-bp-eyebrow" id="labBpEyebrow">Architecture Overview</p>
                        <h2 class="lab-bp-title" id="labBpTitle">Loading overview&hellip;</h2>
                    </div>
                    <button type="button" class="lab-bp-close" id="labBpCloseBtn" aria-label="Close How It's Built drawer">&times;</button>
                </div>
                <div class="lab-bp-head-bar">
                    ${isWorkbenchPage ? `
                        <div class="lab-bp-scope-pills" role="group" aria-label="Blueprint scope">
                            <button type="button" class="lab-bp-scope-btn is-active" data-bp-scope="module">Active Module</button>
                            <button type="button" class="lab-bp-scope-btn" data-bp-scope="suite">Whole Workbench</button>
                        </div>
                    ` : '<span style="font-size:0.74rem;color:var(--bp-muted);font-weight:600;">Interactive overview &bull; hover dotted words for definitions</span>'}
                    <div class="lab-bp-action-row">
                        <button type="button" class="lab-bp-btn is-primary" data-lab-xray-toggle="1" id="labBpXrayBtn">Launch Live Element X-Ray on Page</button>
                    </div>
                </div>
            </header>
            <nav class="lab-bp-tabs" role="tablist" aria-label="Blueprint chapters">
                <button type="button" class="lab-bp-tab is-active" role="tab" data-bp-tab="overview">1. Big Picture</button>
                <button type="button" class="lab-bp-tab" role="tab" data-bp-tab="brain">2. How the Brain Works</button>
                <button type="button" class="lab-bp-tab" role="tab" data-bp-tab="elements">3. Every Element</button>
                <button type="button" class="lab-bp-tab" role="tab" data-bp-tab="build">4. Build It Yourself</button>
                <button type="button" class="lab-bp-tab" role="tab" data-bp-tab="jargon">5. Jargon Decoded</button>
            </nav>
            <div class="lab-bp-body" id="labBpBody"></div>
            <footer class="lab-bp-footer">
                <button type="button" class="lab-bp-btn" id="labBpCopyBtn">Copy Concept Summary</button>
                <a href="#" target="_blank" rel="noopener" class="lab-bp-btn" id="labBpGuideLink">Open Written Guide &#8599;</a>
            </footer>
        `;

        document.body.appendChild(drawerEl);

        drawerEl.querySelector('#labBpCloseBtn')?.addEventListener('click', closeDrawer);
        drawerEl.querySelector('#labBpXrayBtn')?.addEventListener('click', () => {
            if (xrayActive) stopXray();
            else startXray();
        });

        drawerEl.querySelectorAll('[data-bp-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeTab = btn.dataset.bpTab;
                renderDrawerContent();
            });
        });

        drawerEl.querySelectorAll('[data-bp-scope]').forEach(btn => {
            btn.addEventListener('click', async () => {
                currentScope = btn.dataset.bpScope;
                drawerEl.querySelectorAll('[data-bp-scope]').forEach(b =>
                    b.classList.toggle('is-active', b.dataset.bpScope === currentScope)
                );
                await loadAndRenderActive();
            });
        });

        drawerEl.querySelector('#labBpCopyBtn')?.addEventListener('click', async (e) => {
            if (!currentBlueprint) return;
            const btn = e.currentTarget;
            const orig = btn.textContent;
            try {
                await navigator.clipboard.writeText(buildConceptSummaryText(currentBlueprint));
                btn.textContent = 'Copied Summary';
            } catch {
                btn.textContent = 'Copy Failed';
            }
            window.setTimeout(() => { btn.textContent = orig; }, 2000);
        });
    }

    function renderDrawerContent() {
        if (!drawerEl || !currentBlueprint) return;
        const bp = currentBlueprint;

        const eyebrowEl = drawerEl.querySelector('#labBpEyebrow');
        const titleEl = drawerEl.querySelector('#labBpTitle');
        const bodyEl = drawerEl.querySelector('#labBpBody');
        const guideLink = drawerEl.querySelector('#labBpGuideLink');
        const copyBtn = drawerEl.querySelector('#labBpCopyBtn');
        const footerEl = drawerEl.querySelector('.lab-bp-footer');
        const hiddenTabs = Array.isArray(bp.hiddenTabs) ? bp.hiddenTabs : [];
        const hideBuildDetails = Boolean(bp.hideBuildDetails || hiddenTabs.includes('build'));

        if (hiddenTabs.includes(activeTab)) {
            activeTab = 'overview';
        }

        if (eyebrowEl) {
            eyebrowEl.textContent = bp.eyebrowOverride || `${bp.track || 'Digital Strategy Lab'} • ${bp.kind === 'workbench' ? 'Multi Module Workbench' : bp.kind === 'homepage' ? 'Lab Front Porch' : 'Interactive Module'}`;
        }
        if (titleEl) titleEl.textContent = bp.title || bp.slug;

        if (copyBtn) {
            copyBtn.hidden = Boolean(bp.hideCopyButton);
        }

        if (guideLink) {
            if (!bp.hideGuideLink && bp.guidePath && bp.slug !== '_lab-home') {
                guideLink.href = bp.localGuideLink ? bp.guidePath : `https://github.com/cgibsapps/digital-strategy-lab/blob/main${bp.guidePath}`;
                guideLink.hidden = false;
            } else {
                guideLink.hidden = true;
            }
        }

        if (footerEl) {
            const copyHidden = !copyBtn || copyBtn.hidden;
            const guideHidden = !guideLink || guideLink.hidden;
            footerEl.hidden = copyHidden && guideHidden;
        }

        const TAB_LABELS = {
            overview: 'Big Picture',
            brain: 'How the Brain Works',
            elements: 'Every Element',
            build: 'Build It Yourself',
            jargon: 'Jargon Decoded'
        };
        let visibleTabIdx = 0;
        drawerEl.querySelectorAll('[data-bp-tab]').forEach(btn => {
            const key = btn.dataset.bpTab;
            const isHidden = hiddenTabs.includes(key);
            btn.hidden = isHidden;
            if (!isHidden) {
                visibleTabIdx += 1;
                btn.textContent = `${visibleTabIdx}. ${TAB_LABELS[key] || key}`;
            }
            const on = !isHidden && key === activeTab;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });

        const { doc, win } = getTargetDocumentAndWindow();
        const gateLocked = isAuthGateLocked(doc);
        let html = '';

        if (activeTab === 'overview') {
            html = `
                ${gateLocked ? `
                    <div class="lab-bp-callout is-warm">
                        <span class="lab-bp-callout-label">Protected Workspace Notice</span>
                        This workspace is currently behind its access gate. You can read the high level overview here, and live Element X-Ray will automatically map the full interactive workspace once unlocked.
                    </div>
                ` : ''}
                <div class="lab-bp-card">
                    <h3>What This Tool Does</h3>
                    <p>${esc(bp.oneLiner)}</p>
                    ${bp.problem ? `<p><strong>The real problem it tackles:</strong> ${esc(bp.problem)}</p>` : ''}
                </div>
                ${bp.analogy ? `
                    <div class="lab-bp-callout">
                        <span class="lab-bp-callout-label">Think of It Like&hellip;</span>
                        ${esc(bp.analogy)}
                    </div>
                ` : ''}
                ${bp.originalityNotice ? `
                    <div class="lab-bp-callout is-warm">
                        <span class="lab-bp-callout-label">A Friendly Note on Original Work</span>
                        ${esc(bp.originalityNotice)}
                    </div>
                ` : ''}
                <div class="lab-bp-ingredients">
                    <div class="lab-bp-ing-box">
                        <span class="lab-bp-ing-tag">Ingredient 1 &bull; Reference Data</span>
                        <p>${esc(bp.ingredients?.staticData || 'Built in reference scenarios and rules stored locally.')}</p>
                    </div>
                    <div class="lab-bp-ing-box">
                        <span class="lab-bp-ing-tag">Ingredient 2 &bull; Live Feeds vs. Local Mode</span>
                        <p>${esc(bp.ingredients?.liveFeeds || 'Runs directly in your browser without requiring external API calls.')}</p>
                    </div>
                    <div class="lab-bp-ing-box">
                        <span class="lab-bp-ing-tag">Ingredient 3 &bull; Where Your Work Lives</span>
                        <p>${esc(bp.ingredients?.storagePrivacy || 'Everything stays privately in your own browser without logins or tracking.')}</p>
                    </div>
                </div>
                ${bp.modulesOverview && bp.modulesOverview.length ? `
                    <div class="lab-bp-card">
                        <h3>Modules Inside This Workbench (${bp.modulesOverview.length})</h3>
                        <ol class="lab-bp-steps" style="margin-top:0.5rem;">
                            ${bp.modulesOverview.map((m, i) => `
                                <li class="lab-bp-step">
                                    <span class="lab-bp-step-num">${i + 1}</span>
                                    <div class="lab-bp-step-body">
                                        <strong>${esc(m.title)}</strong>
                                        <p>${esc(m.desc)}</p>
                                    </div>
                                </li>
                            `).join('')}
                        </ol>
                    </div>
                ` : ''}
            `;
        } else if (activeTab === 'brain') {
            const steps = bp.howItWorksSteps || [];
            html = `
                <div class="lab-bp-card">
                    <h3>How the Logic Turns Clicks Into Answers</h3>
                    <p>Every calculation follows transparent conceptual rules you could verify on paper or in a spreadsheet.</p>
                </div>
                <ol class="lab-bp-steps">
                    ${steps.map((s, i) => `
                        <li class="lab-bp-step">
                            <span class="lab-bp-step-num">${i + 1}</span>
                            <div class="lab-bp-step-body">
                                <strong>${esc(s.title)}</strong>
                                <p>${esc(s.detail)}</p>
                            </div>
                        </li>
                    `).join('')}
                </ol>
                ${bp.workedExample ? `
                    <div class="lab-bp-callout is-warm">
                        <span class="lab-bp-callout-label">Worked Example With Real Numbers</span>
                        ${esc(bp.workedExample)}
                    </div>
                ` : ''}
                ${bp.keyFormulas && bp.keyFormulas.length ? `
                    <div class="lab-bp-card">
                        <h3>Conceptual Rule Book</h3>
                        <div class="lab-bp-el-rows">
                            ${bp.keyFormulas.map(f => `<p class="lab-bp-el-row"><strong>${esc(f.name)}:</strong> ${esc(f.plain)}</p>`).join('')}
                        </div>
                    </div>
                ` : ''}
            `;
        } else if (activeTab === 'elements') {
            liveDiscoveredElements = discoverLiveElements(doc, win, bp);
            const displayList = gateLocked
                ? liveDiscoveredElements
                : (liveDiscoveredElements.length ? liveDiscoveredElements : (bp.elements || []));

            html = `
                <div class="lab-bp-callout is-warm">
                    <span class="lab-bp-callout-label">Interactive Element X-Ray</span>
                    ${gateLocked
                        ? 'This workspace is currently locked. Once you unlock the access gate, hit <strong>Launch Live Element X-Ray on Page</strong> to inspect every active module control.'
                        : 'Click <strong>Launch Live Element X-Ray on Page</strong> above to highlight active controls directly on screen, or scan the interactive inventory below.'}
                </div>
                <div class="lab-bp-el-list">
                    ${displayList.map((item, i) => {
                        const patternText = item.designPattern || item.howToBuild || '';
                        return `
                            <article class="lab-bp-el-card">
                                <div class="lab-bp-el-head">
                                    <div class="lab-bp-el-title-wrap">
                                        <span class="lab-bp-el-badge">${i + 1}</span>
                                        <span class="lab-bp-el-name">${esc(item.name || item.label || 'Control')}</span>
                                    </div>
                                    <span class="lab-bp-el-kind">${esc(item.kind || 'Control')}</span>
                                </div>
                                <div class="lab-bp-el-rows">
                                    ${hasText(item.whatItDoes) ? `<p class="lab-bp-el-row"><strong>What it does:</strong> ${esc(item.whatItDoes)}</p>` : ''}
                                    ${hasText(item.behindTheScenes) ? `<p class="lab-bp-el-row"><strong>Behind the scenes:</strong> ${esc(item.behindTheScenes)}</p>` : ''}
                                    ${(!hideBuildDetails && hasText(patternText)) ? `<p class="lab-bp-el-row"><strong>Design pattern:</strong> ${esc(patternText)}</p>` : ''}
                                </div>
                            </article>
                        `;
                    }).join('')}
                </div>
            `;
        } else if (activeTab === 'build') {
            const layers = bp.files || [];
            const approach = bp.buildRecipe || [];
            html = `
                <div class="lab-bp-card">
                    <h3>Architecture Layers (Conceptual Map)</h3>
                    <p>Rather than dumping copy paste source code, here is how the pieces separate conceptually so you can adapt the underlying thinking to your own project.</p>
                </div>
                <div class="lab-bp-file-list">
                    ${layers.map(f => {
                        const label = typeof f === 'string' ? f : (f.path || f.layer || 'Layer');
                        const role = typeof f === 'string' ? 'Component' : (f.role || 'Layer');
                        const desc = typeof f === 'string' ? '' : (f.plain || f.detail || '');
                        return `
                            <div class="lab-bp-file-row">
                                <div class="lab-bp-file-top">
                                    <span class="lab-bp-file-path">${esc(label)}</span>
                                    <span class="lab-bp-file-role">${esc(role)}</span>
                                </div>
                                ${hasText(desc) ? `<p class="lab-bp-file-desc">${esc(desc)}</p>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
                <div class="lab-bp-card">
                    <h3>Build Your Own Version (Design Approach)</h3>
                    <ol class="lab-bp-steps" style="margin-top:0.55rem;margin-bottom:0;">
                        ${approach.map((step, i) => `
                            <li class="lab-bp-step">
                                <span class="lab-bp-step-num">${i + 1}</span>
                                <div class="lab-bp-step-body">
                                    <p style="color:var(--bp-ink);">${esc(step)}</p>
                                </div>
                            </li>
                        `).join('')}
                    </ol>
                </div>
                ${bp.spreadsheetEquivalent ? `
                    <div class="lab-bp-callout">
                        <span class="lab-bp-callout-label">Spreadsheet &amp; Mental Model</span>
                        ${esc(bp.spreadsheetEquivalent)}
                    </div>
                ` : ''}
                <div class="lab-bp-callout is-warm">
                    <span class="lab-bp-callout-label">Original Craft Note</span>
                    Built by Christian Gibson for cgibsonlab.com. Take the mental models and build something fresh for your own world, and please reach out before copying or reusing the actual tools.
                </div>
            `;
        } else if (activeTab === 'jargon') {
            const combinedText = [
                bp.title, bp.oneLiner, bp.problem, bp.analogy,
                bp.ingredients?.staticData, bp.ingredients?.liveFeeds, bp.ingredients?.storagePrivacy,
                bp.workedExample, bp.spreadsheetEquivalent,
                ...(bp.howItWorksSteps || []).map(s => `${s.title} ${s.detail}`),
                ...(bp.files || []).map(f => typeof f === 'string' ? f : `${f.role || ''} ${f.plain || ''}`),
                ...(bp.buildRecipe || []),
                ...(bp.jargonTerms || [])
            ].join(' ');

            const terms = window.CGIBSONLAB_JARGON?.getTermsInText
                ? window.CGIBSONLAB_JARGON.getTermsInText(combinedText, 28)
                : [];

            html = `
                <div class="lab-bp-card">
                    <h3>Every Unfamiliar Term Decoded</h3>
                    <p>You can also hover or tap any dotted underlined word anywhere in this drawer or inside the live tool to read definitions on the spot.</p>
                </div>
                <div class="lab-bp-glossary-grid">
                    ${terms.length ? terms.map(t => `
                        <article class="lab-bp-gloss-card no-jargon-tips">
                            <h4>${esc(t.title)}</h4>
                            <p>${esc(t.plain)}</p>
                            ${t.analogy ? `<p style="color:var(--bp-accent);"><strong>Think of it like:</strong> ${esc(t.analogy)}</p>` : ''}
                            <p style="color:var(--bp-muted);"><strong>Why it matters:</strong> ${esc(t.why)}</p>
                        </article>
                    `).join('') : '<p>No technical jargon detected on this screen.</p>'}
                </div>
            `;
        }

        bodyEl.innerHTML = html;
        bodyEl.scrollTop = 0;

        if (window.CGIBSONLAB_JARGON?.annotate) {
            window.CGIBSONLAB_JARGON.annotate(bodyEl);
        }
    }

    async function loadAndRenderActive() {
        const slug = detectPageSlug();
        currentSlug = slug;
        currentBlueprint = await fetchBlueprint(slug);
        renderDrawerContent();
    }

    async function openDrawer(tab) {
        ensureDrawer();
        if (tab) activeTab = tab;
        isOpen = true;
        backdropEl.hidden = false;
        drawerEl.hidden = false;
        requestAnimationFrame(() => {
            backdropEl.classList.add('is-open');
            drawerEl.classList.add('is-open');
        });
        await loadAndRenderActive();
    }

    function closeDrawer() {
        if (!drawerEl || !backdropEl) return;
        isOpen = false;
        backdropEl.classList.remove('is-open');
        drawerEl.classList.remove('is-open');
        window.setTimeout(() => {
            if (!isOpen) {
                backdropEl.hidden = true;
                drawerEl.hidden = true;
            }
        }, 230);
    }

    function mountStandaloneFab() {
        if (isWorkbenchPage) return;
        if (document.getElementById('labBpFabWrap')) return;
        const wrap = document.createElement('div');
        wrap.id = 'labBpFabWrap';
        wrap.className = 'lab-bp-fab-wrap no-jargon-tips';
        wrap.innerHTML = `
            <button type="button" class="lab-bp-fab is-xray-fab" data-lab-xray-toggle="1" data-lab-xray-label="short" aria-label="Inspect elements on this page">X-Ray</button>
            <button type="button" class="lab-bp-fab" id="labBpFabBtn" aria-label="Open How It's Built and X-Ray guide"><span class="lab-bp-fab-icon" aria-hidden="true">i</span><span class="lab-bp-fab-text">How It's Built</span></button>
        `;
        document.body.appendChild(wrap);

        wrap.querySelector('#labBpFabBtn')?.addEventListener('click', () => openDrawer('overview'));
        wrap.querySelector('[data-lab-xray-toggle]')?.addEventListener('click', () => {
            if (xrayActive) stopXray();
            else startXray();
        });
    }

    function wireWorkbenchBridge() {
        if (!isWorkbenchPage) return;

        const bindWbButtons = () => {
            const topBtn = document.getElementById('wbBlueprintBtn');
            if (topBtn && !topBtn.dataset.bpWired) {
                topBtn.dataset.bpWired = '1';
                topBtn.addEventListener('click', () => {
                    currentScope = 'module';
                    openDrawer('overview');
                });
            }
            const menuBp = document.getElementById('wbMenuBlueprint');
            if (menuBp && !menuBp.dataset.bpWired) {
                menuBp.dataset.bpWired = '1';
                menuBp.addEventListener('click', () => {
                    currentScope = 'module';
                    openDrawer('overview');
                });
            }
            const menuXray = document.getElementById('wbMenuXray');
            if (menuXray && !menuXray.dataset.bpWired) {
                menuXray.dataset.bpWired = '1';
                menuXray.addEventListener('click', () => {
                    if (xrayActive) stopXray();
                    else startXray();
                });
            }
        };

        bindWbButtons();
        window.setTimeout(bindWbButtons, 250);
        window.setTimeout(bindWbButtons, 800);

        const hookApi = () => {
            if (window.LAB_WORKBENCH_API && typeof window.LAB_WORKBENCH_API.onModuleChange === 'function') {
                window.LAB_WORKBENCH_API.onModuleChange(() => {
                    if (xrayActive) stopXray();
                    if (isOpen && currentScope === 'module') {
                        loadAndRenderActive();
                    }
                });
                return true;
            }
            return false;
        };
        if (!hookApi()) {
            window.setTimeout(hookApi, 300);
        }
    }

    function wireGateAndRouteSync() {
        const resync = () => {
            const lockedNow = isAuthGateLocked(document);
            const slugNow = detectPageSlug();
            const stateChanged = lockedNow !== lastLockedState || slugNow !== currentSlug;
            lastLockedState = lockedNow;
            if (!stateChanged) return;
            if (xrayActive) stopXray();
            if (isOpen) loadAndRenderActive();
        };

        lastLockedState = isAuthGateLocked(document);
        window.addEventListener('hashchange', resync);
        window.addEventListener('popstate', resync);

        // Watch auth gate and appShell visibility transitions (dar-command, upset-parlay-engine, macro-catalyst-engine)
        const targets = [
            document.getElementById('lockScreen'),
            document.getElementById('authGate'),
            document.getElementById('appShell')
        ].filter(Boolean);

        if (targets.length && typeof MutationObserver !== 'undefined') {
            const obs = new MutationObserver(resync);
            targets.forEach(t => obs.observe(t, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }));
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (xrayActive) stopXray();
            else if (isOpen) closeDrawer();
        }
    });

    function boot() {
        mountStandaloneFab();
        wireWorkbenchBridge();
        wireGateAndRouteSync();
    }

    window.CGIBSONLAB_BLUEPRINT = {
        version: '2.0.0',
        open: openDrawer,
        close: closeDrawer,
        startXray,
        stopXray,
        refreshForActiveTarget: loadAndRenderActive
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
