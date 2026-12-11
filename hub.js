(function () {
    'use strict';

    const FOCUS_CONFIG = {
        all: {
            label: 'All 58 Tools',
            order: ['editorial', 'email-ops', 'b2b-strategy', 'client-ops', 'travel-lab', 'wp-engineering', 'advancement', 'civic-culture', 'sports-lab'],
            summary: 'Showing all 9 tracks (58 live prototypes).'
        },
        email: {
            label: 'Email & Lifecycle Ops',
            order: ['email-ops', 'editorial', 'travel-lab'],
            summary: 'Filtered for Email & Lifecycle Marketing roles: Email Ops, Editorial QA, and Destination UX (20 prototypes).'
        },
        editorial: {
            label: 'Editorial, SEO & Governance',
            order: ['editorial', 'email-ops', 'advancement'],
            summary: 'Filtered for Editorial, SEO & Governance roles: 3 tracks (18 prototypes) covering AI search, plain language, email QA, and campus publishing.'
        },
        agency: {
            label: 'B2B & Agency Strategy',
            order: ['b2b-strategy', 'client-ops', 'email-ops', 'editorial', 'wp-engineering'],
            summary: 'Filtered for B2B & Agency roles: 5 tracks (32 prototypes) ordered by revenue strategy, client ops, email ops, editorial QA, and WordPress engineering.'
        },
        travel: {
            label: 'Travel & Destination UX',
            order: ['travel-lab', 'civic-culture'],
            summary: 'Filtered for Travel & Destination UX: 2 tracks (14 prototypes) covering live climate/FX tools, route calculators, local discovery, and conservation storytelling.'
        },
        mission: {
            label: 'Civic, Higher Ed & Conservation',
            order: ['advancement', 'civic-culture', 'editorial'],
            summary: 'Filtered for Mission-Driven & Civic roles: 3 tracks (19 prototypes) covering fundraising UX, citizen science, accessible storytelling, and governance.'
        },
        engineering: {
            label: 'Web Engineering & Open Data',
            order: ['wp-engineering', 'travel-lab', 'civic-culture', 'sports-lab', 'email-ops'],
            summary: 'Filtered for Web Engineering & Open-Data R&D: 5 tracks (31 prototypes) covering WordPress ops, Cloudflare Edge APIs, Open-Meteo/Frankfurter/ESPN feeds, and HTML QA.'
        },
        sports: {
            label: 'Sports Analytics & Fan UX',
            order: ['sports-lab'],
            summary: 'Showing Track 09 — Sports Analytics, Probability Literacy & Fan UX (6 live prototypes).'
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

    // Index all project cards by data-project-slug for instant pack assembly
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
            const shareUrl = `https://cgibsonlab.com/${encodeURIComponent(activePackSlug || 'nat-geo')}`;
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

        // Support ?pack=nat-geo, ?focus=nat-geo, or #nat-geo (plus /nat-geo via _redirects)
        const requestedPack = JOB_PACKS[packParam] ? packParam : JOB_PACKS[focusParam] ? focusParam : JOB_PACKS[hashParam] ? hashParam : '';

        if (requestedPack) {
            activateJobPack(requestedPack);
        } else {
            applyFocus(focusParam || 'all', { syncUrl: false });
        }
    }

    // "Translate to Corporate Buzzwords" Homepage Easter Egg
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
})();
