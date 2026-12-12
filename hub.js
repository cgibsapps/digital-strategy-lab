(function () {
    'use strict';

    const FOCUS_CONFIG = {
        all: {
            label: 'All 69 Tools',
            order: ['clear-stories', 'money-odds', 'discovery-matchers', 'planners-utilities', 'teams-campaigns', 'web-email-checks'],
            summary: 'Showing all 6 tracks (69 live prototypes).'
        },
        stories: {
            label: 'Clear Stories & Explainers',
            order: ['clear-stories'],
            summary: 'Showing Track 01 — Clear Stories & Everyday Explainers (13 prototypes).'
        },
        calculators: {
            label: 'Honest Money, Odds & Deals',
            order: ['money-odds'],
            summary: 'Showing Track 02 — Honest Money, Odds & Deal Calculators (13 prototypes).'
        },
        discovery: {
            label: 'Smart Matchers & Discovery',
            order: ['discovery-matchers'],
            summary: 'Showing Track 03 — Smart Matchers & Discovery Guides (9 prototypes).'
        },
        planners: {
            label: 'Personal Planners & Utilities',
            order: ['planners-utilities'],
            summary: 'Showing Track 04 — Personal Planners & Everyday Utilities (9 prototypes).'
        },
        teams: {
            label: 'Running Teams & Campaigns',
            order: ['teams-campaigns'],
            summary: 'Showing Track 05 — Running Teams, Deadlines & Big Campaigns (13 prototypes).'
        },
        checks: {
            label: 'Website & Email Checkers',
            order: ['web-email-checks'],
            summary: 'Showing Track 06 — Building & Checking Better Websites and Emails (12 prototypes).'
        }
    };

    const tracksContainer = document.getElementById('tracksContainer');
    const featuredSection = document.getElementById('featuredSection');
    const focusBarSection = document.getElementById('focusBarSection');
    const statusEl = document.getElementById('focusStatusText');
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

    const cardBySlug = new Map();
    if (tracksContainer) {
        tracksContainer.querySelectorAll('.project-card[data-project-slug]').forEach(card => {
            cardBySlug.set(card.dataset.projectSlug, card);
        });
    }

    function exitJobPack({ syncUrl = true } = {}) {
        activePackSlug = '';
        if (jobPackSection) jobPackSection.hidden = true;
        if (featuredSection) featuredSection.hidden = false;
        if (focusBarSection) focusBarSection.hidden = false;
        if (tracksContainer) tracksContainer.hidden = false;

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
        if (jobPackCount) jobPackCount.textContent = `${matched} Curated Tools`;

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

        function applyFocus(rawFocus, { syncUrl = false } = {}) {
            const focusKey = FOCUS_CONFIG[rawFocus] ? rawFocus : 'all';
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

            focusBtns.forEach(btn => {
                btn.setAttribute('aria-pressed', btn.dataset.focus === focusKey ? 'true' : 'false');
            });

            if (statusEl) {
                statusEl.textContent = cfg.summary;
            }

            if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
                const url = new URL(window.location.href);
                url.searchParams.delete('pack');
                if (focusKey === 'all') {
                    url.searchParams.delete('focus');
                } else {
                    url.searchParams.set('focus', focusKey);
                }
                window.history.replaceState({}, '', url.toString());
            }
        }

        focusBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                exitJobPack({ syncUrl: false });
                applyFocus(btn.dataset.focus, { syncUrl: true });
            });
        });

        if (copyUrlBtn) {
            copyUrlBtn.addEventListener('click', async () => {
                const activeBtn = focusBtns.find(b => b.getAttribute('aria-pressed') === 'true');
                const focusKey = activeBtn ? activeBtn.dataset.focus : 'all';
                const shareUrl = focusKey === 'all'
                    ? 'https://cgibsonlab.com/'
                    : `https://cgibsonlab.com/?focus=${encodeURIComponent(focusKey)}`;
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
        } else {
            applyFocus(focusParam || 'all', { syncUrl: false });
        }
    }

    const buzzBtn = document.getElementById('buzzwordToggleBtn');
    const bioEl = document.getElementById('aboutLabBio');
    const buzzNote = document.getElementById('buzzwordNote');

    if (buzzBtn && bioEl) {
        const HUMAN_BIO = bioEl.dataset.humanBio || bioEl.textContent.trim();
        const BUZZWORD_BIO = 'Leveraging 15+ years of cross-functional thought leadership to ideate synergistic, scalable digital ecosystems that move the needle on North Star KPIs while socializing best-in-class omnichannel transformation paradigms—deployed frictionlessly on zero-cost cloud-native edge architecture with zero bandwidth overhead.';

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
})();
