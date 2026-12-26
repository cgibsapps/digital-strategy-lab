/**
 * ScrollCore — Shared Lightweight Scroll-Driven Essay Engine for cgibsonlab.com
 * Zero external dependencies. Supports NYT Visual Investigation, Neal.fun Scale,
 * and The Pudding Sticky Stage grammars with 60fps rAF scrubbing + reduced motion.
 */
(function (global) {
    'use strict';

    const SERIES_CATALOG = [
        {
            num: '01',
            slug: 'shattered-glass',
            title: 'Shattered Glass Will Glitter',
            subtitle: 'How Jenny’s goodbye letter in Someone Great uses voiceover rhythm, diegetic flashbacks, and light to turn heartbreak into gratitude.',
            grammar: 'NYT Visual Investigation',
            accent: '#F0B65B',
            url: '/projects/shattered-glass/',
            readTime: '3 min scroll'
        },
        {
            num: '02',
            slug: 'two-intersections',
            title: 'Two Intersections',
            subtitle: 'Can you walk to the nearest restaurant or grocery store? Adams Morgan, DC vs. FM 1385 & Winn Ridge Blvd.',
            grammar: 'Neal.fun Physical Scale',
            accent: '#B84A39',
            url: '/projects/two-intersections/',
            readTime: '4 min scroll'
        },
        {
            num: '03',
            slug: 'what-they-want-to-hear',
            title: 'What They Want to Hear',
            subtitle: 'Using AI can be completely fine when you are genuinely represented in what you create.',
            grammar: 'The Pudding Sticky Stage',
            accent: '#C93B2B',
            url: '/projects/what-they-want-to-hear/',
            readTime: '3 min scroll'
        },
        {
            num: '04',
            slug: 'before-the-skip',
            title: 'Before the Skip',
            subtitle: 'Press play on Mike Posner's 'Perfect' and scroll as streaming's 0:30 cliff reshapes song intros.',
            grammar: 'Pudding Stage + Audio',
            accent: '#D4882A',
            url: '/projects/before-the-skip/',
            readTime: '4 min scroll'
        },
        {
            num: '05',
            slug: 'anatomy-of-a-28-plate',
            title: 'Anatomy of a $28 Plate',
            subtitle: 'Scroll 2,800 proportional pixels down a $28 pasta dish and uncover the Cocktail Subsidy Trap.',
            grammar: 'Neal.fun Vertical Descent',
            accent: '#2A7B56',
            url: '/projects/anatomy-of-a-28-plate/',
            readTime: '3 min scroll'
        }
    ];

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function lerp(a, b, t) {
        return a + (b - a) * clamp(t, 0, 1);
    }

    function mapRange(val, inMin, inMax, outMin, outMax) {
        if (inMax === inMin) return outMin;
        const t = clamp((val - inMin) / (inMax - inMin), 0, 1);
        return outMin + (outMax - outMin) * t;
    }

    function isReducedMotion() {
        return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function checkEmbedMode() {
        const params = new URLSearchParams(global.location.search);
        if (params.get('embed') === 'true') {
            document.body.classList.add('se-embed');
            return true;
        }
        return false;
    }

    async function copyText(text, buttonEl, successLabel) {
        const label = successLabel || 'Copied!';
        const original = buttonEl ? buttonEl.textContent : '';
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            if (buttonEl) {
                buttonEl.textContent = label;
                setTimeout(() => {
                    buttonEl.textContent = original;
                }, 1800);
            }
            return true;
        } catch (err) {
            if (buttonEl) {
                buttonEl.textContent = 'Copy failed';
                setTimeout(() => {
                    buttonEl.textContent = original;
                }, 1800);
            }
            return false;
        }
    }

    function renderSeriesFooter(containerEl, currentSlug) {
        if (!containerEl) return;
        const others = SERIES_CATALOG.filter(item => item.slug !== currentSlug);
        const cardsHtml = others.map(item => `
            <a class="se-series-card" href="${item.url}" style="--card-accent: ${item.accent};">
                <div>
                    <div class="se-series-card-top">
                        <span>EDITION ${item.num} &bull; ${item.grammar}</span>
                        <span class="se-series-swatch" aria-hidden="true"></span>
                    </div>
                    <h3>${item.title}</h3>
                    <p>${item.subtitle}</p>
                </div>
                <span class="se-series-card-cta">Read Essay (${item.readTime}) &rarr;</span>
            </a>
        `).join('');

        containerEl.className = 'se-series-footer';
        containerEl.innerHTML = `
            <div class="se-series-footer-inner">
                <p class="se-series-kicker">Scroll Editions &bull; Visual Essays by Christian Gibson</p>
                <div class="se-series-heading-row">
                    <h2 class="se-series-heading">Continue Reading the Series</h2>
                    <a class="se-btn" href="/projects/scroll-editions/">View All 5 Scroll Editions &rarr;</a>
                </div>
                <div class="se-series-grid">${cardsHtml}</div>
                <div class="se-colophon">
                    <span>Zero form inputs during the narrative. Built in vanilla HTML, CSS &amp; JS for cgibsonlab.com.</span>
                    <span>
                        <a href="/">Digital Strategy Lab</a> &middot;
                        <a href="/projects/scroll-editions/">Scroll Editions Shelf</a>
                    </span>
                </div>
            </div>
        `;
    }

    function initEssay(options) {
        const opts = options || {};
        checkEmbedMode();

        const progressBar = document.getElementById('seProgressBar');
        const beatPillText = document.getElementById('seBeatLabel');
        const beatNodes = Array.from(document.querySelectorAll('[data-beat]'));
        const storyTrack = document.querySelector(opts.trackSelector || '[data-scroll-track]') || document.documentElement;
        const footerMount = document.getElementById('seSeriesFooter');

        if (footerMount && opts.slug) {
            renderSeriesFooter(footerMount, opts.slug);
        }

        let currentBeatIndex = 0;
        let lastScrollY = global.scrollY || 0;
        let lastTs = performance.now();
        let smoothedVelocity = 0;
        let rafPending = false;

        function computeState() {
            rafPending = false;
            const now = performance.now();
            const scrollY = global.scrollY || document.documentElement.scrollTop || 0;
            const dt = Math.max(16, now - lastTs);
            const rawVelocity = Math.abs(scrollY - lastScrollY) / dt;
            smoothedVelocity = smoothedVelocity * 0.72 + rawVelocity * 0.28;
            lastScrollY = scrollY;
            lastTs = now;

            const docMax = Math.max(1, document.documentElement.scrollHeight - global.innerHeight);
            const docProgress = clamp(scrollY / docMax, 0, 1);

            if (progressBar) {
                progressBar.style.width = (docProgress * 100).toFixed(2) + '%';
            }

            const rect = storyTrack.getBoundingClientRect();
            const trackSpan = Math.max(1, storyTrack.offsetHeight - global.innerHeight);
            const trackProgress = clamp(-rect.top / trackSpan, 0, 1);

            const anchorY = global.innerHeight * (opts.anchorRatio || 0.45);
            let activeIdx = 0;
            let beatProgress = 0;

            for (let i = 0; i < beatNodes.length; i++) {
                const br = beatNodes[i].getBoundingClientRect();
                if (br.top <= anchorY) {
                    activeIdx = i;
                    const h = Math.max(1, br.height);
                    beatProgress = clamp((anchorY - br.top) / h, 0, 1);
                }
            }

            if (activeIdx !== currentBeatIndex) {
                currentBeatIndex = activeIdx;
                beatNodes.forEach((node, idx) => {
                    node.classList.toggle('is-active', idx === activeIdx);
                });
                const beatTitle = beatNodes[activeIdx] ? beatNodes[activeIdx].dataset.beatTitle : '';
                if (beatPillText && beatTitle) {
                    const num = String(activeIdx + 1).padStart(2, '0');
                    const total = String(beatNodes.length).padStart(2, '0');
                    beatPillText.textContent = `${num} / ${total} · ${beatTitle}`;
                }
                if (typeof opts.onBeatChange === 'function') {
                    opts.onBeatChange(activeIdx, beatNodes[activeIdx]);
                }
            } else if (beatNodes[0] && !beatNodes[0].classList.contains('is-active') && activeIdx === 0) {
                beatNodes[0].classList.add('is-active');
                const beatTitle = beatNodes[0].dataset.beatTitle || '';
                if (beatPillText && beatTitle) {
                    beatPillText.textContent = `01 / ${String(beatNodes.length).padStart(2, '0')} · ${beatTitle}`;
                }
                if (typeof opts.onBeatChange === 'function') {
                    opts.onBeatChange(0, beatNodes[0]);
                }
            }

            if (typeof opts.onScroll === 'function') {
                opts.onScroll({
                    scrollY,
                    docProgress,
                    trackProgress,
                    beatIndex: activeIdx,
                    beatProgress,
                    velocity: smoothedVelocity,
                    reducedMotion: isReducedMotion()
                });
            }
        }

        function requestTick() {
            if (!rafPending) {
                rafPending = true;
                global.requestAnimationFrame(computeState);
            }
        }

        global.addEventListener('scroll', requestTick, { passive: true });
        global.addEventListener('resize', requestTick, { passive: true });
        computeState();

        return {
            refresh: requestTick,
            getCatalog: () => SERIES_CATALOG.slice()
        };
    }

    global.ScrollCore = {
        SERIES_CATALOG,
        clamp,
        lerp,
        mapRange,
        isReducedMotion,
        copyText,
        renderSeriesFooter,
        initEssay
    };
})(window);
