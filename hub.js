/**
 * Digital Strategy Lab (cgibsonlab.com) — City Guide & Two Doors Controller
 *
 * Powers:
 *  1. Two-Door & 6-District walkable homepage (Downtown Workplaces vs. Cultural Quarter Life)
 *  2. 2-Layer Concierge Search (Instant Client-Side Intent/Synonym Engine + Edge Cloudflare Neural Reranker)
 *  3. Quiet "For Hiring Managers" Skills Matrix Drawer + Curated Job Pack Launcher
 *  4. "Meet Christian" Drawer + Corporate Buzzwords Toggle + Live Spotify Now Playing
 *  5. Always-Available "Wander 🎲" Postcard Micro-Loop (non-repeating mood shuffle)
 *  6. Registry-Driven Full 101-Tool Street Index + Backwards-Compatible ?pack= / ?focus= / ?side= Routing
 */
(function () {
    'use strict';

    const registry = window.LAB_WORKBENCH_REGISTRY;
    const JOB_PACKS = window.LAB_JOB_PACKS || {};
    if (!registry || !Array.isArray(registry.workbenches)) return;

    const cityGuide = registry.cityGuide || {};
    const workbenchesById = new Map(registry.workbenches.map(w => [w.id, w]));
    const standalonesBySlug = new Map((registry.standalones || []).map(s => [s.slug, s]));
    const districtsById = new Map((cityGuide.districts || []).map(d => [d.id, d]));

    const TRACK_COLORS = {
        'clear-stories': '#c2410c',
        'money-odds': '#1f5c43',
        'discovery-matchers': '#0f6b75',
        'planners-utilities': '#b45309',
        'teams-campaigns': '#374999',
        'web-email-checks': '#6d3b7d',
        'social-connection': '#263b5e'
    };

    const FOCUS_TO_FILTER = {
        all: 'all',
        stories: 'clear-stories',
        calculators: 'money-odds',
        discovery: 'discovery-matchers',
        planners: 'planners-utilities',
        teams: 'teams-campaigns',
        checks: 'web-email-checks',
        social: 'social-connection'
    };

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // ------------------------------------------------------------------------
    // 1. Build Unified Searchable Catalog (15 Workbenches + 6 Standalones + 101 Unique Tools)
    // ------------------------------------------------------------------------
    const uniqueTools = [];
    const toolBySlug = new Map();

    // Register modules from workbenches first (deduping shared audio/music modules cleanly)
    registry.workbenches.forEach(wb => {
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
                audience: mod.audience || wb.audience || 'work',
                district: mod.district || wb.district || '',
                track: wb.track || '',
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

    // Register standalones (preserving standalone link for pure standalones like rollcall-live, mind-game)
    (registry.standalones || []).forEach(st => {
        if (toolBySlug.has(st.slug)) {
            // Shared standalone (e.g. the-pairing-table): enrich existing entry with standalone metadata
            const existing = toolBySlug.get(st.slug);
            existing.standaloneFlagshipUrl = st.url;
            existing.vibes = Array.from(new Set([...(existing.vibes || []), ...(st.vibes || []), ...(st.keywords || [])]));
            return;
        }
        const entry = {
            id: `st:${st.slug}`,
            slug: st.slug,
            kind: 'standalone',
            title: st.title,
            shortTitle: st.title,
            hint: st.cardHook || st.desc || '',
            desc: st.desc || st.cardHook || '',
            audience: st.audience || 'life',
            district: st.district || '',
            track: st.track || '',
            parentId: '',
            parentTitle: st.kindLabel || 'Standalone Original',
            url: st.url,
            standaloneUrl: st.url,
            problems: st.problems || [],
            vibes: [...(st.vibes || []), ...(st.keywords || [])],
            skills: st.skills || [],
            wanderNote: st.wanderNote || st.cardHook || ''
        };
        toolBySlug.set(st.slug, entry);
        uniqueTools.push(entry);
    });

    // Searchable Corpus includes both the 100 granular tools AND the 15 flagship workbenches
    const conciergeCorpus = [];
    registry.workbenches.forEach(wb => {
        const dist = districtsById.get(wb.district);
        const modNames = (wb.modules || []).map(m => `${m.tab} ${m.hint}`).join('. ');
        conciergeCorpus.push({
            id: `wb:${wb.id}`,
            kind: 'workbench',
            slug: wb.id,
            title: wb.title,
            audience: wb.audience || 'work',
            districtName: dist ? `District ${dist.num} • ${dist.name}` : '',
            parentLabel: `${wb.modules.length}-Part Workbench`,
            url: `/projects/${wb.id}/`,
            why: wb.cardHook || wb.shortTagline || wb.tagline || '',
            passage: `${wb.title}. ${wb.audience === 'work' ? 'Workplace & team tool.' : 'Consumer life & culture tool.'} ${wb.cardHook || ''} Problems solved: ${(wb.problems || []).join('; ')}. Skills: ${(wb.skills || []).join(', ')}. Vibes: ${(wb.vibes || []).join(', ')}. Parts: ${modNames}`.slice(0, 380),
            searchText: `${wb.title} ${wb.shortTitle} ${wb.cardHook} ${wb.tagline} ${(wb.problems || []).join(' ')} ${(wb.vibes || []).join(' ')} ${(wb.skills || []).join(' ')} ${modNames}`.toLowerCase()
        });
    });

    uniqueTools.forEach(t => {
        const dist = districtsById.get(t.district);
        conciergeCorpus.push({
            id: t.id,
            kind: t.kind,
            slug: t.slug,
            title: t.title,
            audience: t.audience,
            districtName: dist ? `District ${dist.num} • ${dist.name}` : '',
            parentLabel: t.kind === 'module' ? `Inside ${t.parentTitle}` : t.parentTitle,
            url: t.url,
            why: t.hint || t.desc,
            passage: `${t.title} (${t.parentTitle}). ${t.audience === 'work' ? 'For workplaces.' : 'For life & culture.'} ${t.desc} ${(t.vibes || []).join(', ')}`.slice(0, 380),
            searchText: `${t.title} ${t.shortTitle} ${t.slug.replace(/-/g, ' ')} ${t.hint} ${t.desc} ${t.parentTitle} ${(t.vibes || []).join(' ')} ${(t.skills || []).join(' ')}`.toLowerCase()
        });
    });

    // ------------------------------------------------------------------------
    // 2. Two-Door & 6-District Renderer
    // ------------------------------------------------------------------------
    const districtsRoot = document.getElementById('cityDistrictsRoot');
    const frontPorchSection = document.getElementById('frontPorchSection');
    const cityDistrictsSection = document.getElementById('cityDistrictsSection');
    const fullIndexSection = document.getElementById('fullIndexSection');
    const doorPills = Array.from(document.querySelectorAll('[data-door-select]'));
    const doorCards = Array.from(document.querySelectorAll('[data-door-card]'));

    let activeDoor = 'all'; // 'all' | 'work' | 'life'

    function renderLandmarkCard(ref, districtAccent) {
        if (ref.kind === 'workbench') {
            const wb = workbenchesById.get(ref.id);
            if (!wb) return '';
            const accent = TRACK_COLORS[wb.track] || districtAccent || '#c2410c';
            const kindText = wb.audience === 'work' ? 'Workplace Workbench' : 'Life & Culture Workbench';
            const highlights = (wb.highlights || []).slice(0, 4).join(' · ');
            return `
                <article class="landmark-card" style="--card-accent:${accent};">
                    <div>
                        <div class="landmark-top">
                            <span class="landmark-kind">${escapeHtml(kindText)}</span>
                            <span class="landmark-parts">${wb.modules.length} Parts</span>
                        </div>
                        <h4>${escapeHtml(wb.title)}</h4>
                        <p class="landmark-hook">${escapeHtml(wb.cardHook || wb.shortTagline || wb.tagline)}</p>
                        ${highlights ? `<div class="landmark-highlights"><strong>Inside:</strong> ${escapeHtml(highlights)}</div>` : ''}
                    </div>
                    <div class="landmark-actions">
                        <a href="/projects/${escapeHtml(wb.id)}/" class="btn primary">Enter Workbench &rarr;</a>
                    </div>
                </article>
            `;
        }

        const st = standalonesBySlug.get(ref.id);
        if (!st) return '';
        const accent = TRACK_COLORS[st.track] || districtAccent || '#0f6b75';
        const highlights = (st.highlights || []).slice(0, 3).join(' · ');
        const isMind = Boolean(st.isMindGame);
        return `
            <article class="landmark-card${isMind ? ' is-mind-game' : ''}" style="--card-accent:${accent};">
                <div>
                    <div class="landmark-top">
                        <span class="landmark-kind">${escapeHtml(st.kindLabel || 'Standalone Original')}</span>
                        <span class="landmark-parts">Original</span>
                    </div>
                    <h4>${escapeHtml(st.title)}</h4>
                    <p class="landmark-hook">${escapeHtml(st.cardHook || st.desc)}</p>
                    ${highlights ? `<div class="landmark-highlights"><strong>Features:</strong> ${escapeHtml(highlights)}</div>` : ''}
                </div>
                <div class="landmark-actions">
                    <a href="${escapeHtml(st.url)}" class="btn primary">${escapeHtml(st.cta || 'Launch →')}</a>
                    ${st.extraCta && !st.extraCta.url.endsWith('.md') ? `<a href="${escapeHtml(st.extraCta.url)}" class="btn secondary">${escapeHtml(st.extraCta.label)}</a>` : ''}
                </div>
            </article>
        `;
    }

    function renderDistricts(doorMode) {
        if (!districtsRoot) return;
        const districts = cityGuide.districts || [];
        const visible = doorMode === 'all' ? districts : districts.filter(d => d.audience === doorMode);

        let html = '';
        let lastAudience = '';

        visible.forEach(dist => {
            if (dist.audience !== lastAudience) {
                lastAudience = dist.audience;
                const isWork = dist.audience === 'work';
                html += `
                    <div class="city-half-divider">
                        <span class="half-pill ${isWork ? 'is-work' : 'is-life'}">
                            ${isWork ? 'Door 01 • Downtown — For Workplaces & Teams' : 'Door 02 • The Cultural Quarter — For Life, Vibes & Curiosity'}
                        </span>
                        <span class="half-rule" aria-hidden="true"></span>
                    </div>
                `;
            }

            html += `
                <div class="district-block" id="district-${escapeHtml(dist.id)}" style="--district-accent:${escapeHtml(dist.accent || '#c2410c')};">
                    <div class="district-head">
                        <div class="district-title-row">
                            <span class="district-num">DISTRICT ${escapeHtml(dist.num)}</span>
                            <h3>${escapeHtml(dist.name)}</h3>
                        </div>
                        <p class="district-street-note">${escapeHtml(dist.streetNote)}</p>
                    </div>
                    <div class="district-grid">
                        ${(dist.items || []).map(ref => renderLandmarkCard(ref, dist.accent)).join('')}
                    </div>
                </div>
            `;
        });

        districtsRoot.innerHTML = html;
    }

    function setDoor(mode, { syncUrl = true, scroll = false } = {}) {
        activeDoor = (mode === 'work' || mode === 'life') ? mode : 'all';

        doorPills.forEach(p => {
            p.setAttribute('aria-pressed', p.dataset.doorSelect === activeDoor ? 'true' : 'false');
        });
        doorCards.forEach(c => {
            const isSelected = c.dataset.doorCard === activeDoor;
            c.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            c.classList.toggle('is-dimmed', activeDoor !== 'all' && !isSelected);
        });

        renderDistricts(activeDoor);

        if (scroll && cityDistrictsSection) {
            cityDistrictsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.delete('pack');
            if (activeDoor === 'all') url.searchParams.delete('side');
            else url.searchParams.set('side', activeDoor);
            window.history.replaceState({}, '', url.toString());
        }
    }

    doorPills.forEach(btn => {
        btn.addEventListener('click', () => setDoor(btn.dataset.doorSelect, { syncUrl: true }));
    });
    doorCards.forEach(card => {
        card.addEventListener('click', () => {
            const picked = card.dataset.doorCard;
            setDoor(activeDoor === picked ? 'all' : picked, { syncUrl: true, scroll: activeDoor !== picked });
        });
    });

    // ------------------------------------------------------------------------
    // 3. 2-Layer Concierge Search (Instant Intent/Synonym Scorer + Edge Neural Rerank)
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

    // Everyday plain-English concept -> lab vocabulary bridge
    const INTENT_SYNONYMS = {
        boss: ['qbr', 'executive', 'cfo', 'scope', 'friday', 'launch'],
        ceo: ['friday', 'launch', 'qbr', 'executive'],
        client: ['agency', 'scope', 'handoff', 'recap', 'health', 'support', 'account'],
        creep: ['scope', 'tradeoff', 'scripts'],
        pushback: ['scope', 'tradeoff', 'scripts', 'triage'],
        no: ['scope', 'tradeoff', 'suppress', 'triage'],
        burnout: ['suppress', 'grassroots', 'touch', 'grass', 'pod', 'triage', 'stimulus'],
        tired: ['touch', 'grass', 'jet', 'lag', 'tuesday'],
        stressed: ['stimulus', 'upstairs', 'conflict', 'touch', 'grass'],
        argue: ['upstairs', 'conflict', 'stimulus', 'praise'],
        yell: ['upstairs', 'conflict', 'stimulus'],
        kids: ['parenting', 'gardener', 'praise', 'upstairs', 'monday', 'rollcall'],
        parent: ['parenting', 'gardener', 'praise', 'upstairs', 'home', 'monday'],
        family: ['human', 'monday', 'seminar', 'home', 'rollcall', 'parenting'],
        habits: ['home', 'cue', 'tuesday', 'learning', 'diet', 'human'],
        doomscroll: ['learning', 'diet', 'touch', 'grass'],
        date: ['common', 'thread', 'dating', 'dc'],
        dating: ['common', 'thread', 'speed', 'social'],
        friends: ['rollcall', 'common', 'thread', 'beach', 'trip'],
        trip: ['travel', 'rollcall', 'shoulder', 'dupe', 'stampbook', 'deal', 'layover', 'jet'],
        vacation: ['travel', 'rollcall', 'shoulder', 'dupe', 'stampbook', 'deal'],
        beach: ['rollcall', 'travel', 'shoulder', 'dupe'],
        flight: ['door', 'fly', 'layover', 'jet', 'deal', 'travel'],
        airport: ['layover', 'door', 'fly', 'jet'],
        hotel: ['deal', 'auditor', 'travel', 'dupe'],
        money: ['fx', 'currency', 'deal', 'ltv', 'cac', 'streaming', 'tour', 'follow'],
        currency: ['fx', 'money', 'atm', 'travel'],
        weather: ['shoulder', 'season', 'climate', 'refs'],
        bucket: ['stampbook', 'atlas', 'parks', 'countries', 'wonders'],
        parks: ['stampbook', 'native', 'local', 'wild', 'touch'],
        playlist: ['mender', 'dsp', 'indie', 'listening', 'music'],
        song: ['mender', 'pairing', 'thirty', 'sample', 'streaming', 'indie'],
        music: ['audio', 'music', 'mender', 'indie', 'streaming', 'festival', 'concert', 'pairing'],
        band: ['indie', 'signal', 'tour', 'listening', 'festival'],
        concert: ['concert', 'fee', 'festival', 'tour'],
        tickets: ['concert', 'fee', 'festival', 'odds', 'parlay'],
        book: ['pairing', 'table', 'engine', 'learning', 'editorial'],
        novel: ['pairing', 'table', 'engine'],
        movie: ['pairing', 'table', 'engine', 'film'],
        film: ['pairing', 'table', 'engine', 'cinema'],
        painting: ['pairing', 'table', 'engine', 'art', 'museum'],
        art: ['pairing', 'table', 'engine', 'museum', 'culture'],
        vibe: ['pairing', 'mender', 'dc', 'roulette', 'common', 'thread'],
        moody: ['pairing', 'mender', 'mind'],
        bored: ['dc', 'roulette', 'touch', 'grass', 'mind', 'game', 'pairing'],
        weekend: ['dc', 'roulette', 'touch', 'grass', 'local', 'wild', 'festival'],
        nature: ['local', 'wild', 'native', 'touch', 'grass', 'stampbook'],
        birds: ['local', 'wild', 'native'],
        plants: ['native', 'field', 'guide'],
        website: ['dns', 'cms', 'redirect', 'wordpress', 'handoff', 'launch', 'freshness'],
        domain: ['dns', 'redirect', 'launch'],
        email: ['email', 'preflight', 'html', 'utm', 'lifecycle', 'suppress', 'dns', 'mx', 'spf', 'dmarc'],
        newsletter: ['email', 'preflight', 'lifecycle', 'suppress', 'grassroots'],
        pdf: ['pdf', 'story', 'briefing'],
        jargon: ['jargon', 'translator', 'big', 'tent', 'plain'],
        seo: ['aeo', 'serp', 'keyword', 'decay', 'redirect', 'editorial'],
        ai: ['aeo', 'geo', 'pairing', 'engine'],
        politics: ['civic', 'foia', 'follow', 'money', 'rapid', 'grassroots', 'pac'],
        nonprofit: ['advancement', 'giving', 'donor', 'civic', 'grassroots', 'intake'],
        university: ['advancement', 'giving', 'intake', 'freshness', 'event'],
        donor: ['giving', 'advancement', 'freshness', 'grassroots', 'suppress'],
        hiring: ['agency', 'editorial', 'email', 'web', 'growth', 'civic', 'audio'],
        recruiter: ['agency', 'editorial', 'email', 'web', 'growth'],
        bet: ['odds', 'parlay', 'sports', 'vig'],
        betting: ['odds', 'parlay', 'sports', 'vig'],
        sports: ['odds', 'playoff', 'tank', 'athlete', 'refs', 'global', 'cowboys'],
        nfl: ['cowboys', 'sports', 'odds', 'playoff', 'refs'],
        weird: ['mind', 'game', 'labyrinth', 'local', 'wild'],
        creative: ['mind', 'game', 'pairing', 'mender', 'common', 'thread'],
        game: ['mind', 'game', 'survive', 'launch', 'friday', 'cowboys'],
        funny: ['survive', 'launch', 'friday', 'cowboys', 'jargon']
    };

    function tokenize(text) {
        return String(text || '')
            .toLowerCase()
            .replace(/[^a-z0-9\s:-]/g, ' ')
            .split(/\s+/)
            .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
    }

    function scoreLayer1(query) {
        const cleanQ = query.trim().toLowerCase();
        const rawTokens = tokenize(cleanQ);
        const expanded = new Map();

        rawTokens.forEach(tk => {
            expanded.set(tk, Math.max(expanded.get(tk) || 0, 3.0));
            const syns = INTENT_SYNONYMS[tk] || [];
            syns.forEach(s => {
                expanded.set(s, Math.max(expanded.get(s) || 0, 1.35));
            });
        });

        // Detect audience tilt from query wording
        const workSignal = /\b(client|agency|boss|ceo|cfo|team|work|workplace|company|hiring|recruiter|seo|aeo|dns|cms|wordpress|crm|utm|qbr|b2b|roi|donor|foia|nonprofit|campus|stakeholder|scope|sop|vendor)\b/i.test(cleanQ);
        const lifeSignal = /\b(weekend|vacation|trip|beach|flight|music|playlist|song|band|concert|festival|book|novel|movie|film|art|painting|date|dating|kids|parent|family|sports|nfl|bet|parlay|bored|vibe|mood|nature|wildlife|dc)\b/i.test(cleanQ);

        const scored = conciergeCorpus.map(item => {
            let score = 0;
            const titleLow = item.title.toLowerCase();
            if (cleanQ.length >= 3 && titleLow.includes(cleanQ)) score += 14;
            if (cleanQ.length >= 4 && item.searchText.includes(cleanQ)) score += 8;

            expanded.forEach((weight, term) => {
                if (titleLow.includes(term)) score += weight * 2.4;
                else if (item.slug.includes(term)) score += weight * 2.1;
                else if (item.searchText.includes(term)) score += weight;
            });

            if (workSignal && !lifeSignal && item.audience === 'work') score += 1.2;
            if (lifeSignal && !workSignal && item.audience === 'life') score += 1.2;

            // Slight preference for specific module over parent workbench when tokens match closely
            if (item.kind === 'module' && score > 0) score += 0.45;

            return { item, score };
        });

        scored.sort((a, b) => b.score - a.score);
        return scored;
    }

    function pickDistinctTop(scoredList, count = 4) {
        const picked = [];
        const seenUrls = new Set();
        const seenSlugs = new Set();
        for (const entry of scoredList) {
            if (entry.score <= 0 && picked.length > 0) break;
            if (seenUrls.has(entry.item.url) || seenSlugs.has(entry.item.slug)) continue;
            seenUrls.add(entry.item.url);
            seenSlugs.add(entry.item.slug);
            picked.push(entry);
            if (picked.length >= count) break;
        }
        return picked;
    }

    function renderConciergeOutput(query, rankedEntries, { mode = 'instant', isRefining = false } = {}) {
        if (!conciergeResults) return;
        const top = pickDistinctTop(rankedEntries, 4);
        if (!top.length || top[0].score <= 0) {
            conciergeResults.innerHTML = `
                <div class="concierge-res-head">
                    <span class="street-label">NO DIRECT STREET MATCH YET</span>
                    <button type="button" class="prompt-chip" id="conciergeWanderFallback">&#127922; Surprise me instead</button>
                </div>
                <p class="concierge-why">Try a phrase like &ldquo;push back on client scope creep&rdquo;, &ldquo;check DNS before launch&rdquo;, &ldquo;pair a movie and album&rdquo;, or &ldquo;split a beach house with friends.&rdquo;</p>
            `;
            conciergeResults.hidden = false;
            document.getElementById('conciergeWanderFallback')?.addEventListener('click', () => openWander('any'));
            return;
        }

        const best = top[0].item;
        const nearby = top.slice(1, 4).map(e => e.item);
        const modeLabel = mode === 'neural'
            ? 'Edge AI Semantic Match'
            : isRefining
                ? 'Instant Match • Refining with Edge AI…'
                : 'Instant Intent Match';

        conciergeResults.innerHTML = `
            <div class="concierge-res-head">
                <span class="street-label">CLOSEST MATCH FOR &ldquo;${escapeHtml(query.slice(0, 64))}${query.length > 64 ? '…' : ''}&rdquo;</span>
                <span class="concierge-mode-badge${mode === 'neural' ? ' is-neural' : ''}">${escapeHtml(modeLabel)}</span>
            </div>
            <a href="${escapeHtml(best.url)}" class="concierge-best-card is-${escapeHtml(best.audience)}">
                <div class="concierge-best-copy">
                    <div class="concierge-meta-row">
                        <span class="audience-badge is-${escapeHtml(best.audience)}">${best.audience === 'work' ? 'For Workplaces' : 'For Life & Culture'}</span>
                        <span class="concierge-parent-tag">${escapeHtml(best.parentLabel)}${best.districtName ? ` • ${escapeHtml(best.districtName)}` : ''}</span>
                    </div>
                    <h3>${escapeHtml(best.title)}</h3>
                    <p class="concierge-why">${escapeHtml(best.why)}</p>
                </div>
                <span class="concierge-cta-pill">Open &rarr;</span>
            </a>
            ${nearby.length ? `
                <div class="concierge-nearby-label">ALSO IN THIS NEIGHBORHOOD</div>
                <div class="concierge-nearby-grid">
                    ${nearby.map(n => `
                        <a href="${escapeHtml(n.url)}" class="concierge-alt-card">
                            <span class="audience-badge is-${escapeHtml(n.audience)}" style="align-self:flex-start;">${n.audience === 'work' ? 'Workplace' : 'Life & Culture'}</span>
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

        // Build diverse candidate pool (top 22 lexical + all 15 flagship workbenches, deduped up to 36)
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

    // Populate starter chips & gentle rotating placeholder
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
    // 4. Quiet "For Hiring Managers" Skills Matrix Drawer + Job Packs
    // ------------------------------------------------------------------------
    const hiringBackdrop = document.getElementById('hiringDrawerBackdrop');
    const aboutBackdrop = document.getElementById('aboutDrawerBackdrop');
    const wanderBackdrop = document.getElementById('wanderModalBackdrop');

    function closeAllOverlays() {
        const mobNav = document.getElementById('mobileNavBackdrop');
        [hiringBackdrop, aboutBackdrop, wanderBackdrop, mobNav].forEach(el => {
            if (el) el.hidden = true;
        });
        document.body.style.overflow = '';
        document.getElementById('openMobileNavBtn')?.setAttribute('aria-expanded', 'false');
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
        const packEntries = Object.entries(JOB_PACKS);
        drawerPacksEl.innerHTML = packEntries.map(([slug, pack]) => `
            <button type="button" class="pack-jump-btn" data-launch-pack="${escapeHtml(slug)}">
                <strong>${escapeHtml(pack.title.split('—')[0].trim())}</strong>
                <span>/${escapeHtml(slug)} &bull; ${(pack.projects || []).length} tools</span>
            </button>
        `).join('');
        drawerPacksEl.querySelectorAll('[data-launch-pack]').forEach(btn => {
            btn.addEventListener('click', () => {
                closeAllOverlays();
                activateJobPack(btn.dataset.launchPack, { syncUrl: true });
            });
        });
    }

    const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
    const openMobileNavBtn = document.getElementById('openMobileNavBtn');

    document.getElementById('openHiringBtn')?.addEventListener('click', () => openOverlay(hiringBackdrop));
    document.getElementById('stripHiringBtn')?.addEventListener('click', () => openOverlay(hiringBackdrop));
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
    document.getElementById('mobNavIndex')?.addEventListener('click', () => {
        closeAllOverlays();
        document.getElementById('jumpIndexBtn')?.click();
    });
    mobileNavBackdrop?.addEventListener('click', (e) => {
        if (e.target === mobileNavBackdrop) closeAllOverlays();
    });

    document.querySelectorAll('[data-close-overlay]').forEach(btn => {
        btn.addEventListener('click', closeAllOverlays);
    });
    [hiringBackdrop, aboutBackdrop, wanderBackdrop].forEach(el => {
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
            const dist = districtsById.get(wb.district);
            items.push({
                id: `wb:${wb.id}`,
                title: wb.title,
                audience: wb.audience,
                district: dist ? `District ${dist.num} • ${dist.name}` : '',
                note: wb.wanderNote || wb.cardHook,
                sub: `${wb.modules.length}-Part Workbench • Includes: ${(wb.highlights || []).slice(0, 3).join(', ')}`,
                url: `/projects/${wb.id}/`,
                moods: wb.audience === 'work'
                    ? ['any', 'work']
                    : ['any', 'vibe', ...(wb.id === 'common-thread-studio' || wb.id === 'human-os-workbench' ? ['imagination'] : [])]
            });
        });
        (registry.standalones || []).forEach(st => {
            const dist = districtsById.get(st.district);
            const moods = ['any'];
            if (st.audience === 'work') moods.push('work', 'imagination');
            else moods.push('vibe', 'imagination');
            items.push({
                id: `st:${st.slug}`,
                title: st.title,
                audience: st.audience,
                district: dist ? `District ${dist.num} • ${dist.name}` : '',
                note: st.wanderNote || st.cardHook,
                sub: `${st.kindLabel || 'Standalone Original'} • Ready in 1 click`,
                url: st.url,
                moods
            });
        });
        // Add standout deep-link gems so wandering feels genuinely rich
        const gemSlugs = [
            'pairing-engine-v3', 'mender-studio', 'stampbook', 'shoulder-season-finder',
            'dns-launch-preflight', 'pdf-to-story', 'scope-tradeoff-scripts', 'odds-reality-lab',
            'dc-weekend-roulette', 'local-wild', 'upstairs-downstairs-sim', 'concert-fee-auditor',
            'email-preflight-qa', 'follow-the-money-decoder', 'festival-clash-planner'
        ];
        gemSlugs.forEach(slug => {
            const t = toolBySlug.get(slug);
            if (!t) return;
            const dist = districtsById.get(t.district);
            const moods = ['any', t.audience === 'work' ? 'work' : 'vibe'];
            if (['pairing-engine-v3', 'mender-studio', 'dc-weekend-roulette', 'local-wild', 'upstairs-downstairs-sim'].includes(slug)) {
                moods.push('imagination');
            }
            items.push({
                id: t.id,
                title: t.title,
                audience: t.audience,
                district: dist ? `District ${dist.num} • ${dist.name}` : '',
                note: t.desc || t.hint,
                sub: `Direct jump inside ${t.parentTitle}`,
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

        const badge = document.getElementById('wanderAudienceBadge');
        const distEl = document.getElementById('wanderDistrictName');
        const titleEl = document.getElementById('wanderTitle');
        const noteEl = document.getElementById('wanderNote');
        const subEl = document.getElementById('wanderParentHint');
        const goLink = document.getElementById('wanderGoLink');

        if (badge) {
            badge.className = `audience-badge is-${chosen.audience}`;
            badge.textContent = chosen.audience === 'work' ? 'Downtown • Workplace' : 'Cultural Quarter • Life';
        }
        if (distEl) distEl.textContent = chosen.district;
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
    document.getElementById('stripWanderBtn')?.addEventListener('click', () => openWander('any'));
    document.getElementById('wanderNextBtn')?.addEventListener('click', () => pickAndRenderWander(activeWanderMood));
    document.querySelectorAll('[data-wander-mood]').forEach(btn => {
        btn.addEventListener('click', () => pickAndRenderWander(btn.dataset.wanderMood));
    });

    // ------------------------------------------------------------------------
    // 6. Full 101-Tool Street Index (Registry-Driven) & Curated Job Packs
    // ------------------------------------------------------------------------
    const indexBody = document.getElementById('indexBody');
    const indexGrid = document.getElementById('indexGrid');
    const toggleIndexBtn = document.getElementById('toggleIndexBtn');
    const indexStatusText = document.getElementById('indexStatusText');
    const indexQuickFilter = document.getElementById('indexQuickFilter');
    const copyViewLinkBtn = document.getElementById('copyViewLinkBtn');
    const idxPills = Array.from(document.querySelectorAll('[data-idx-filter]'));

    let indexOpen = false;
    let currentIdxFilter = 'all';

    function renderToolIndexCard(t) {
        return `
            <article class="idx-card">
                <div>
                    <div class="idx-card-top">
                        <span class="audience-badge is-${escapeHtml(t.audience)}">${t.audience === 'work' ? 'Workplace' : 'Life & Culture'}</span>
                        <span class="idx-suite-lbl">${escapeHtml(t.parentTitle)}</span>
                    </div>
                    <h3>${escapeHtml(t.title)}</h3>
                    <p>${escapeHtml(t.hint || t.desc)}</p>
                </div>
                <div class="idx-card-actions">
                    <a href="${escapeHtml(t.url)}" class="idx-link-main">${t.kind === 'module' ? 'Open in Workbench →' : 'Launch Tool →'}</a>
                    ${t.kind === 'module' ? `<a href="${escapeHtml(t.standaloneUrl)}" class="idx-link-sub">Standalone &#8599;</a>` : ''}
                </div>
            </article>
        `;
    }

    function renderIndexGrid() {
        if (!indexGrid) return;
        const term = (indexQuickFilter?.value || '').trim().toLowerCase();
        const filtered = uniqueTools.filter(t => {
            if (currentIdxFilter === 'work' && t.audience !== 'work') return false;
            if (currentIdxFilter === 'life' && t.audience !== 'life') return false;
            if (currentIdxFilter !== 'all' && currentIdxFilter !== 'work' && currentIdxFilter !== 'life' && t.track !== currentIdxFilter) {
                return false;
            }
            if (term) {
                const hay = `${t.title} ${t.slug} ${t.hint} ${t.desc} ${t.parentTitle}`.toLowerCase();
                return term.split(/\s+/).every(tk => hay.includes(tk));
            }
            return true;
        });

        indexGrid.innerHTML = filtered.length
            ? filtered.map(renderToolIndexCard).join('')
            : '<p class="index-note">No tools match that filter. Try clearing the search box or switching back to All 101.</p>';

        if (indexStatusText) {
            indexStatusText.textContent = `Showing ${filtered.length} of ${uniqueTools.length} tools in the complete street index.`;
        }
    }

    function setIndexOpen(open, { scroll = false } = {}) {
        indexOpen = Boolean(open);
        if (indexBody) indexBody.hidden = !indexOpen;
        if (toggleIndexBtn) {
            toggleIndexBtn.setAttribute('aria-expanded', indexOpen ? 'true' : 'false');
            toggleIndexBtn.textContent = indexOpen ? 'Collapse Street Index' : `Open All ${uniqueTools.length} Tools`;
        }
        if (indexOpen) {
            renderIndexGrid();
            if (scroll && fullIndexSection) {
                fullIndexSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }

    function setIndexFilter(filterKey, { open = true } = {}) {
        currentIdxFilter = filterKey || 'all';
        idxPills.forEach(p => {
            p.setAttribute('aria-pressed', p.dataset.idxFilter === currentIdxFilter ? 'true' : 'false');
        });
        if (open) setIndexOpen(true);
        else if (indexOpen) renderIndexGrid();
    }

    toggleIndexBtn?.addEventListener('click', () => setIndexOpen(!indexOpen));
    document.getElementById('jumpIndexBtn')?.addEventListener('click', () => {
        exitJobPack({ syncUrl: false });
        setIndexOpen(true, { scroll: true });
    });
    idxPills.forEach(btn => {
        btn.addEventListener('click', () => setIndexFilter(btn.dataset.idxFilter, { open: true }));
    });
    indexQuickFilter?.addEventListener('input', renderIndexGrid);

    copyViewLinkBtn?.addEventListener('click', async () => {
        const url = new URL(window.location.href);
        const orig = copyViewLinkBtn.textContent;
        try {
            await navigator.clipboard.writeText(url.toString());
            copyViewLinkBtn.textContent = 'Copied Share Link ✓';
        } catch {
            copyViewLinkBtn.textContent = 'Copy Failed';
        }
        window.setTimeout(() => { copyViewLinkBtn.textContent = orig; }, 2000);
    });

    // Curated Job Packs (/?pack=nat-geo, /politics, /crew, /music, /human-os, /common-thread, /rollcall)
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

    function exitJobPack({ syncUrl = true } = {}) {
        activePackSlug = '';
        if (jobPackSection) jobPackSection.hidden = true;
        if (frontPorchSection) frontPorchSection.hidden = false;
        if (cityDistrictsSection) cityDistrictsSection.hidden = false;
        if (fullIndexSection) fullIndexSection.hidden = false;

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
        jobPackGrid.innerHTML = matchedTools.map(renderToolIndexCard).join('');

        if (jobPackEyebrow) jobPackEyebrow.textContent = pack.eyebrow || 'Curated Application Pack';
        if (jobPackTitle) jobPackTitle.textContent = pack.title || 'Curated Portfolio Pack';
        if (jobPackSubtitle) jobPackSubtitle.textContent = pack.subtitle || '';
        if (jobPackCount) jobPackCount.textContent = `${matchedTools.length} Selected Tools`;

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
        if (cityDistrictsSection) cityDistrictsSection.hidden = true;
        if (fullIndexSection) fullIndexSection.hidden = true;

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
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
            const label = data.artist ? `${data.title} — ${data.artist}` : data.title;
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
    // 8. Boot Routing (?pack=, ?focus=, ?side=, ?q=)
    // ------------------------------------------------------------------------
    const params = new URLSearchParams(window.location.search);
    const packParam = (params.get('pack') || '').trim().toLowerCase();
    const focusParam = (params.get('focus') || '').trim().toLowerCase();
    const sideParam = (params.get('side') || '').trim().toLowerCase();
    const queryParam = (params.get('q') || '').trim();
    const hashParam = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();

    const requestedPack = JOB_PACKS[packParam] ? packParam
        : JOB_PACKS[focusParam] ? focusParam
        : JOB_PACKS[hashParam] ? hashParam : '';

    setDoor(sideParam === 'work' || sideParam === 'life' ? sideParam : 'all', { syncUrl: false });

    if (requestedPack) {
        activateJobPack(requestedPack, { syncUrl: false });
    } else if (focusParam && FOCUS_TO_FILTER[focusParam]) {
        setIndexFilter(FOCUS_TO_FILTER[focusParam], { open: true });
    }

    if (queryParam && conciergeInput) {
        conciergeInput.value = queryParam;
        runConcierge(queryParam, { triggerNeural: true });
    }
})();
