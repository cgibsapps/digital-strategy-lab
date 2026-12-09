(function () {
    'use strict';

    const FOCUS_CONFIG = {
        all: {
            label: 'All 35 Tools',
            order: ['editorial', 'b2b-strategy', 'client-ops', 'advancement', 'wp-engineering', 'civic-rd'],
            summary: 'Showing all 6 tracks (35 live prototypes).'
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
            summary: 'Filtered for Higher Ed, Nonprofit & Civic roles: 3 tracks (16 prototypes) covering donor UX, CMS training, public data, and editorial governance.'
        },
        engineering: {
            label: 'Web Engineering & Open-Data R&D',
            order: ['wp-engineering', 'civic-rd'],
            summary: 'Filtered for Web Engineering & R&D roles: 2 tracks (10 prototypes) covering WordPress ops, DNS safety, HTML5 Canvas, and Cloudflare Edge APIs.'
        }
    };

    const tracksContainer = document.getElementById('tracksContainer');
    const statusEl = document.getElementById('focusStatusText');
    const copyUrlBtn = document.getElementById('copyFocusUrlBtn');
    const focusBtns = Array.from(document.querySelectorAll('.focus-btn[data-focus]'));

    if (!tracksContainer || !focusBtns.length) return;

    const sectionByKey = new Map();
    tracksContainer.querySelectorAll('.track-section[data-track-key]').forEach(sec => {
        sectionByKey.set(sec.dataset.trackKey, sec);
    });

    function applyFocus(rawFocus, { syncUrl = false } = {}) {
        const focusKey = FOCUS_CONFIG[rawFocus] ? rawFocus : 'all';
        const cfg = FOCUS_CONFIG[focusKey];
        const visibleSet = new Set(cfg.order);

        // Reorder visible tracks in priority order, then keep hidden tracks cleanly after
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
})();
