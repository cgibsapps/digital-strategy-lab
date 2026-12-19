import { SENTENCE_SLOTS } from "../data/appData.js";
import { escapeHtml } from "../utils/helpers.js";

function renderSelectorControls(poolSlot, hoodSlot, vibeSlot, actSlot, themeId) {
    if (themeId === "matchbook") {
        // Collectible Bar Matchbook: Diner-Menu "Thursday Night Specials" picker
        return `
            <div class="mb-menu-board">
                <div class="mb-menu-row">
                    <span class="mb-menu-key">POOL SIZE</span>
                    <span class="mb-menu-dots" aria-hidden="true"></span>
                    <button type="button" class="mb-menu-pick" data-slot="poolSizeIdx">${escapeHtml(poolSlot.label.toUpperCase())} (${poolSlot.rounds} RDS) ↻</button>
                </div>
                <div class="mb-menu-row">
                    <span class="mb-menu-key">DC NEIGHBORHOOD</span>
                    <span class="mb-menu-dots" aria-hidden="true"></span>
                    <button type="button" class="mb-menu-pick" data-slot="neighborhoodIdx">${escapeHtml(hoodSlot.label.toUpperCase())} ↻</button>
                </div>
                <div class="mb-menu-row">
                    <span class="mb-menu-key">TABLE VIBE</span>
                    <span class="mb-menu-dots" aria-hidden="true"></span>
                    <button type="button" class="mb-menu-pick" data-slot="vibeIdx">${escapeHtml(vibeSlot.label.toUpperCase())} ↻</button>
                </div>
                <div class="mb-menu-row">
                    <span class="mb-menu-key">8:15 PM HANGOUT</span>
                    <span class="mb-menu-dots" aria-hidden="true"></span>
                    <button type="button" class="mb-menu-pick" data-slot="activityIdx">${escapeHtml(actSlot.label.toUpperCase())} ↻</button>
                </div>
            </div>
        `;
    }

    // Tactile 4-slot planner grid styled uniquely per theme (Loom, Riso, Golden)
    return `
        <div class="plan-builder-grid">
            <button type="button" class="plan-tile" data-slot="poolSizeIdx" title="Tap to switch room size">
                <span class="plan-tile-kicker">Room Size</span>
                <strong class="plan-tile-val">${escapeHtml(poolSlot.label)}</strong>
                <span class="plan-tile-sub">${poolSlot.rounds} rounds &times; ${poolSlot.mins}m &bull; tap to switch</span>
            </button>
            <button type="button" class="plan-tile" data-slot="neighborhoodIdx" title="Tap to switch DC neighborhood">
                <span class="plan-tile-kicker">DC Neighborhood</span>
                <strong class="plan-tile-val">${escapeHtml(hoodSlot.label)}</strong>
                <span class="plan-tile-sub">${escapeHtml(hoodSlot.venue)} &bull; tap to switch</span>
            </button>
            <button type="button" class="plan-tile" data-slot="vibeIdx" title="Tap to switch conversation vibe">
                <span class="plan-tile-kicker">Conversation Vibe</span>
                <strong class="plan-tile-val">${escapeHtml(vibeSlot.label)}</strong>
                <span class="plan-tile-sub">3 bonding prompts/round</span>
            </button>
            <button type="button" class="plan-tile" data-slot="activityIdx" title="Tap to switch group hangout">
                <span class="plan-tile-kicker">8:15 PM Wind-Down</span>
                <strong class="plan-tile-val">${escapeHtml(actSlot.label)}</strong>
                <span class="plan-tile-sub">+ mystery clue deck</span>
            </button>
        </div>
    `;
}

export function renderWelcomeView(container, state, handlers) {
    const poolSlot = SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx];
    const hoodSlot = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx];
    const vibeSlot = SENTENCE_SLOTS.vibe[state.slots.vibeIdx];
    const actSlot = SENTENCE_SLOTS.activity[state.slots.activityIdx];
    const theme = state.theme;

    let heroHtml = "";

    if (theme === "loom") {
        heroHtml = `
            <section class="hero-loom" aria-label="Build your woven Thursday night">
                <div class="loom-stitch-frame">
                    <div class="hero-top-tag">Woven in Washington, DC &bull; Photo-Blind &amp; Human-Verified</div>
                    <h1 class="hero-display">Meet people you already share threads with&mdash;before you ever say hello.</h1>
                    <p class="hero-lead">
                        Answer 8 honest trade-off prompts, stay photo-blind until walk-in, and sit down with <strong>${escapeHtml(poolSlot.label)}</strong> at <strong>${escapeHtml(hoodSlot.venue)}</strong>. Tap any card below to tailor your Thursday night:
                    </p>
                    <svg class="loom-thread-svg" viewBox="0 0 600 18" width="100%" height="18" aria-hidden="true">
                        <path d="M0 9 Q 75 1, 150 9 T 300 9 T 450 9 T 600 9" fill="none" stroke="#d65a38" stroke-width="2" stroke-dasharray="6 5"/>
                        <path d="M0 9 Q 75 17, 150 9 T 300 9 T 450 9 T 600 9" fill="none" stroke="#e2a43b" stroke-width="1.6" opacity="0.8"/>
                    </svg>
                    ${renderSelectorControls(poolSlot, hoodSlot, vibeSlot, actSlot, theme)}
                    <div class="hero-cta-row">
                        <button type="button" id="startOnboardBtn" class="hero-cta-main">Weave Me Into Thursday &rarr;</button>
                        <button type="button" id="jumpDemoBtn" class="hero-cta-alt">Jump to Thursday Night (Demo)</button>
                    </div>
                </div>
            </section>
        `;
    } else if (theme === "riso") {
        heroHtml = `
            <section class="hero-riso" aria-label="Neighborhood Risograph DC Flyer">
                <div class="riso-stamp-row" aria-hidden="true">
                    <span class="riso-stamp is-cobalt">VERIFIED HUMANS ONLY</span>
                    <span class="riso-stamp is-vermilion">NO SWIPING &bull; NO SCOREBOARDS</span>
                    <span class="riso-stamp is-yellow">THU 7PM &bull; DC</span>
                </div>
                <h1 class="hero-display">REAL-LIFE SPEED-DATING POOLS FOR PEOPLE OVER DATING APPS.</h1>
                <p class="hero-lead">
                    Soft-75% compatibility rooms, 3 shared prompts per round, and a neighborhood hangout right after. Tap any print block to remix tonight&rsquo;s flyer:
                </p>
                ${renderSelectorControls(poolSlot, hoodSlot, vibeSlot, actSlot, theme)}
                <div class="hero-cta-row">
                    <button type="button" id="startOnboardBtn" class="hero-cta-main">CLAIM MY THURSDAY TICKET &rarr;</button>
                    <button type="button" id="jumpDemoBtn" class="hero-cta-alt">PREVIEW LIVE NIGHT (DEMO)</button>
                </div>
            </section>
        `;
    } else if (theme === "matchbook") {
        heroHtml = `
            <section class="hero-matchbook" aria-label="Collectible DC Bar Matchbook Menu">
                <div class="mb-inner-border">
                    <div class="mb-crest">A GOOD MATCH &bull; EST. WASHINGTON, DC &bull; COMMON THREAD</div>
                    <h1 class="hero-display">Thursday Night Specials</h1>
                    <p class="hero-lead">
                        Zero velvet ropes. Zero cryptic alleys. Just a great neighborhood spot, a verified photo-blind pool, and an easy hangout after. Tap any menu line to customize:
                    </p>
                    ${renderSelectorControls(poolSlot, hoodSlot, vibeSlot, actSlot, theme)}
                    <div class="hero-cta-row">
                        <button type="button" id="startOnboardBtn" class="hero-cta-main">Reserve My Booth &rarr;</button>
                        <button type="button" id="jumpDemoBtn" class="hero-cta-alt">Peek Inside Thursday (Demo)</button>
                    </div>
                </div>
                <div class="mb-striker-strip" aria-hidden="true">
                    <span>CLOSE COVER BEFORE STRIKING &bull; ${escapeHtml(hoodSlot.venue.toUpperCase())} &bull; DC</span>
                </div>
            </section>
        `;
    } else {
        // Golden Hour Patio
        heroHtml = `
            <section class="hero-golden" aria-label="Golden Hour Patio Night Planner">
                <div class="golden-arc-pill">
                    <span>7:00 PM Sunlit Rounds</span>
                    <span>&rarr;</span>
                    <span>8:15 PM Twilight ${escapeHtml(actSlot.label)}</span>
                    <span>&rarr;</span>
                    <span>Fri 9 AM Private Matches</span>
                </div>
                <h1 class="hero-display">Easy Thursday chemistry, without the awkward first-date interview.</h1>
                <p class="hero-lead">
                    We quietly cluster <strong>${escapeHtml(poolSlot.label)}</strong> around honest lifestyle overlap in <strong>${escapeHtml(hoodSlot.label)}</strong>—then hand you 3 shared conversation sparks at every table.
                </p>
                ${renderSelectorControls(poolSlot, hoodSlot, vibeSlot, actSlot, theme)}
                <div class="hero-cta-row">
                    <button type="button" id="startOnboardBtn" class="hero-cta-main">Save My Patio Seat &rarr;</button>
                    <button type="button" id="jumpDemoBtn" class="hero-cta-alt">Jump to Thursday Night (Demo)</button>
                </div>
            </section>
        `;
    }

    container.innerHTML = `
        <div class="welcome-wrap">
            ${heroHtml}

            <section class="promise-strip" aria-label="How Common Thread works">
                <div class="promise-card">
                    <strong>No secret-alley mystery</strong>
                    <p>You get the real DC neighborhood bar (${escapeHtml(hoodSlot.venue)}) 24 hours ahead, 3 lighthearted room teasers, and a clear schedule.</p>
                </div>
                <div class="promise-card">
                    <strong>Skip &ldquo;what do you do?&rdquo;</strong>
                    <p>When you sit down across from someone, your card surfaces 3 shared bonding points so conversation clicks naturally.</p>
                </div>
                <div class="promise-card">
                    <strong>Spark, Friend, or Pass</strong>
                    <p>Romance-forward without boxing anyone in. Vote privately Friday morning—mutual Sparks unlock a 72h chat + DC date spot.</p>
                </div>
            </section>
        </div>
    `;

    container.querySelectorAll("[data-slot]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onCycleSlot(btn.dataset.slot));
    });
    container.querySelector("#startOnboardBtn").addEventListener("click", handlers.onStartOnboard);
    container.querySelector("#jumpDemoBtn").addEventListener("click", handlers.onJumpDemo);
}
