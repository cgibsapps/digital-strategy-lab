(function () {
    'use strict';

    const FOCUS_CONFIG = {
        all: {
            label: 'All 87 Tools',
            order: ['clear-stories', 'money-odds', 'discovery-matchers', 'planners-utilities', 'teams-campaigns', 'web-email-checks', 'social-connection'],
            summary: 'Showing the full archive: all 7 tracks (87 working tools).'
        },
        stories: {
            label: 'Clear Stories & Explainers',
            order: ['clear-stories'],
            summary: 'Showing Track 01: Clear Stories & Everyday Explainers (13 tools).'
        },
        calculators: {
            label: 'Honest Money, Odds & Deals',
            order: ['money-odds'],
            summary: 'Showing Track 02: Honest Money, Odds & Deal Calculators (13 tools).'
        },
        discovery: {
            label: 'Smart Matchers & Discovery',
            order: ['discovery-matchers'],
            summary: 'Showing Track 03: Smart Matchers & Discovery Guides (12 tools).'
        },
        planners: {
            label: 'Personal Planners & Utilities',
            order: ['planners-utilities'],
            summary: 'Showing Track 04: Personal Planners & Everyday Utilities (12 tools).'
        },
        teams: {
            label: 'Running Teams & Campaigns',
            order: ['teams-campaigns'],
            summary: 'Showing Track 05: Running Teams, Deadlines & Big Campaigns (13 tools).'
        },
        checks: {
            label: 'Website & Email Checkers',
            order: ['web-email-checks'],
            summary: 'Showing Track 06: Building & Checking Better Websites and Emails (12 tools).'
        },
        social: {
            label: 'Social & Human Experiments',
            order: ['social-connection'],
            summary: 'Showing Track 07: Social Connection & Human-Centered Experiments (12 tools).'
        }
    };

    const tracksContainer = document.getElementById('tracksContainer');
    const featuredSection = document.getElementById('featuredSection');
    const focusBarSection = document.getElementById('focusBarSection');
    const statusEl = document.getElementById('focusStatusText');
    const toggleArchiveBtn = document.getElementById('toggleArchiveBtn');
    const copyUrlBtn = document.getElementById('copyFocusUrlBtn');
    const focusBtns = Array.from(document.querySelectorAll('.focus-btn[data-focus]'));

    const jobPackSection = document.getElementById('jobPackSection');
    const jobPackEyebrow = document.getElementById('jobPackEyebrow');
    const jobPackTitle = document.getElementById('jobPackTitle');
    const jobPackSubtitle = document.getElementById('jobPackSubtitle');
    const jobPackCount = document.getElementById('jobPackCount');
    const jobPackGrid = document.getElementById('jobPackGrid');
    const copyPackUrlBtn = document.getElementById('copyPackUrlBtn');
    const exitPackBtn = document.getElementById('exitPackBtn');

    const JOB_PACKS = window.LAB_JOB_PACKS || {};
    let activePackSlug = '';
    let archiveOpen = false;
    let currentFocus = 'all';

    const cardBySlug = new Map();
    if (tracksContainer) {
        tracksContainer.querySelectorAll('.project-card[data-project-slug]').forEach(card => {
            cardBySlug.set(card.dataset.projectSlug, card);
        });
    }

    function setArchiveOpen(open, { scrollIntoView = false } = {}) {
        archiveOpen = Boolean(open);
        if (tracksContainer) tracksContainer.hidden = !archiveOpen;
        if (toggleArchiveBtn) {
            toggleArchiveBtn.setAttribute('aria-expanded', archiveOpen ? 'true' : 'false');
            toggleArchiveBtn.textContent = archiveOpen
                ? 'Hide Full Archive'
                : 'Browse All 87 Tools (7 Tracks)';
        }
        if (!archiveOpen && statusEl) {
            statusEl.textContent = 'Showing all 19 flagship destinations above (5 standalones + 14 workbenches). Open the individual 87-module archive or pick a track below.';
            focusBtns.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
        }
        if (archiveOpen && scrollIntoView && tracksContainer) {
            tracksContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function exitJobPack({ syncUrl = true } = {}) {
        activePackSlug = '';
        if (jobPackSection) jobPackSection.hidden = true;
        if (featuredSection) featuredSection.hidden = false;
        if (focusBarSection) focusBarSection.hidden = false;
        setArchiveOpen(false);

        if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
            const url = new URL(window.location.href);
            url.searchParams.delete('pack');
            if (url.hash && JOB_PACKS[url.hash.slice(1)]) {
                url.hash = '';
            }
            window.history.replaceState({}, '', url.toString());
        }
    }

    function activateJobPack(packSlug) {
        const pack = JOB_PACKS[packSlug];
        if (!pack || !jobPackSection || !jobPackGrid) return false;

        activePackSlug = packSlug;
        jobPackGrid.innerHTML = '';

        let matched = 0;
        (pack.projects || []).forEach(slug => {
            const original = cardBySlug.get(slug);
            if (original) {
                jobPackGrid.appendChild(original.cloneNode(true));
                matched += 1;
            }
        });

        if (jobPackEyebrow) jobPackEyebrow.textContent = pack.eyebrow || 'Curated Application Pack';
        if (jobPackTitle) jobPackTitle.textContent = pack.title || 'Curated Portfolio Pack';
        if (jobPackSubtitle) jobPackSubtitle.textContent = pack.subtitle || '';
        if (jobPackCount) jobPackCount.textContent = `${matched} Selected Tools`;
        const jobPackWbBtn = document.getElementById('jobPackWorkbenchBtn');
        if (jobPackWbBtn) {
            if (pack.workbenchUrl) {
                jobPackWbBtn.href = pack.workbenchUrl;
                jobPackWbBtn.textContent = pack.workbenchLabel || 'Open Combined Workbench →';
                jobPackWbBtn.hidden = false;
            } else {
                jobPackWbBtn.hidden = true;
            }
        }

        jobPackSection.hidden = false;
        if (featuredSection) featuredSection.hidden = true;
        if (focusBarSection) focusBarSection.hidden = true;
        if (tracksContainer) tracksContainer.hidden = true;
        return true;
    }

    if (exitPackBtn) {
        exitPackBtn.addEventListener('click', () => exitJobPack({ syncUrl: true }));
    }

    if (copyPackUrlBtn) {
        copyPackUrlBtn.addEventListener('click', async () => {
            const shareUrl = `https://cgibsonlab.com/${encodeURIComponent(activePackSlug || 'politics')}`;
            const orig = copyPackUrlBtn.textContent;
            try {
                await navigator.clipboard.writeText(shareUrl);
                copyPackUrlBtn.textContent = 'Copied Direct Pack Link ✓';
            } catch {
                copyPackUrlBtn.textContent = shareUrl;
            }
            setTimeout(() => { copyPackUrlBtn.textContent = orig; }, 2200);
        });
    }

    if (tracksContainer && focusBtns.length) {
        const sectionByKey = new Map();
        tracksContainer.querySelectorAll('.track-section[data-track-key]').forEach(sec => {
            sectionByKey.set(sec.dataset.trackKey, sec);
        });

        function applyFocus(rawFocus, { syncUrl = false, openArchive = true, scroll = false } = {}) {
            const focusKey = FOCUS_CONFIG[rawFocus] ? rawFocus : 'all';
            currentFocus = focusKey;
            const cfg = FOCUS_CONFIG[focusKey];
            const visibleSet = new Set(cfg.order);

            cfg.order.forEach(key => {
                const sec = sectionByKey.get(key);
                if (sec) {
                    sec.classList.remove('is-hidden');
                    tracksContainer.appendChild(sec);
                }
            });

            sectionByKey.forEach((sec, key) => {
                if (!visibleSet.has(key)) {
                    sec.classList.add('is-hidden');
                    tracksContainer.appendChild(sec);
                }
            });

            if (openArchive) {
                setArchiveOpen(true, { scrollIntoView: scroll });
                focusBtns.forEach(btn => {
                    btn.setAttribute('aria-pressed', btn.dataset.focus === focusKey ? 'true' : 'false');
                });
                if (statusEl) {
                    statusEl.textContent = cfg.summary;
                }
            } else {
                setArchiveOpen(false);
            }

            if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
                const url = new URL(window.location.href);
                url.searchParams.delete('pack');
                if (focusKey === 'all' && !archiveOpen) {
                    url.searchParams.delete('focus');
                } else {
                    url.searchParams.set('focus', focusKey);
                }
                window.history.replaceState({}, '', url.toString());
            }
        }

        if (toggleArchiveBtn) {
            toggleArchiveBtn.addEventListener('click', () => {
                if (archiveOpen) {
                    setArchiveOpen(false);
                    if (window.history && typeof window.history.replaceState === 'function') {
                        const url = new URL(window.location.href);
                        url.searchParams.delete('focus');
                        window.history.replaceState({}, '', url.toString());
                    }
                } else {
                    applyFocus('all', { syncUrl: false, openArchive: true, scroll: true });
                }
            });
        }

        focusBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                exitJobPack({ syncUrl: false });
                applyFocus(btn.dataset.focus, { syncUrl: true, openArchive: true, scroll: true });
            });
        });

        if (copyUrlBtn) {
            copyUrlBtn.addEventListener('click', async () => {
                const shareUrl = (!archiveOpen || currentFocus === 'all')
                    ? 'https://cgibsonlab.com/'
                    : `https://cgibsonlab.com/?focus=${encodeURIComponent(currentFocus)}`;
                const orig = copyUrlBtn.textContent;
                try {
                    await navigator.clipboard.writeText(shareUrl);
                    copyUrlBtn.textContent = 'Copied Share Link ✓';
                } catch {
                    copyUrlBtn.textContent = shareUrl;
                }
                setTimeout(() => { copyUrlBtn.textContent = orig; }, 2200);
            });
        }

        const params = new URLSearchParams(window.location.search);
        const packParam = (params.get('pack') || '').trim().toLowerCase();
        const focusParam = (params.get('focus') || '').trim().toLowerCase();
        const hashParam = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();

        const requestedPack = JOB_PACKS[packParam] ? packParam : JOB_PACKS[focusParam] ? focusParam : JOB_PACKS[hashParam] ? hashParam : '';

        if (requestedPack) {
            activateJobPack(requestedPack);
        } else if (focusParam && FOCUS_CONFIG[focusParam]) {
            applyFocus(focusParam, { syncUrl: false, openArchive: true, scroll: false });
        } else {
            applyFocus('all', { syncUrl: false, openArchive: false, scroll: false });
        }
    }

    // Corporate Buzzword Easter Egg
    const buzzBtn = document.getElementById('buzzwordToggleBtn');
    const bioEl = document.getElementById('aboutLabBio');
    const buzzNote = document.getElementById('buzzwordNote');

    if (buzzBtn && bioEl) {
        const HUMAN_BIO = bioEl.dataset.humanBio || bioEl.textContent.trim();
        const BUZZWORD_BIO = 'Leveraging 15+ years of cross-functional thought leadership to ideate synergistic, scalable digital ecosystems that move the needle on North Star KPIs while socializing best-in-class omnichannel transformation paradigms across zero-cost cloud-native edge architecture.';

        let buzzActive = false;

        buzzBtn.addEventListener('click', () => {
            buzzActive = !buzzActive;
            bioEl.textContent = buzzActive ? BUZZWORD_BIO : HUMAN_BIO;
            bioEl.classList.toggle('is-buzzword', buzzActive);
            buzzBtn.setAttribute('aria-pressed', buzzActive ? 'true' : 'false');
            buzzBtn.textContent = buzzActive ? 'Switch Back to Human' : 'Translate to Corporate Buzzwords';
            if (buzzNote) {
                buzzNote.hidden = !buzzActive;
            }
        });
    }

    // Live Spotify "Currently Spinning" Pill (/api/now-playing)
    const npPill = document.getElementById('nowPlayingPill');
    const npDot = document.getElementById('nowPlayingDot');
    const npValue = document.getElementById('nowPlayingValue');

    if (npPill && npValue) {
        const FALLBACK_TEXT = "Swangin' On Westheimer Radio";

        function setFallbackState() {
            npPill.classList.remove('is-live');
            if (npDot) npDot.hidden = true;
            npValue.textContent = FALLBACK_TEXT;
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
                link.title = 'Open currently playing track on Spotify';
                npValue.appendChild(link);
            } else {
                npValue.textContent = label;
            }
        }

        async function refreshNowPlaying() {
            if (document.hidden) return;
            try {
                const res = await fetch('/api/now-playing', {
                    headers: { Accept: 'application/json' }
                });
                if (!res.ok) {
                    setFallbackState();
                    return;
                }
                const data = await res.json();
                if (data && data.isPlaying && data.title) {
                    setLiveTrackState(data);
                } else {
                    setFallbackState();
                }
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

    // Flagship Workbenches Filter Pills & Live 86-Module Quick-Jump Search
    const suiteFilterBtns = Array.from(document.querySelectorAll('.suite-filter-btn[data-suite-filter]'));
    const suiteCards = Array.from(document.querySelectorAll('#suitesGrid .suite-card'));

    if (suiteFilterBtns.length && suiteCards.length) {
        const suiteGroups = Array.from(document.querySelectorAll('#suitesGrid .suites-group'));

        function applySuiteFilter(filterVal) {
            suiteFilterBtns.forEach(btn => {
                btn.setAttribute('aria-pressed', btn.dataset.suiteFilter === filterVal ? 'true' : 'false');
            });
            suiteCards.forEach(card => {
                if (filterVal === 'all') {
                    card.hidden = false;
                } else if (filterVal === 'workbench' || filterVal === 'standalone') {
                    card.hidden = card.dataset.suiteKind !== filterVal;
                } else if (filterVal === 'track:planners-utilities') {
                    card.hidden = !(card.dataset.track === 'planners-utilities' || card.dataset.suiteId === 'dc-field-weekend-guide');
                } else if (filterVal.startsWith('track:')) {
                    const targetTrack = filterVal.slice(6);
                    card.hidden = card.dataset.track !== targetTrack;
                } else {
                    card.hidden = false;
                }
            });

            // Auto-hide empty section headers and update visible count pills cleanly
            suiteGroups.forEach(group => {
                const visibleCards = Array.from(group.querySelectorAll('.suite-card')).filter(c => !c.hidden);
                group.hidden = visibleCards.length === 0;
                const pill = group.querySelector('.suites-group-count');
                if (pill) {
                    const noun = group.dataset.groupKind === 'standalone'
                        ? (visibleCards.length === 1 ? 'Standalone' : 'Standalones')
                        : (visibleCards.length === 1 ? 'Workbench' : 'Workbenches');
                    pill.textContent = `${visibleCards.length} ${noun}`;
                }
            });
        }

        suiteFilterBtns.forEach(btn => {
            btn.addEventListener('click', () => applySuiteFilter(btn.dataset.suiteFilter));
        });
    }

    const jumpInput = document.getElementById('moduleQuickJumpInput');
    const jumpResults = document.getElementById('moduleQuickJumpResults');
    const wbRegistry = window.LAB_WORKBENCH_REGISTRY;

    if (jumpInput && jumpResults && wbRegistry) {
        const searchIndex = [];
        (wbRegistry.workbenches || []).forEach(wb => {
            (wb.modules || []).forEach(m => {
                searchIndex.push({
                    title: m.fullTitle || m.tab,
                    subtitle: m.hint || m.desc || '',
                    suiteLabel: wb.shortTitle || wb.title,
                    url: `/projects/${wb.id}/?module=${encodeURIComponent(m.slug)}`,
                    haystack: `${m.fullTitle || ''} ${m.tab || ''} ${m.slug || ''} ${m.hint || ''} ${m.desc || ''} ${wb.title || ''}`.toLowerCase()
                });
            });
        });
        (wbRegistry.standalones || []).forEach(st => {
            const descText = st.desc || st.tagline || '';
            const kwText = Array.isArray(st.keywords) ? st.keywords.join(' ') : '';
            searchIndex.push({
                title: st.title,
                subtitle: descText,
                suiteLabel: 'Standalone',
                url: st.url,
                haystack: `${st.title || ''} ${st.slug || ''} ${descText} ${st.badge || ''} ${kwText}`.toLowerCase()
            });
        });

        function renderJumpResults(q) {
            const term = q.trim().toLowerCase();
            if (!term) {
                jumpResults.hidden = true;
                jumpResults.innerHTML = '';
                return;
            }
            const tokens = term.split(/\s+/).filter(Boolean);
            const matches = searchIndex
                .filter(item => tokens.every(tk => item.haystack.includes(tk)))
                .slice(0, 12);

            jumpResults.innerHTML = '';
            if (!matches.length) {
                const empty = document.createElement('div');
                empty.className = 'module-jump-item';
                empty.innerHTML = '<div><strong>No matching module</strong><span>Try DNS, FOIA, Travel, Email, Music, Praise, or Odds.</span></div>';
                jumpResults.appendChild(empty);
            } else {
                matches.forEach(m => {
                    const a = document.createElement('a');
                    a.className = 'module-jump-item';
                    a.href = m.url;

                    const left = document.createElement('div');
                    const strong = document.createElement('strong');
                    strong.textContent = m.title;
                    const span = document.createElement('span');
                    span.textContent = m.subtitle;
                    left.appendChild(strong);
                    left.appendChild(span);

                    const tag = document.createElement('span');
                    tag.className = 'module-jump-suite-tag';
                    tag.textContent = m.suiteLabel;

                    a.appendChild(left);
                    a.appendChild(tag);
                    jumpResults.appendChild(a);
                });
            }
            jumpResults.hidden = false;
        }

        jumpInput.addEventListener('input', () => renderJumpResults(jumpInput.value));
        jumpInput.addEventListener('focus', () => {
            if (jumpInput.value.trim()) renderJumpResults(jumpInput.value);
        });
        document.addEventListener('click', (ev) => {
            if (!jumpInput.contains(ev.target) && !jumpResults.contains(ev.target)) {
                jumpResults.hidden = true;
            }
        });
    }

})();
