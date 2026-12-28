/**
 * CGIBSONLAB — UNIVERSAL "HOW IT'S BUILT" BLUEPRINT DRAWER & LIVE ELEMENT X-RAY v1.0
 *
 * Gives every workbench, module, standalone tool, private engine, and the homepage:
 *   1. A 5-tab plain-English "How It's Built" drawer written so non-programmers,
 *      non-mathematicians, and curious high schoolers can understand and duplicate
 *      every single moving piece from scratch.
 *   2. Live Element X-Ray mode: outlines real sliders, dropdowns, buttons, inputs,
 *      charts, and scorecards directly on the page (or inside the active same-origin
 *      workbench iframe) with clickable numbered beacons.
 *   3. Automatic high-school jargon tooltips inside every drawer & X-Ray card.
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
        const path = window.location.pathname.replace(/\/+$/, '');
        if (!path || path === '' || path === '/index.html') return '_lab-home';
        if (path === '/npr') return 'npr-network-portal';
        const mProj = path.match(/^\/projects\/([^/]+)/);
        if (mProj) return mProj[1];
        const mPriv = path.match(/^\/(macro-catalyst-engine|upset-parlay-engine)/);
        if (mPriv) return mPriv[1];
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

        // Graceful fallback if JSON is unavailable: build a helpful card from page metadata
        const fallback = {
            slug,
            title: document.title.split('|')[0].trim() || slug,
            kind: isWorkbenchPage ? 'module' : 'tool',
            track: 'Digital Strategy Lab',
            oneLiner: document.querySelector('meta[name="description"]')?.content || 'Interactive browser tool built with plain HTML, CSS, and JavaScript.',
            analogy: 'Think of this tool like an interactive calculator and worksheet combined in one web page—every button or slider updates the answers right in your browser.',
            ingredients: {
                staticData: 'Built-in lists, rules, and examples stored right inside the project folder.',
                liveFeeds: 'Runs locally in your browser (check the page source for any optional free public APIs).',
                storagePrivacy: 'Your inputs stay on your own device in browser memory or localStorage—no account required.'
            },
            howItWorksSteps: [
                { title: 'Step 1: You pick an example or tweak a control', detail: 'Every slider, dropdown, text box, or button on the screen has an event listener watching for your changes.' },
                { title: 'Step 2: JavaScript runs the plain-English rules', detail: 'The page reads your current settings, applies the formulas or decision rules in its JS files, and prepares updated results.' },
                { title: 'Step 3: The screen redraws instantly', detail: 'JavaScript updates the DOM—refreshing scores, charts, badges, and copyable summaries without reloading the page.' }
            ],
            workedExample: 'Try changing any single slider or preset button on screen and watch how the main output cards recalculate immediately.',
            elements: [],
            files: [
                { path: 'index.html', role: 'The Skeleton (HTML)', plain: 'Sets up the headings, controls, and containers on the page.' },
                { path: 'styles.css', role: 'Paint & Layout (CSS)', plain: 'Controls colors, typography, spacing, and mobile layout.' },
                { path: 'js/main.js', role: 'The Traffic Cop (JavaScript)', plain: 'Listens for clicks and drags, runs the rules, and draws the updated results.' }
            ],
            buildRecipe: [
                'Create a clean folder with index.html, styles.css, and js/main.js.',
                'Build the visible inputs and empty result containers in index.html first.',
                'Store your sample scenarios or lookup tables as plain JavaScript objects or JSON.',
                'Write one pure calculation function that turns the current input values into a neat result object.',
                'Attach input/click event listeners that run your calculation function and update the result boxes.'
            ],
            spreadsheetEquivalent: 'Put your inputs in cells B2:B6, your lookup rules on a second tab, and your final formulas in a Results block—the JavaScript file is just a cleaner, clickable version of that exact sheet.',
            guidePath: `/docs/guides/${slug}-guide.md`
        };
        blueprintCache.set(slug, fallback);
        return fallback;
    }

    // ========================================================================
    // LIVE ELEMENT X-RAY DISCOVERY & HIGHLIGHTER (Works on Static + Dynamic DOM)
    // ========================================================================
    function humanizeElementInfo(el, matchedCurated) {
        const tag = el.tagName.toLowerCase();
        const type = (el.getAttribute('type') || '').toLowerCase();
        let label = matchedCurated?.name || matchedCurated?.label || '';

        if (!label) {
            const id = el.id;
            if (id && el.ownerDocument) {
                const lbl = el.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`);
                if (lbl) label = lbl.textContent.trim();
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
            else if (tag === 'table') label = 'Comparison / Results Table';
            else if (tag === 'canvas' || tag === 'svg') label = 'Live Visual Chart / Diagram';
            else label = 'Interactive Control';
        }

        if (matchedCurated) {
            return {
                el,
                name: label,
                kind: matchedCurated.kind || inferKind(tag, type),
                whatItDoes: matchedCurated.whatItDoes || '',
                behindTheScenes: matchedCurated.behindTheScenes || '',
                howToBuild: matchedCurated.howToBuild || '',
                whereItLives: matchedCurated.whereItLives || ''
            };
        }

        // Plain-English auto-explanation for dynamically rendered controls
        const kind = inferKind(tag, type);
        let whatItDoes = '';
        let behindTheScenes = '';
        let howToBuild = '';

        if (tag === 'input' && type === 'range') {
            const min = el.getAttribute('min') ?? '0';
            const max = el.getAttribute('max') ?? '100';
            const val = el.value;
            whatItDoes = `Lets you slide "${label}" smoothly between ${min} and ${max} (currently set to ${val}) to test "what-if" scenarios live.`;
            behindTheScenes = `Every pixel you drag fires an "input" event listener in JavaScript. The app saves the new number into its state, re-runs the calculator math, and repaints every linked score and chart immediately.`;
            howToBuild = `Use <input type="range" min="${min}" max="${max}"> in HTML, then add addEventListener("input", recalc) in JavaScript. Spreadsheet twin: changing one input cell that every formula cell points to.`;
        } else if (tag === 'select') {
            const optCount = el.options ? el.options.length : 0;
            whatItDoes = `Lets you choose one setting from ${optCount || 'several'} preset options for "${label}".`;
            behindTheScenes = `Picking an option fires a "change" event listener. JavaScript looks up the matching row in its built-in data list (JSON/array) and swaps the numbers or rules on screen.`;
            howToBuild = `Use <select> with <option> tags in HTML and attach addEventListener("change", update). Spreadsheet twin: a Data Validation dropdown paired with VLOOKUP / XLOOKUP.`;
        } else if (tag === 'input' && (type === 'checkbox' || type === 'radio')) {
            whatItDoes = `Acts as a simple ON/OFF switch (a boolean) for "${label}".`;
            behindTheScenes = `Clicking flips el.checked between true and false. JavaScript runs an if / else branch—turning that rule, filter, or bonus adjustment on or off and redrawing the output.`;
            howToBuild = `Use <input type="${type}"> in HTML and check if (el.checked) { ... } in JavaScript. Spreadsheet twin: a checkbox cell connected to an =IF(A1=TRUE, ..., ...) formula.`;
        } else if (tag === 'textarea' || (tag === 'input' && ['text', 'number', 'search', 'email', 'url', 'date'].includes(type))) {
            whatItDoes = `Accepts your own custom ${type === 'number' ? 'number' : 'text or data'} for "${label}" so you can test real-world cases instead of only built-in examples.`;
            behindTheScenes = `Reads el.value as you type or submit, cleans/validates it (so blank or weird entries don't crash the math), and feeds it straight into the tool's scoring or formatting engine.`;
            howToBuild = `Use <${tag}${tag === 'input' ? ` type="${type}"` : ''}> in HTML and read el.value inside an "input" or "change" listener.`;
        } else if (tag === 'button') {
            const txt = label.toLowerCase();
            if (/copy|export|download|csv|print|share/.test(txt)) {
                whatItDoes = `Packages your current results ("${label}") so you can paste them into Slack, email, docs, or a spreadsheet in one click.`;
                behindTheScenes = `Collects the latest state values into a neat text template (or CSV string) and calls navigator.clipboard.writeText()—or creates a temporary downloadable Blob file right in your browser.`;
                howToBuild = `Add a <button> in HTML and wire a click listener that builds a template string and calls navigator.clipboard.writeText(output).`;
            } else if (/reset|clear/.test(txt)) {
                whatItDoes = `Resets your sliders and choices back to the clean starting defaults.`;
                behindTheScenes = `Restores the app's default state object, updates every input element's value, and calls render() once to refresh the display.`;
                howToBuild = `Keep a constant DEFAULTS object in JavaScript; on click, copy it back into state and re-run render().`;
            } else {
                whatItDoes = `Triggers the "${label}" action, preset, or view switch on this screen.`;
                behindTheScenes = `Listening via addEventListener("click", ...): updates which mode, preset, or tab is active in state, toggles active CSS highlight classes, and redraws the live workspace.`;
                howToBuild = `Use a semantic <button type="button"> in HTML and attach a click handler that updates state and calls render().`;
            }
        } else if (tag === 'table') {
            whatItDoes = `Displays structured rows and columns side-by-side so you can compare options, numbers, or breakdowns at a glance.`;
            behindTheScenes = `JavaScript loops over an array of calculated items (.map(...)) and builds one <tr> row per item—automatically sorting or filtering rows whenever you change a control.`;
            howToBuild = `Create a <table> with a fixed <thead> header and an empty <tbody>, then fill tbody.innerHTML from your sorted JavaScript array.`;
        } else if (tag === 'canvas' || tag === 'svg') {
            whatItDoes = `Draws a live visual chart, map, or diagram that reshapes immediately when your inputs move.`;
            behindTheScenes = `Takes the calculated numbers, normalizes them to fit the pixel width/height of the box, and updates SVG paths/bars (or Canvas draw commands) in real time.`;
            howToBuild = `Start with simple CSS percentage bars (<div style="width: 68%">) or inline <svg> rectangles whose width/height attributes come straight from your calculated percentages.`;
        } else {
            whatItDoes = `Live output panel showing calculated results, scores, or guidance for "${label}".`;
            behindTheScenes = `Whenever any input changes, the render() function writes updated numbers, plain-English verdicts, and status colors (Green / Yellow / Red) directly into this container in the DOM.`;
            howToBuild = `Place an empty <div id="outputBox"> in HTML, then set document.getElementById("outputBox").innerHTML = ... whenever your calculation runs.`;
        }

        return {
            el,
            name: label,
            kind,
            whatItDoes,
            behindTheScenes,
            howToBuild,
            whereItLives: el.id ? `Element #${el.id} (rendered in DOM)` : `Dynamic <${tag}> control inside active module`
        };
    }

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

        const addMatch = (el, curated) => {
            if (!el || usedEls.has(el)) return;
            if (!isElementVisible(el, win)) return;
            // Avoid nesting a child inside an already-picked small control
            for (const existing of usedEls) {
                if (existing.contains(el) && existing.getBoundingClientRect().height < 120) return;
            }
            usedEls.add(el);
            picked.push(humanizeElementInfo(el, curated));
        };

        // 1. Match curated selectors from blueprint JSON first
        if (bp && Array.isArray(bp.elements)) {
            for (const item of bp.elements) {
                if (!item.selector) continue;
                try {
                    const el = doc.querySelector(item.selector);
                    if (el) addMatch(el, item);
                } catch { /* invalid selector ignored */ }
            }
        }

        // 2. Auto-discover visible interactive controls & key readouts (handles 100% JS-rendered modules!)
        const MAX_BEACONS = 18;
        const scanSelectors = [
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
                    if (r.width < 90 || r.height < 60) continue; // skip tiny icons
                }
                const before = picked.length;
                addMatch(el, null);
                if (picked.length > before) addedInBucket++;
            }
        }

        // Fallback: if still fewer than 3, pick visible buttons in main
        if (picked.length < 3) {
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
                ${(!currentBlueprint?.hideBuildDetails && hasText(item.howToBuild)) ? `<p><strong>How to build this piece:</strong> ${esc(item.howToBuild)}</p>` : ''}
                ${(!currentBlueprint?.hideBuildDetails && hasText(item.whereItLives)) ? `<p style="font-size:0.76rem;color:var(--bp-muted);"><strong>Where it lives:</strong> ${esc(item.whereItLives)}</p>` : ''}
            </div>
            <div class="lab-xray-pop-foot">
                <button type="button" class="lab-bp-btn" id="labXrayOpenDrawerBtn">${currentBlueprint?.hideBuildDetails ? 'Open Overview' : 'Open Full Build Blueprint'}</button>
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

        // Close drawer temporarily so the user can see the whole interactive page clearly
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
            countSpan.textContent = `X-Ray Active (${liveDiscoveredElements.length} elements) — Click any orange number badge to see how it works`;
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
    // COPY COMPLETE REPRODUCIBLE BUILD BLUEPRINT (Markdown for Human or AI)
    // ========================================================================
    function buildCopyableBlueprintText(bp) {
        const lines = [];
        lines.push(`# ${bp.title} — Plain-English Build Blueprint`);
        lines.push(`Slug: ${bp.slug} | Track: ${bp.track || 'Digital Strategy Lab'}`);
        lines.push('');
        lines.push('## 1. The Everyday Idea');
        lines.push(bp.oneLiner || '');
        if (bp.analogy) lines.push(`Analogy: ${bp.analogy}`);
        lines.push('');
        lines.push('## 2. Ingredients List');
        lines.push(`- Built-In Data: ${bp.ingredients?.staticData || ''}`);
        lines.push(`- Live Free Feeds: ${bp.ingredients?.liveFeeds || ''}`);
        lines.push(`- Where Your Work Lives (Privacy): ${bp.ingredients?.storagePrivacy || ''}`);
        lines.push('');
        lines.push('## 3. How the Brain Works (Step-by-Step Logic)');
        (bp.howItWorksSteps || []).forEach((s, i) => {
            lines.push(`${i + 1}. ${s.title}: ${s.detail}`);
        });
        if (bp.workedExample) {
            lines.push('');
            lines.push(`Worked Example: ${bp.workedExample}`);
        }
        lines.push('');
        lines.push('## 4. Interactive Elements Breakdown');
        const els = (bp.elements && bp.elements.length) ? bp.elements : liveDiscoveredElements;
        els.forEach((el, i) => {
            lines.push(`${i + 1}. ${el.name} (${el.kind || 'Control'})`);
            lines.push(`   - What it does: ${el.whatItDoes}`);
            lines.push(`   - Behind the scenes: ${el.behindTheScenes}`);
            lines.push(`   - How to build it: ${el.howToBuild}`);
        });
        lines.push('');
        lines.push('## 5. File Map');
        (bp.files || []).forEach(f => {
            lines.push(`- ${f.path} (${f.role}): ${f.plain}`);
        });
        lines.push('');
        lines.push('## 6. Step-by-Step Build Recipe (Recreate From Scratch)');
        (bp.buildRecipe || []).forEach((step, i) => {
            lines.push(`${i + 1}. ${step}`);
        });
        if (bp.spreadsheetEquivalent) {
            lines.push('');
            lines.push(`Spreadsheet / No-Code Equivalent: ${bp.spreadsheetEquivalent}`);
        }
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
            <span id="labXrayCount">X-Ray Active — Click any orange number badge to inspect how it works</span>
            <button type="button" class="lab-xray-banner-btn" id="labXrayBannerDrawerBtn">Full Blueprint</button>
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
                        <p class="lab-bp-eyebrow" id="labBpEyebrow">Plain-English Build Blueprint</p>
                        <h2 class="lab-bp-title" id="labBpTitle">Loading blueprint&hellip;</h2>
                    </div>
                    <button type="button" class="lab-bp-close" id="labBpCloseBtn" aria-label="Close How It's Built drawer">&times;</button>
                </div>
                <div class="lab-bp-head-bar">
                    ${isWorkbenchPage ? `
                        <div class="lab-bp-scope-pills" role="group" aria-label="Blueprint scope">
                            <button type="button" class="lab-bp-scope-btn is-active" data-bp-scope="module">Active Module</button>
                            <button type="button" class="lab-bp-scope-btn" data-bp-scope="suite">Whole Workbench</button>
                        </div>
                    ` : '<span style="font-size:0.74rem;color:var(--bp-muted);font-weight:600;">Zero-jargon guide &bull; hover dotted words for definitions</span>'}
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
                <button type="button" class="lab-bp-btn" id="labBpCopyBtn">Copy Complete Build Blueprint</button>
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
                await navigator.clipboard.writeText(buildCopyableBlueprintText(currentBlueprint));
                btn.textContent = 'Copied Full Blueprint ✓';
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
            eyebrowEl.textContent = bp.eyebrowOverride || `${bp.track || 'Digital Strategy Lab'} • ${bp.kind === 'workbench' ? 'Multi-Module Workbench' : 'Interactive Module'} ${hideBuildDetails ? 'Overview' : 'Blueprint'}`;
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

        let html = '';

        if (activeTab === 'overview') {
            html = `
                <div class="lab-bp-card">
                    <h3>What This Tool Does (In Everyday English)</h3>
                    <p>${esc(bp.oneLiner)}</p>
                    ${bp.problem ? `<p><strong>The real-world headache it fixes:</strong> ${esc(bp.problem)}</p>` : ''}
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
                        <span class="lab-bp-ing-tag">Ingredient 1 &bull; Built-In Fact Tables</span>
                        <p>${esc(bp.ingredients?.staticData || 'Built-in lists, rules, and examples stored right inside the folder.')}</p>
                    </div>
                    <div class="lab-bp-ing-box">
                        <span class="lab-bp-ing-tag">Ingredient 2 &bull; Live Free Feeds vs. Offline</span>
                        <p>${esc(bp.ingredients?.liveFeeds || '100% offline-friendly—runs directly in your browser without external API calls.')}</p>
                    </div>
                    <div class="lab-bp-ing-box">
                        <span class="lab-bp-ing-tag">Ingredient 3 &bull; Where Your Work Lives (Privacy)</span>
                        <p>${esc(bp.ingredients?.storagePrivacy || 'Everything stays privately in your own browser—zero logins or tracking.')}</p>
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
                    <h3>How the Brain Turns Your Clicks Into Answers</h3>
                    <p>No black boxes here. Every calculation follows plain step-by-step rules you could double-check on paper or in a spreadsheet.</p>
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
                        <h3>Plain-English Rule Book (Math Translated)</h3>
                        <div class="lab-bp-el-rows">
                            ${bp.keyFormulas.map(f => `<p class="lab-bp-el-row"><strong>${esc(f.name)}:</strong> ${esc(f.plain)}</p>`).join('')}
                        </div>
                    </div>
                ` : ''}
            `;
        } else if (activeTab === 'elements') {
            // Merge curated blueprint elements + live discovered controls on current screen
            const { doc, win } = getTargetDocumentAndWindow();
            liveDiscoveredElements = discoverLiveElements(doc, win, bp);
            const displayList = liveDiscoveredElements.length
                ? liveDiscoveredElements
                : (bp.elements || []);

            html = `
                <div class="lab-bp-callout is-warm">
                    <span class="lab-bp-callout-label">Interactive Element X-Ray</span>
                    Want to click directly on a slider, dropdown, chart, or button on the live tool to see how THAT exact piece works? Hit <strong>Launch Live Element X-Ray on Page</strong> above—or browse every element below.
                </div>
                <div class="lab-bp-el-list">
                    ${displayList.map((item, i) => `
                        <article class="lab-bp-el-card">
                            <div class="lab-bp-el-head">
                                <div class="lab-bp-el-title-wrap">
                                    <span class="lab-bp-el-badge">${i + 1}</span>
                                    <span class="lab-bp-el-name">${esc(item.name)}</span>
                                </div>
                                <span class="lab-bp-el-kind">${esc(item.kind || 'Control')}</span>
                            </div>
                            <div class="lab-bp-el-rows">
                                ${hasText(item.whatItDoes) ? `<p class="lab-bp-el-row"><strong>What it does:</strong> ${esc(item.whatItDoes)}</p>` : ''}
                                ${hasText(item.behindTheScenes) ? `<p class="lab-bp-el-row"><strong>Behind the scenes:</strong> ${esc(item.behindTheScenes)}</p>` : ''}
                                ${(!hideBuildDetails && hasText(item.howToBuild)) ? `<p class="lab-bp-el-row"><strong>How to build this piece:</strong> ${esc(item.howToBuild)}</p>` : ''}
                            </div>
                            ${(!hideBuildDetails && hasText(item.whereItLives)) ? `<div class="lab-bp-el-code">Where it lives: ${esc(item.whereItLives)}</div>` : ''}
                        </article>
                    `).join('')}
                </div>
            `;
        } else if (activeTab === 'build') {
            const files = bp.files || [];
            const recipe = bp.buildRecipe || [];
            html = `
                <div class="lab-bp-card">
                    <h3>File Map (What Each File Actually Does)</h3>
                    <p>Every project splits structure, paint, facts, and math into separate files so a beginner can tweak one part without breaking the rest.</p>
                </div>
                <div class="lab-bp-file-list">
                    ${files.map(f => `
                        <div class="lab-bp-file-row">
                            <div class="lab-bp-file-top">
                                <span class="lab-bp-file-path">${esc(f.path)}</span>
                                <span class="lab-bp-file-role">${esc(f.role)}</span>
                            </div>
                            <p class="lab-bp-file-desc">${esc(f.plain)}</p>
                        </div>
                    `).join('')}
                </div>
                <div class="lab-bp-card">
                    <h3>Step-by-Step Build Recipe (Duplicate It From Scratch)</h3>
                    <ol class="lab-bp-steps" style="margin-top:0.55rem;margin-bottom:0;">
                        ${recipe.map((step, i) => `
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
                        <span class="lab-bp-callout-label">No-Code / Spreadsheet Mental Model</span>
                        ${esc(bp.spreadsheetEquivalent)}
                    </div>
                ` : ''}
            `;
        } else if (activeTab === 'jargon') {
            const combinedText = [
                bp.title, bp.oneLiner, bp.problem, bp.analogy,
                bp.ingredients?.staticData, bp.ingredients?.liveFeeds, bp.ingredients?.storagePrivacy,
                bp.workedExample, bp.spreadsheetEquivalent,
                ...(bp.howItWorksSteps || []).map(s => `${s.title} ${s.detail}`),
                ...(bp.files || []).map(f => `${f.role} ${f.plain}`),
                ...(bp.buildRecipe || []),
                ...(bp.jargonTerms || [])
            ].join(' ');

            const terms = window.CGIBSONLAB_JARGON?.getTermsInText
                ? window.CGIBSONLAB_JARGON.getTermsInText(combinedText, 28)
                : [];

            html = `
                <div class="lab-bp-card">
                    <h3>Every Unfamiliar Term Decoded (High-School Level)</h3>
                    <p>You can also hover or tap any dotted-underlined word anywhere in this drawer or inside the live tool to get these definitions on the spot.</p>
                </div>
                <div class="lab-bp-glossary-grid">
                    ${terms.length ? terms.map(t => `
                        <article class="lab-bp-gloss-card no-jargon-tips">
                            <h4>${esc(t.title)}</h4>
                            <p>${esc(t.plain)}</p>
                            ${t.analogy ? `<p style="color:var(--bp-accent);"><strong>Think of it like:</strong> ${esc(t.analogy)}</p>` : ''}
                            <p style="color:var(--bp-muted);"><strong>Why it matters:</strong> ${esc(t.why)}</p>
                        </article>
                    `).join('') : '<p>No technical jargon detected on this screen—everything is written in plain everyday English!</p>'}
                </div>
            `;
        }

        bodyEl.innerHTML = html;
        bodyEl.scrollTop = 0;

        // Run universal high-school jargon tooltips inside the drawer!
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

        // Wire workbench top-bar button & menu items (if already mounted)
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

        // Keep drawer & X-Ray synced whenever user switches module tabs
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

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (xrayActive) stopXray();
            else if (isOpen) closeDrawer();
        }
    });

    function boot() {
        mountStandaloneFab();
        wireWorkbenchBridge();
    }

    window.CGIBSONLAB_BLUEPRINT = {
        version: '1.0.0',
        open: openDrawer,
        close: closeDrawer,
        startXray,
        stopXray
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
