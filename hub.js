/**
 * Digital Strategy Lab (cgibsonlab.com) | Search Desk & Theme Rooms Controller
 *
 * Powers:
 *  1. Search Desk (Instant Client-Side Intent/Synonym Engine + Edge Cloudflare Neural Reranker)
 *  2. Eight Clean Individual Theme Tiles & Collapsible Theme Rooms (?theme=<slug>)
 *  3. Quiet "For Hiring Managers" Skills Matrix Drawer + Curated Role Packs (?pack=<slug>)
 *  4. "Meet Christian" Drawer + Corporate Buzzword Easter Egg + Live Spotify Status
 *  5. "Wander" Postcard Micro-Loop + Dynamic Footer Liner Note Count
 */
(function () {
    'use strict';

    const registry = window.LAB_WORKBENCH_REGISTRY;
    const JOB_PACKS = window.LAB_JOB_PACKS || {};
    if (!registry || !Array.isArray(registry.workbenches)) return;

    const cityGuide = registry.cityGuide || {};
    const themes = Array.isArray(cityGuide.themes) ? cityGuide.themes : [];
    const workbenchesById = new Map(registry.workbenches.map(w => [w.id, w]));
    const standalonesBySlug = new Map((registry.standalones || []).map(s => [s.slug, s]));
    const themesById = new Map(themes.map(th => [th.id, th]));

    // Map every workbench ID and standalone slug to its parent theme
    const themeByItemKey = new Map();
    themes.forEach(th => {
        (th.items || []).forEach(ref => {
            themeByItemKey.set(`${ref.kind}:${ref.id}`, th);
            if (!themeByItemKey.has(ref.id)) themeByItemKey.set(ref.id, th);
        });
    });

    const LEGACY_FOCUS_TO_THEME = {
        all: '',
        stories: 'web-writing',
        calculators: 'money-civics',
        discovery: 'music-culture',
        planners: 'travel-cities',
        teams: 'work-teams',
        checks: 'web-writing',
        social: 'daily-life',
        agency: 'work-teams',
        editorial: 'web-writing',
        mission: 'work-teams',
        engineering: 'web-writing',
        fun: 'sports-play',
        sports: 'sports-play',
        travel: 'travel-cities',
        email: 'web-writing',
        thirdplace: 'third-place',
        gamenight: 'third-place',
        trivia: 'third-place'
    };

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getItemTheme(kind, id, fallbackParentId = '') {
        return (
            themeByItemKey.get(`${kind}:${id}`) ||
            themeByItemKey.get(id) ||
            (fallbackParentId ? themeByItemKey.get(`workbench:${fallbackParentId}`) || themeByItemKey.get(fallbackParentId) : null) ||
            themes[0] ||
            { id: 'lab', name: 'Digital Strategy Lab', accent: '#c2410c', mood: 'culture' }
        );
    }

    // ------------------------------------------------------------------------
    // 1. Build Unified Searchable Catalog & Update Quiet Footer Liner Note
    // ------------------------------------------------------------------------
    const uniqueTools = [];
    const toolBySlug = new Map();

    registry.workbenches.forEach(wb => {
        const th = getItemTheme('workbench', wb.id);
        (wb.modules || []).forEach(mod => {
            if (toolBySlug.has(mod.slug)) return;
            const entry = {
                id: `mod:${mod.slug}`,
                slug: mod.slug,
                kind: 'module',
                title: mod.fullTitle || mod.tab,
                shortTitle: String(mod.tab || '').replace(/^\d{2}\s+/, '').trim(),
                hint: mod.hint || mod.desc || '',
                desc: mod.desc || mod.hint || '',
                themeId: th.id,
                themeName: th.name,
                themeAccent: th.accent,
                themeMood: th.mood,
                parentId: wb.id,
                parentTitle: wb.shortTitle || wb.title,
                url: `/projects/${wb.id}/?module=${encodeURIComponent(mod.slug)}`,
                standaloneUrl: `/projects/${mod.slug}/`,
                problems: wb.problems || [],
                vibes: wb.vibes || [],
                skills: wb.skills || [],
                wanderNote: mod.hint || wb.wanderNote || ''
            };
            toolBySlug.set(mod.slug, entry);
            uniqueTools.push(entry);
        });
    });

    (registry.standalones || []).forEach(st => {
        const th = getItemTheme('standalone', st.slug);
        const targetUrl = st.url || `/projects/${st.slug}/`;
        if (toolBySlug.has(st.slug)) {
            const existing = toolBySlug.get(st.slug);
            existing.standaloneFlagshipUrl = targetUrl;
            existing.vibes = Array.from(new Set([...(existing.vibes || []), ...(st.vibes || []), ...(st.keywords || [])]));
            return;
        }
        const entry = {
            id: `st:${st.slug}`,
            slug: st.slug,
            kind: 'standalone',
            title: st.title,
            shortTitle: st.shortTitle || st.title,
            hint: st.cardHook || st.desc || '',
            desc: st.desc || st.cardHook || '',
            themeId: th.id,
            themeName: th.name,
            themeAccent: th.accent,
            themeMood: th.mood,
            parentId: '',
            parentTitle: st.kindLabel || 'Interactive Original',
            url: targetUrl,
            standaloneUrl: targetUrl,
            problems: st.problems || [],
            vibes: [...(st.vibes || []), ...(st.keywords || [])],
            skills: st.skills || [],
            wanderNote: st.wanderNote || st.cardHook || ''
        };
        toolBySlug.set(st.slug, entry);
        uniqueTools.push(entry);
    });

    // Dynamic footer liner note count
    const linerCountEl = document.getElementById('footerLinerCount');
    if (linerCountEl) {
        linerCountEl.textContent = `${uniqueTools.length} working tools`;
    }

    // Build searchable corpus (both workbenches and individual tools/standalones)
    const conciergeCorpus = [];
    registry.workbenches.forEach(wb => {
        const th = getItemTheme('workbench', wb.id);
        const modNames = (wb.modules || []).map(m => `${m.tab} ${m.hint}`).join('. ');
        conciergeCorpus.push({
            id: `wb:${wb.id}`,
            kind: 'workbench',
            slug: wb.id,
            title: wb.title,
            themeId: th.id,
            themeName: th.name,
            themeAccent: th.accent,
            parentLabel: 'Workbench',
            url: `/projects/${wb.id}/`,
            why: wb.cardHook || wb.shortTagline || wb.tagline || '',
            passage: `${wb.title}. Theme: ${th.name}. ${wb.cardHook || ''} Problems: ${(wb.problems || []).join('; ')}. Skills: ${(wb.skills || []).join(', ')}. Vibes: ${(wb.vibes || []).join(', ')}. Parts: ${modNames}`.slice(0, 380),
            searchText: `${wb.title} ${wb.shortTitle} ${th.name} ${th.hint} ${wb.cardHook} ${wb.tagline} ${(wb.problems || []).join(' ')} ${(wb.vibes || []).join(' ')} ${(wb.skills || []).join(' ')} ${modNames}`.toLowerCase()
        });
    });

    uniqueTools.forEach(t => {
        conciergeCorpus.push({
            id: t.id,
            kind: t.kind,
            slug: t.slug,
            title: t.title,
            themeId: t.themeId,
            themeName: t.themeName,
            themeAccent: t.themeAccent,
            parentLabel: t.kind === 'module' ? `Inside ${t.parentTitle}` : t.parentTitle,
            url: t.url,
            why: t.hint || t.desc,
            passage: `${t.title} (${t.parentTitle}). Theme: ${t.themeName}. ${t.desc} ${(t.vibes || []).join(', ')}`.slice(0, 380),
            searchText: `${t.title} ${t.shortTitle} ${t.slug.replace(/-/g, ' ')} ${t.themeName} ${t.hint} ${t.desc} ${t.parentTitle} ${(t.vibes || []).join(' ')} ${(t.skills || []).join(' ')}`.toLowerCase()
        });
    });

    // ------------------------------------------------------------------------
    // 2. Eight Theme Tiles & Collapsible Theme Room
    // ------------------------------------------------------------------------
    const frontPorchSection = document.getElementById('frontPorchSection');
    const themeTilesGrid = document.getElementById('themeTilesGrid');
    const themeRoomSection = document.getElementById('themeRoomSection');
    const themeRoomDot = document.getElementById('themeRoomDot');
    const themeRoomTitle = document.getElementById('themeRoomTitle');
    const themeRoomDesc = document.getElementById('themeRoomDesc');
    const themeRoomGrid = document.getElementById('themeRoomGrid');
    const closeThemeBtn = document.getElementById('closeThemeBtn');
    const copyThemeLinkBtn = document.getElementById('copyThemeLinkBtn');

    let activeThemeId = '';

    function renderThemeTiles() {
        if (!themeTilesGrid) return;
        themeTilesGrid.innerHTML = themes.map(th => `
            <button
                type="button"
                class="theme-tile${activeThemeId === th.id ? ' is-active' : ''}"
                data-theme-pick="${escapeHtml(th.id)}"
                data-picker-label="${escapeHtml(th.name)}"
                style="--theme-accent:${escapeHtml(th.accent)};"
                aria-pressed="${activeThemeId === th.id ? 'true' : 'false'}"
            >
                <div class="theme-tile-top">
                    <span class="theme-tile-dot" aria-hidden="true"></span>
                    <span class="theme-tile-arrow" aria-hidden="true">&rarr;</span>
                </div>
                <strong class="theme-tile-name">${escapeHtml(th.name)}</strong>
                <span class="theme-tile-hint">${escapeHtml(th.hint)}</span>
            </button>
        `).join('');

        themeTilesGrid.querySelectorAll('[data-theme-pick]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.themePick;
                if (activeThemeId === targetId) {
                    closeTheme({ syncUrl: true });
                } else {
                    openTheme(targetId, { syncUrl: true, scroll: true });
                }
            });
        });
    }

    function renderRoomCard(ref, themeAccent) {
        if (ref.kind === 'workbench') {
            const wb = workbenchesById.get(ref.id);
            if (!wb) return '';
            const highlights = (wb.highlights || []).slice(0, 4).join(' · ');
            return `
                <article class="landmark-card" style="--card-accent:${escapeHtml(themeAccent)};">
                    <div>
                        <div class="landmark-top">
                            <span class="landmark-kind">Workbench</span>
                        </div>
                        <h4>${escapeHtml(wb.title)}</h4>
                        <p class="landmark-hook">${escapeHtml(wb.cardHook || wb.shortTagline || wb.tagline)}</p>
                        ${highlights ? `<div class="landmark-highlights"><strong>Inside:</strong> ${escapeHtml(highlights)}</div>` : ''}
                    </div>
                    <div class="landmark-actions">
                        <a href="/projects/${escapeHtml(wb.id)}/" class="btn primary">Open &rarr;</a>
                    </div>
                </article>
            `;
        }

        const st = standalonesBySlug.get(ref.id);
        if (!st) return '';
        const targetUrl = st.url || `/projects/${st.slug}/`;
        const highlights = (st.highlights || []).slice(0, 3).join(' · ');
        const isMind = Boolean(st.isMindGame);
        const kindLabel = st.kindLabel || 'Interactive Original';
        const ctaLabel = st.cta || 'Open';
        return `
            <article class="landmark-card${isMind ? ' is-mind' : ''}" style="--card-accent:${escapeHtml(themeAccent)};">
                <div>
                    <div class="landmark-top">
                        <span class="landmark-kind">${escapeHtml(kindLabel)}</span>
                    </div>
                    <h4>${escapeHtml(st.title)}</h4>
                    <p class="landmark-hook">${escapeHtml(st.cardHook || st.desc || st.tagline || '')}</p>
                    ${highlights ? `<div class="landmark-highlights">${escapeHtml(highlights)}</div>` : ''}
                </div>
                <div class="landmark-actions">
                    <a href="${escapeHtml(targetUrl)}" class="btn primary">${escapeHtml(ctaLabel)} &rarr;</a>
                </div>
            </article>
        `;
    }

    function syncThemeTileStates() {
        if (!themeTilesGrid) return;
        let activeIdx = -1;
        themeTilesGrid.querySelectorAll('[data-theme-pick]').forEach((btn, idx) => {
            const on = btn.dataset.themePick === activeThemeId;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            if (on) activeIdx = idx;
        });
        const selEl = themeTilesGrid._labPickerWrap?.querySelector('select');
        if (selEl) {
            const desiredVal = activeIdx >= 0 ? String(activeIdx) : '';
            if (selEl.value !== desiredVal) selEl.value = desiredVal;
        }
        if (typeof window.LAB_SYNC_MOBILE_PICKERS === 'function') {
            window.LAB_SYNC_MOBILE_PICKERS();
        }
    }

    function openTheme(themeId, { syncUrl = false, scroll = false } = {}) {
        const th = themesById.get(themeId);
        if (!th || !themeRoomSection || !themeRoomGrid) return;

        activeThemeId = th.id;
        syncThemeTileStates();

        themeRoomSection.style.setProperty('--theme-accent', th.accent);
        if (themeRoomDot) themeRoomDot.style.background = th.accent;
        if (themeRoomTitle) themeRoomTitle.textContent = th.name;
        if (themeRoomDesc) themeRoomDesc.textContent = th.description || th.hint || '';
        themeRoomGrid.innerHTML = (th.items || []).map(ref => renderRoomCard(ref, th.accent)).join('');
        themeRoomSection.hidden = false;

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.delete('pack');
            url.searchParams.delete('focus');
            url.searchParams.delete('side');
            url.searchParams.set('theme', th.id);
            window.history.replaceState({}, '', url.toString());
        }

        if (scroll) {
            themeRoomSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function closeTheme({ syncUrl = false } = {}) {
        activeThemeId = '';
        syncThemeTileStates();
        if (themeRoomSection) themeRoomSection.hidden = true;
        if (themeRoomGrid) themeRoomGrid.innerHTML = '';

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.delete('theme');
            url.searchParams.delete('focus');
            url.searchParams.delete('side');
            window.history.replaceState({}, '', url.toString());
        }
    }

    closeThemeBtn?.addEventListener('click', () => {
        closeTheme({ syncUrl: true });
        document.getElementById('themesSection')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    copyThemeLinkBtn?.addEventListener('click', async () => {
        if (!activeThemeId) return;
        const shareUrl = `https://cgibsonlab.com/?theme=${encodeURIComponent(activeThemeId)}`;
        const orig = copyThemeLinkBtn.textContent;
        try {
            await navigator.clipboard.writeText(shareUrl);
            copyThemeLinkBtn.textContent = 'Copied Theme Link ✓';
        } catch {
            copyThemeLinkBtn.textContent = shareUrl;
        }
        window.setTimeout(() => { copyThemeLinkBtn.textContent = orig; }, 2000);
    });

    document.getElementById('brandHomeLink')?.addEventListener('click', (e) => {
        if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
            e.preventDefault();
            exitJobPack({ syncUrl: false });
            closeTheme({ syncUrl: true });
            if (conciergeInput) conciergeInput.value = '';
            runConcierge('', { triggerNeural: false });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // ------------------------------------------------------------------------
    // 3. 2-Layer Search Desk (Instant Intent Scorer + Edge Neural Reranker)
    // ------------------------------------------------------------------------
    const conciergeForm = document.getElementById('conciergeForm');
    const conciergeInput = document.getElementById('conciergeInput');
    const conciergeClearBtn = document.getElementById('conciergeClearBtn');
    const conciergeQuickChips = document.getElementById('conciergeQuickChips');
    const conciergeResults = document.getElementById('conciergeResults');

    const STOP_WORDS = new Set([
        'a', 'an', 'the', 'to', 'of', 'in', 'on', 'for', 'with', 'and', 'or', 'is', 'are', 'am',
        'i', 'me', 'my', 'we', 'our', 'you', 'your', 'it', 'that', 'this', 'be', 'do', 'want',
        'need', 'help', 'can', 'how', 'what', 'show', 'find', 'get', 'some', 'something', 'about',
        'from', 'into', 'like', 'just', 'make', 'out', 'up', 'if', 'not', 'at', 'by', 'as', 'so'
    ]);

    const INTENT_SYNONYMS = {
        boss: ['qbr', 'executive', 'cfo', 'scope', 'friday', 'launch', 'workplace'],
        ceo: ['friday', 'launch', 'qbr', 'executive'],
        client: ['agency', 'scope', 'handoff', 'recap', 'health', 'support', 'account'],
        creep: ['scope', 'tradeoff', 'scripts'],
        pushback: ['scope', 'tradeoff', 'scripts', 'triage'],
        politely: ['scope', 'tradeoff', 'scripts', 'upstairs'],
        no: ['scope', 'tradeoff', 'suppress'],
        boring: ['jargon', 'pdf', 'story', 'aeo'],
        buzzword: ['jargon', 'translator'],
        jargon: ['jargon', 'translator', 'aeo'],
        ai: ['aeo', 'serp', 'pairing', 'neural', 'seo'],
        seo: ['aeo', 'serp', 'redirect', 'decay', 'keyword'],
        website: ['dns', 'cms', 'redirect', 'handoff', 'wordpress', 'launch'],
        email: ['preflight', 'lifecycle', 'suppress', 'multivariate', 'dns', 'mx'],
        spam: ['suppress', 'preflight', 'grassroots', 'fundraising'],
        donor: ['giving', 'advancement', 'fundraising', 'freshness'],
        nonprofit: ['advancement', 'giving', 'civic', 'foia', 'grassroots'],
        politics: ['civic', 'foia', 'money', 'rapid', 'ballot'],
        finance: ['money', 'tax', 'billionaire', 'compound', 'fed', 'ltv'],
        taxes: ['money', 'billionaire', 'civic', 'place'],
        housing: ['place', 'rent', 'buy', 'city', 'suburb', 'walkable'],
        rent: ['place', 'city', 'dc', 'chapel', 'savannah'],
        music: ['pairing', 'mender', 'indie', 'streaming', 'festival', 'concert', 'sample', 'vinyl', 'tiny'],
        playlist: ['mender', 'indie', 'listening', 'bpm'],
        concert: ['concert', 'fee', 'festival', 'tour'],
        book: ['pairing', 'overstory', 'table', 'engine'],
        movie: ['pairing', 'prestige', 'someone', 'film', 'table', 'engine'],
        film: ['pairing', 'prestige', 'shattered', 'table', 'engine'],
        art: ['pairing', 'table', 'museum', 'painting'],
        travel: ['stampbook', 'dupe', 'shoulder', 'layover', 'jet', 'door', 'rollcall', 'airport'],
        trip: ['rollcall', 'stampbook', 'dupe', 'shoulder', 'deal', 'door'],
        vacation: ['shoulder', 'dupe', 'stampbook', 'deal', 'jet'],
        friends: ['rollcall', 'common', 'thread', 'red', 'handed', 'jeopardy', 'scoresheet'],
        dating: ['common', 'thread', 'dc'],
        lonely: ['common', 'thread', 'touch', 'grass', 'analog'],
        bored: ['dc', 'roulette', 'touch', 'grass', 'analog', 'mind', 'wander'],
        phone: ['analog', 'button', 'touch', 'grass'],
        offline: ['analog', 'button', 'touch', 'grass'],
        weekend: ['dc', 'roulette', 'local', 'wild', 'touch', 'grass'],
        nature: ['local', 'wild', 'native', 'touch', 'grass'],
        sports: ['odds', 'parlay', 'tank', 'cowboys', 'athlete', 'refs', 'global'],
        betting: ['odds', 'parlay', 'lottery', 'vig'],
        gambling: ['odds', 'parlay', 'lottery'],
        nfl: ['cowboys', 'odds', 'tank', 'refs'],
        soccer: ['global', 'sports', 'matcher'],
        game: ['red', 'handed', 'jeopardy', 'scoresheet', 'mind', 'survive', 'friday', 'hit', 'post', 'tiny'],
        jeopardy: ['jeopardy', 'scoresheet', 'trivia', 'third', 'place'],
        trivia: ['jeopardy', 'scoresheet', 'third', 'place'],
        scoresheet: ['jeopardy', 'scoresheet', 'trivia'],
        party: ['red', 'handed', 'jeopardy', 'scoresheet', 'third', 'place'],
        third: ['third', 'place', 'jeopardy', 'red', 'handed'],
        mystery: ['red', 'handed', 'murder'],
        habits: ['human', 'tuesday', 'home', 'cue', 'learning', 'batteries'],
        sleep: ['caffeine', 'sleep', 'circadian', 'batteries', 'jet'],
        caffeine: ['caffeine', 'sleep', 'batteries'],
        energy: ['batteries', 'caffeine', 'meal', 'stress', 'ultradian'],
        family: ['upstairs', 'downstairs', 'stimulus', 'gardener', 'human'],
        stress: ['stress', 'bucket', 'breath', 'vagal', 'stimulus', 'touch'],
        workplace: ['workplace', 'signal', 'rumor', 'invisible', 'tolerance', 'flexibility', 'culture'],
        essay: ['scroll', 'editions', 'shattered', 'plate', 'intersections', 'skip']
    };

    function tokenize(str) {
        return String(str || '')
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
    }

    function scoreLayer1(query) {
        const rawTokens = tokenize(query);
        if (!rawTokens.length) return [];
        const expanded = new Set(rawTokens);
        rawTokens.forEach(tok => {
            if (INTENT_SYNONYMS[tok]) {
                INTENT_SYNONYMS[tok].forEach(s => expanded.add(s));
            }
        });

        const phrase = query.toLowerCase().trim();
        const scored = conciergeCorpus.map(item => {
            let score = 0;
            const titleLow = item.title.toLowerCase();
            if (phrase.length >= 4 && item.searchText.includes(phrase)) score += 14;
            if (phrase.length >= 4 && titleLow.includes(phrase)) score += 10;

            rawTokens.forEach(tok => {
                if (titleLow.includes(tok)) score += 6.5;
                if (item.slug.includes(tok)) score += 5.5;
                if (item.searchText.includes(tok)) score += 3.2;
            });

            expanded.forEach(syn => {
                if (rawTokens.includes(syn)) return;
                if (titleLow.includes(syn)) score += 2.6;
                else if (item.searchText.includes(syn)) score += 1.4;
            });

            if (item.kind === 'workbench' && score > 0) score += 0.6;
            return { item, score };
        });

        scored.sort((a, b) => b.score - a.score);
        return scored.filter(s => s.score > 0);
    }

    function renderConciergeOutput(query, ranked, { mode = 'instant', isRefining = false } = {}) {
        if (!conciergeResults) return;
        if (!ranked.length) {
            conciergeResults.innerHTML = `
                <div class="concierge-res-head">
                    <span class="street-label">NO DIRECT MATCH YET</span>
                </div>
                <p class="concierge-empty">Try describing what you want to solve (like <em>DNS email safety</em>, <em>book and album pairings</em>, or <em>sports parlay odds</em>), or pick one of the themes below.</p>
            `;
            conciergeResults.hidden = false;
            return;
        }

        const best = ranked[0].item;
        const seen = new Set([best.slug]);
        const nearby = [];
        for (let i = 1; i < ranked.length && nearby.length < 3; i++) {
            const cand = ranked[i].item;
            if (seen.has(cand.slug)) continue;
            seen.add(cand.slug);
            nearby.push(cand);
        }

        const modeLabel = isRefining
            ? 'Instant match (refining...)'
            : (mode === 'neural' ? 'Smart Semantic Match' : 'Instant Match');

        conciergeResults.innerHTML = `
            <div class="concierge-res-head">
                <span class="street-label">CLOSEST MATCH FOR &ldquo;${escapeHtml(query.slice(0, 64))}${query.length > 64 ? '…' : ''}&rdquo;</span>
                <span class="concierge-mode-badge${mode === 'neural' ? ' is-neural' : ''}">${escapeHtml(modeLabel)}</span>
            </div>
            <a href="${escapeHtml(best.url)}" class="concierge-best-card" style="--theme-accent:${escapeHtml(best.themeAccent)};">
                <div class="concierge-best-copy">
                    <div class="concierge-meta-row">
                        <span class="theme-badge" style="--theme-accent:${escapeHtml(best.themeAccent)};">${escapeHtml(best.themeName)}</span>
                        <span class="concierge-parent-tag">${escapeHtml(best.parentLabel)}</span>
                    </div>
                    <h3>${escapeHtml(best.title)}</h3>
                    <p class="concierge-why">${escapeHtml(best.why)}</p>
                </div>
                <span class="concierge-cta-pill">Open &rarr;</span>
            </a>
            ${nearby.length ? `
                <div class="concierge-nearby-label">ALSO WORTH A LOOK</div>
                <div class="concierge-nearby-grid">
                    ${nearby.map(n => `
                        <a href="${escapeHtml(n.url)}" class="concierge-alt-card">
                            <span class="theme-badge" style="--theme-accent:${escapeHtml(n.themeAccent)}; align-self:flex-start;">${escapeHtml(n.themeName)}</span>
                            <strong>${escapeHtml(n.title)}</strong>
                            <span>${escapeHtml(n.why)}</span>
                        </a>
                    `).join('')}
                </div>
            ` : ''}
        `;
        conciergeResults.hidden = false;
    }

    let conciergeReqId = 0;
    let neuralDebounceTimer = null;
    let neuralAvailable = true;

    async function runConcierge(query, { triggerNeural = false } = {}) {
        const q = String(query || '').trim();
        if (conciergeClearBtn) conciergeClearBtn.hidden = !q;

        if (!q) {
            if (conciergeResults) {
                conciergeResults.hidden = true;
                conciergeResults.innerHTML = '';
            }
            return;
        }

        const reqId = ++conciergeReqId;
        const l1 = scoreLayer1(q);
        const wordCount = q.split(/\s+/).filter(Boolean).length;
        const shouldCallNeural = neuralAvailable && (triggerNeural || wordCount >= 3);

        renderConciergeOutput(q, l1, { mode: 'instant', isRefining: shouldCallNeural });

        if (!shouldCallNeural) return;

        const poolMap = new Map();
        l1.slice(0, 22).forEach(e => poolMap.set(e.item.id, e));
        conciergeCorpus.filter(c => c.kind === 'workbench' || c.kind === 'standalone').forEach(c => {
            if (!poolMap.has(c.id) && poolMap.size < 36) {
                poolMap.set(c.id, { item: c, score: 0.25 });
            }
        });
        const pool = Array.from(poolMap.values());

        try {
            const res = await fetch('/api/lab-concierge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({
                    query: q,
                    candidates: pool.map(e => ({ id: e.item.id, text: e.item.passage }))
                })
            });
            if (!res.ok) {
                if (res.status === 404 || res.status === 405 || res.status === 501) neuralAvailable = false;
                if (reqId === conciergeReqId) renderConciergeOutput(q, l1, { mode: 'instant', isRefining: false });
                return;
            }
            const data = await res.json();
            if (reqId !== conciergeReqId) return;

            if (data && data.mode === 'neural-rerank' && Array.isArray(data.scores) && data.scores.length) {
                const aiScoreMap = new Map(data.scores.map(s => [s.id, Number(s.score) || 0]));
                const maxL1 = Math.max(1, pool[0]?.score || 1);
                const blended = pool.map(e => {
                    const ai = aiScoreMap.get(e.item.id) ?? 0;
                    const normL1 = e.score / maxL1;
                    return { item: e.item, score: (ai * 0.72) + (normL1 * 0.28) };
                }).sort((a, b) => b.score - a.score);
                renderConciergeOutput(q, blended, { mode: 'neural', isRefining: false });
            } else {
                renderConciergeOutput(q, l1, { mode: 'instant', isRefining: false });
            }
        } catch {
            if (reqId === conciergeReqId) renderConciergeOutput(q, l1, { mode: 'instant', isRefining: false });
        }
    }

    // Starter prompt chips & rotating placeholder
    if (conciergeQuickChips && Array.isArray(cityGuide.quickChips)) {
        conciergeQuickChips.innerHTML = cityGuide.quickChips.map(ch => `
            <button type="button" class="prompt-chip" data-chip-query="${escapeHtml(ch.query)}">${escapeHtml(ch.label)}</button>
        `).join('');
        conciergeQuickChips.querySelectorAll('[data-chip-query]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!conciergeInput) return;
                conciergeInput.value = btn.dataset.chipQuery;
                conciergeInput.focus();
                runConcierge(conciergeInput.value, { triggerNeural: true });
            });
        });
    }

    if (conciergeInput && Array.isArray(cityGuide.conciergePrompts) && cityGuide.conciergePrompts.length) {
        let pIdx = 0;
        window.setInterval(() => {
            if (document.activeElement === conciergeInput || conciergeInput.value.trim()) return;
            pIdx = (pIdx + 1) % cityGuide.conciergePrompts.length;
            conciergeInput.placeholder = `Try: "${cityGuide.conciergePrompts[pIdx]}"`;
        }, 5200);
    }

    conciergeInput?.addEventListener('input', () => {
        const val = conciergeInput.value;
        window.clearTimeout(neuralDebounceTimer);
        if (!val.trim()) {
            runConcierge('', { triggerNeural: false });
            return;
        }
        const l1 = scoreLayer1(val);
        if (conciergeClearBtn) conciergeClearBtn.hidden = false;
        renderConciergeOutput(val, l1, { mode: 'instant', isRefining: false });
        if (val.trim().split(/\s+/).length >= 3) {
            neuralDebounceTimer = window.setTimeout(() => runConcierge(val, { triggerNeural: true }), 550);
        }
    });

    conciergeForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        window.clearTimeout(neuralDebounceTimer);
        runConcierge(conciergeInput?.value || '', { triggerNeural: true });
    });

    conciergeClearBtn?.addEventListener('click', () => {
        if (conciergeInput) {
            conciergeInput.value = '';
            conciergeInput.focus();
        }
        runConcierge('', { triggerNeural: false });
    });

    // ------------------------------------------------------------------------
    // 4. Quiet Overlays: Hiring Managers Drawer, Meet Christian Drawer, Mobile Sheet
    // ------------------------------------------------------------------------
    const hiringBackdrop = document.getElementById('hiringDrawerBackdrop');
    const aboutBackdrop = document.getElementById('aboutDrawerBackdrop');
    const wanderBackdrop = document.getElementById('wanderModalBackdrop');
    const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
    const openMobileNavBtn = document.getElementById('openMobileNavBtn');

    function closeAllOverlays() {
        [hiringBackdrop, aboutBackdrop, wanderBackdrop, mobileNavBackdrop].forEach(el => {
            if (el) el.hidden = true;
        });
        document.body.style.overflow = '';
        openMobileNavBtn?.setAttribute('aria-expanded', 'false');
    }

    function openOverlay(el) {
        closeAllOverlays();
        if (!el) return;
        el.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    const skillsListEl = document.getElementById('skillsMatrixList');
    if (skillsListEl && Array.isArray(cityGuide.skillsMatrix)) {
        skillsListEl.innerHTML = cityGuide.skillsMatrix.map(row => `
            <div class="skill-row-card">
                <h3>${escapeHtml(row.domain)}</h3>
                <p>${escapeHtml(row.proof)}</p>
                <span class="skill-stack">${escapeHtml(row.stack)}</span>
                <div class="skill-links">
                    ${(row.links || []).map(lk => `<a href="${escapeHtml(lk.url)}" class="skill-link-pill">${escapeHtml(lk.label)} &rarr;</a>`).join('')}
                </div>
            </div>
        `).join('');
    }

    const drawerPacksEl = document.getElementById('drawerJobPacks');
    if (drawerPacksEl) {
        const packEntries = Object.entries(JOB_PACKS).filter(([, p]) => !p.unlisted);
        drawerPacksEl.innerHTML = packEntries.map(([slug, pack]) => `
            <button type="button" class="pack-jump-btn" data-launch-pack="${escapeHtml(slug)}">
                <strong>${escapeHtml(pack.title.split(', ')[0].trim())}</strong>
                <span>/${escapeHtml(slug)}</span>
            </button>
        `).join('');
        drawerPacksEl.querySelectorAll('[data-launch-pack]').forEach(btn => {
            btn.addEventListener('click', () => {
                closeAllOverlays();
                activateJobPack(btn.dataset.launchPack, { syncUrl: true });
            });
        });
    }

    document.getElementById('openHiringBtn')?.addEventListener('click', () => openOverlay(hiringBackdrop));
    document.getElementById('openAboutBtn')?.addEventListener('click', () => openOverlay(aboutBackdrop));

    openMobileNavBtn?.addEventListener('click', () => {
        const mobNp = document.getElementById('mobileNowPlaying');
        const mainNp = document.getElementById('nowPlayingValue');
        if (mobNp && mainNp) mobNp.textContent = mainNp.textContent;
        openOverlay(mobileNavBackdrop);
        openMobileNavBtn.setAttribute('aria-expanded', 'true');
    });
    document.getElementById('mobNavHiring')?.addEventListener('click', () => {
        closeAllOverlays();
        openOverlay(hiringBackdrop);
    });
    document.getElementById('mobNavAbout')?.addEventListener('click', () => {
        closeAllOverlays();
        openOverlay(aboutBackdrop);
    });

    document.querySelectorAll('[data-close-overlay]').forEach(btn => {
        btn.addEventListener('click', closeAllOverlays);
    });
    [hiringBackdrop, aboutBackdrop, wanderBackdrop, mobileNavBackdrop].forEach(el => {
        el?.addEventListener('click', (e) => {
            if (e.target === el) closeAllOverlays();
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAllOverlays();
    });

    // ------------------------------------------------------------------------
    // 5. Always-Available "Wander 🎲" Postcard Micro-Loop
    // ------------------------------------------------------------------------
    let activeWanderMood = 'any';
    let lastWanderIds = [];

    function getWanderPool(mood) {
        const items = [];
        registry.workbenches.forEach(wb => {
            const th = getItemTheme('workbench', wb.id);
            const moods = ['any'];
            if (th.mood === 'work') moods.push('work');
            else if (th.mood === 'culture') moods.push('culture');
            else moods.push('play');
            items.push({
                id: `wb:${wb.id}`,
                title: wb.title,
                themeName: th.name,
                themeAccent: th.accent,
                kindHint: 'Workbench',
                note: wb.wanderNote || wb.cardHook,
                sub: (wb.highlights || []).length ? `Inside: ${(wb.highlights || []).slice(0, 3).join(', ')}` : '',
                url: `/projects/${wb.id}/`,
                moods
            });
        });

        (registry.standalones || []).forEach(st => {
            const th = getItemTheme('standalone', st.slug);
            const moods = ['any'];
            if (th.mood === 'work') moods.push('work');
            else if (th.mood === 'culture') moods.push('culture');
            else moods.push('play');
            items.push({
                id: `st:${st.slug}`,
                title: st.title,
                themeName: th.name,
                themeAccent: th.accent,
                kindHint: st.kindLabel || 'Interactive Original',
                note: st.wanderNote || st.cardHook || st.desc || '',
                sub: 'Opens directly in your browser',
                url: st.url || `/projects/${st.slug}/`,
                moods
            });
        });

        const gemSlugs = [
            'pairing-engine-v3', 'mender-studio', 'stampbook', 'shoulder-season-finder',
            'dns-launch-preflight', 'pdf-to-story', 'scope-tradeoff-scripts', 'odds-reality-lab',
            'dc-weekend-roulette', 'local-wild', 'upstairs-downstairs-sim', 'concert-fee-auditor',
            'email-preflight-qa', 'follow-the-money-decoder', 'festival-clash-planner'
        ];
        gemSlugs.forEach(slug => {
            const t = toolBySlug.get(slug);
            if (!t) return;
            const moods = ['any'];
            if (t.themeMood === 'work') moods.push('work');
            else if (t.themeMood === 'culture') moods.push('culture');
            else moods.push('play');
            items.push({
                id: t.id,
                title: t.title,
                themeName: t.themeName,
                themeAccent: t.themeAccent,
                kindHint: `Inside ${t.parentTitle}`,
                note: t.desc || t.hint,
                sub: 'Direct jump inside this workbench',
                url: t.url,
                moods
            });
        });

        const filtered = items.filter(it => it.moods.includes(mood));
        return filtered.length ? filtered : items;
    }

    function pickAndRenderWander(mood = activeWanderMood) {
        activeWanderMood = mood;
        document.querySelectorAll('[data-wander-mood]').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.wanderMood === mood ? 'true' : 'false');
        });

        const pool = getWanderPool(mood);
        const fresh = pool.filter(it => !lastWanderIds.includes(it.id));
        const candidates = fresh.length ? fresh : pool;
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];

        lastWanderIds.push(chosen.id);
        if (lastWanderIds.length > Math.min(8, pool.length - 1)) lastWanderIds.shift();

        const badge = document.getElementById('wanderThemeBadge');
        const kindEl = document.getElementById('wanderKindHint');
        const titleEl = document.getElementById('wanderTitle');
        const noteEl = document.getElementById('wanderNote');
        const subEl = document.getElementById('wanderParentHint');
        const goLink = document.getElementById('wanderGoLink');

        if (badge) {
            badge.style.setProperty('--theme-accent', chosen.themeAccent);
            badge.textContent = chosen.themeName;
        }
        if (kindEl) kindEl.textContent = chosen.kindHint;
        if (titleEl) titleEl.textContent = chosen.title;
        if (noteEl) noteEl.textContent = chosen.note;
        if (subEl) subEl.textContent = chosen.sub;
        if (goLink) goLink.href = chosen.url;
    }

    function openWander(mood = 'any') {
        openOverlay(wanderBackdrop);
        pickAndRenderWander(mood);
    }

    document.getElementById('openWanderBtn')?.addEventListener('click', () => openWander('any'));
    document.getElementById('wanderNextBtn')?.addEventListener('click', () => pickAndRenderWander(activeWanderMood));
    document.querySelectorAll('[data-wander-mood]').forEach(btn => {
        btn.addEventListener('click', () => pickAndRenderWander(btn.dataset.wanderMood));
    });

    // ------------------------------------------------------------------------
    // 6. Curated Job / Topic Packs (?pack=<slug> & /music, /politics, /nat-geo, etc.)
    // ------------------------------------------------------------------------
    const jobPackSection = document.getElementById('jobPackSection');
    const jobPackEyebrow = document.getElementById('jobPackEyebrow');
    const jobPackTitle = document.getElementById('jobPackTitle');
    const jobPackSubtitle = document.getElementById('jobPackSubtitle');
    const jobPackCount = document.getElementById('jobPackCount');
    const jobPackGrid = document.getElementById('jobPackGrid');
    const packWorkbenchBtn = document.getElementById('packWorkbenchBtn');
    const copyPackUrlBtn = document.getElementById('copyPackUrlBtn');
    const exitPackBtn = document.getElementById('exitPackBtn');

    let activePackSlug = '';

    function renderPackToolCard(t) {
        return `
            <article class="idx-card">
                <div>
                    <div class="idx-card-top">
                        <span class="theme-badge" style="--theme-accent:${escapeHtml(t.themeAccent)};">${escapeHtml(t.themeName)}</span>
                        <span class="idx-parent">${escapeHtml(t.parentTitle)}</span>
                    </div>
                    <h4>${escapeHtml(t.title)}</h4>
                    <p>${escapeHtml(t.hint || t.desc)}</p>
                </div>
                <div class="idx-actions">
                    <a href="${escapeHtml(t.url)}" class="idx-link">Open &rarr;</a>
                    ${t.kind === 'module' ? `<a href="${escapeHtml(t.standaloneUrl)}" class="idx-link-sub">Standalone</a>` : ''}
                </div>
            </article>
        `;
    }

    function exitJobPack({ syncUrl = true } = {}) {
        activePackSlug = '';
        if (jobPackSection) jobPackSection.hidden = true;
        if (frontPorchSection) frontPorchSection.hidden = false;

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.delete('pack');
            if (url.hash && JOB_PACKS[url.hash.slice(1)]) url.hash = '';
            window.history.replaceState({}, '', url.toString());
        }
    }

    function activateJobPack(packSlug, { syncUrl = false } = {}) {
        const pack = JOB_PACKS[packSlug];
        if (!pack || !jobPackSection || !jobPackGrid) return false;

        activePackSlug = packSlug;
        const matchedTools = (pack.projects || []).map(slug => toolBySlug.get(slug)).filter(Boolean);
        jobPackGrid.innerHTML = matchedTools.map(renderPackToolCard).join('');

        if (jobPackEyebrow) jobPackEyebrow.textContent = pack.eyebrow || 'Curated Pack';
        if (jobPackTitle) jobPackTitle.textContent = pack.title || 'Curated Pack';
        if (jobPackSubtitle) jobPackSubtitle.textContent = pack.subtitle || '';
        if (jobPackCount) jobPackCount.textContent = `${matchedTools.length} Selected`;

        if (packWorkbenchBtn) {
            if (pack.workbenchUrl) {
                packWorkbenchBtn.href = pack.workbenchUrl;
                packWorkbenchBtn.textContent = pack.workbenchLabel || 'Open Combined Workbench →';
                packWorkbenchBtn.hidden = false;
            } else {
                packWorkbenchBtn.hidden = true;
            }
        }

        jobPackSection.hidden = false;
        if (frontPorchSection) frontPorchSection.hidden = true;

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.delete('theme');
            url.searchParams.set('pack', packSlug);
            window.history.replaceState({}, '', url.toString());
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
    }

    exitPackBtn?.addEventListener('click', () => exitJobPack({ syncUrl: true }));
    copyPackUrlBtn?.addEventListener('click', async () => {
        const shareUrl = `https://cgibsonlab.com/${encodeURIComponent(activePackSlug || 'politics')}`;
        const orig = copyPackUrlBtn.textContent;
        try {
            await navigator.clipboard.writeText(shareUrl);
            copyPackUrlBtn.textContent = 'Copied Pack Link ✓';
        } catch {
            copyPackUrlBtn.textContent = shareUrl;
        }
        window.setTimeout(() => { copyPackUrlBtn.textContent = orig; }, 2200);
    });

    // ------------------------------------------------------------------------
    // 7. Corporate Buzzword Easter Egg & Live Spotify Now Playing (/api/now-playing)
    // ------------------------------------------------------------------------
    const buzzBtn = document.getElementById('buzzwordToggleBtn');
    const bioEl = document.getElementById('aboutLabBio');
    const buzzNote = document.getElementById('buzzwordNote');

    if (buzzBtn && bioEl) {
        const HUMAN_BIO = bioEl.dataset.humanBio || bioEl.textContent.trim();
        const BUZZWORD_BIO = 'Leveraging holistic thought leadership around the bend so we can put a pin in legacy silos, circle back on synergistic omnichannel paradigms, and operationalize scalable digital ecosystems that move the needle on North Star KPIs across cloud native edge architecture.';
        let buzzActive = false;

        buzzBtn.addEventListener('click', () => {
            buzzActive = !buzzActive;
            bioEl.textContent = buzzActive ? BUZZWORD_BIO : HUMAN_BIO;
            bioEl.classList.toggle('is-buzzword', buzzActive);
            buzzBtn.setAttribute('aria-pressed', buzzActive ? 'true' : 'false');
            buzzBtn.textContent = buzzActive ? 'Switch Back to Human' : 'Translate to Corporate Buzzwords';
            if (buzzNote) buzzNote.hidden = !buzzActive;
        });
    }

    const npPill = document.getElementById('nowPlayingPill');
    const npDot = document.getElementById('nowPlayingDot');
    const npValue = document.getElementById('nowPlayingValue');
    const aboutNp = document.getElementById('aboutNowPlaying');

    if (npPill && npValue) {
        const FALLBACK_TEXT = "Swangin' On Westheimer Radio";

        function setFallbackState() {
            npPill.classList.remove('is-live');
            if (npDot) npDot.hidden = true;
            npValue.textContent = FALLBACK_TEXT;
            if (aboutNp) aboutNp.textContent = FALLBACK_TEXT;
        }

        function setLiveTrackState(data) {
            const label = data.artist ? `${data.title} · ${data.artist}` : data.title;
            npPill.classList.add('is-live');
            if (npDot) npDot.hidden = false;
            npValue.textContent = '';

            if (data.url && /^https:\/\/open\.spotify\.com\//.test(data.url)) {
                const link = document.createElement('a');
                link.href = data.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.className = 'now-playing-link';
                link.textContent = label;
                npValue.appendChild(link);
            } else {
                npValue.textContent = label;
            }
            if (aboutNp) aboutNp.textContent = label;
        }

        async function refreshNowPlaying() {
            if (document.hidden) return;
            try {
                const res = await fetch('/api/now-playing', { headers: { Accept: 'application/json' } });
                if (!res.ok) { setFallbackState(); return; }
                const data = await res.json();
                if (data && data.isPlaying && data.title) setLiveTrackState(data);
                else setFallbackState();
            } catch {
                setFallbackState();
            }
        }

        refreshNowPlaying();
        window.setInterval(refreshNowPlaying, 45000);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) refreshNowPlaying();
        });
    }

    // ------------------------------------------------------------------------
    // 8. Boot & URL Routing (?theme=, ?pack=, ?q=, legacy ?focus= / ?side=)
    // ------------------------------------------------------------------------
    renderThemeTiles();

    const params = new URLSearchParams(window.location.search);
    const themeParam = (params.get('theme') || '').trim().toLowerCase();
    const packParam = (params.get('pack') || '').trim().toLowerCase();
    const focusParam = (params.get('focus') || '').trim().toLowerCase();
    const sideParam = (params.get('side') || '').trim().toLowerCase();
    const queryParam = (params.get('q') || '').trim();
    const hashParam = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();

    const requestedPack = JOB_PACKS[packParam] ? packParam
        : JOB_PACKS[focusParam] ? focusParam
        : JOB_PACKS[hashParam] ? hashParam : '';

    if (requestedPack) {
        activateJobPack(requestedPack, { syncUrl: false });
    } else if (themeParam && themesById.has(themeParam)) {
        openTheme(themeParam, { syncUrl: false, scroll: false });
    } else if (focusParam && LEGACY_FOCUS_TO_THEME[focusParam]) {
        openTheme(LEGACY_FOCUS_TO_THEME[focusParam], { syncUrl: false, scroll: false });
    } else if (sideParam === 'work') {
        openTheme('work-teams', { syncUrl: false, scroll: false });
    } else if (sideParam === 'life') {
        openTheme('music-culture', { syncUrl: false, scroll: false });
    } else if (hashParam === 'third-place' || hashParam === 'district-third-place') {
        openTheme('third-place', { syncUrl: false, scroll: true });
    } else if (themesById.has(hashParam)) {
        openTheme(hashParam, { syncUrl: false, scroll: true });
    }

    if (queryParam && conciergeInput) {
        conciergeInput.value = queryParam;
        runConcierge(queryParam, { triggerNeural: true });
    }
})();
