(function () {
    'use strict';

    const FOCUS_CONFIG = {
        all: {
            label: 'All 53 Tools',
            order: ['editorial', 'b2b-strategy', 'client-ops', 'advancement', 'wp-engineering', 'civic-rd', 'after-hours', 'sports-lab', 'travel-lab'],
            summary: 'Showing all 9 tracks (53 live prototypes).'
        },
        agency: {
            label: 'B2B & Agency Strategy',
            order: ['b2b-strategy', 'client-ops', 'editorial', 'wp-engineering'],
            summary: 'Filtered for B2B & Agency roles: 4 tracks (25 prototypes) ordered by revenue strategy, client retention, editorial QA, and WordPress ops.'
        },
        editorial: {
            label: 'Editorial, SEO & Governance',
            order: ['editorial', 'advancement'],
            summary: 'Filtered for Editorial, SEO & Governance roles: 2 tracks (12 prototypes) covering AI search, audience voice, content audits, and campus publishing.'
        },
        mission: {
            label: 'Higher Ed, Fundraising & Civic',
            order: ['advancement', 'editorial', 'civic-rd'],
            summary: 'Filtered for Higher Ed, Nonprofit & Civic roles: 3 tracks (15 prototypes) covering donor UX, CMS training, public data, and editorial governance.'
        },
        engineering: {
            label: 'Web Engineering & Open-Data R&D',
            order: ['wp-engineering', 'travel-lab', 'sports-lab', 'after-hours', 'civic-rd'],
            summary: 'Filtered for Web Engineering & R&D roles: 5 tracks (28 prototypes) covering WordPress ops, live Open-Meteo/Frankfurter/ESPN APIs, .ics export, and Chart.js apps.'
        },
        fun: {
            label: 'After Hours & Side Quests',
            order: ['after-hours', 'sports-lab', 'travel-lab'],
            summary: 'Showing After Hours, Sports & Travel Labs (19 personality-driven & consumer-utility tools).'
        },
        sports: {
            label: 'Sports Analytics & Fan Culture',
            order: ['sports-lab'],
            summary: 'Showing Track 08 — Sports Analytics, Culture & Fan UX (6 live sports prototypes).'
        },
        travel: {
            label: 'Travel Utility & Destination UX',
            order: ['travel-lab'],
            summary: 'Showing Track 09 — Travel Utility & Destination UX (7 live travel prototypes).'
        }
    };

    const tracksContainer = document.getElementById('tracksContainer');
    const statusEl = document.getElementById('focusStatusText');
    const copyUrlBtn = document.getElementById('copyFocusUrlBtn');
    const focusBtns = Array.from(document.querySelectorAll('.focus-btn[data-focus]'));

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
        const initialFocus = params.get('focus') || 'all';
        applyFocus(initialFocus, { syncUrl: false });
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
})();
