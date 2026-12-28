import { SENTENCE_SLOTS } from "../data/appData.js";
import { escapeHtml } from "../utils/helpers.js";

function renderSelectorGrid(poolSlot, hoodSlot, vibeSlot, actSlot) {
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

    const heroHtml = state.theme === "golden"
        ? `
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
                    We silently group <strong>${escapeHtml(poolSlot.label)}</strong> around real lifestyle overlap in <strong>${escapeHtml(hoodSlot.label)}</strong>, then put 3 shared talking points on your card at every table.
                </p>
                ${renderSelectorGrid(poolSlot, hoodSlot, vibeSlot, actSlot)}
                <div class="hero-cta-row">
                    <button type="button" id="startOnboardBtn" class="hero-cta-main">Save My Patio Seat &rarr;</button>
                    <button type="button" id="jumpDemoBtn" class="hero-cta-alt">Jump to Thursday Night (Demo)</button>
                </div>
            </section>
        `
        : `
            <section class="hero-loom" aria-label="Build your woven Thursday night">
                <div class="loom-stitch-frame">
                    <div class="hero-top-tag">Woven in Washington, DC &bull; Photo-Blind &amp; Human-Verified</div>
                    <h1 class="hero-display">Meet people you already have real things in common with, before you even sit down.</h1>
                    <p class="hero-lead">
                        Answer 14 honest questions, stay photo-blind until walk-in, and sit down with <strong>${escapeHtml(poolSlot.label)}</strong> at <strong>${escapeHtml(hoodSlot.venue)}</strong>. Tap any card below to customize your night:
                    </p>
                    <svg class="loom-thread-svg" viewBox="0 0 600 18" width="100%" height="18" aria-hidden="true">
                        <path d="M0 9 Q 75 1, 150 9 T 300 9 T 450 9 T 600 9" fill="none" stroke="#d99a2e" stroke-width="2" stroke-dasharray="6 5"/>
                        <path d="M0 9 Q 75 17, 150 9 T 300 9 T 450 9 T 600 9" fill="none" stroke="#5db4a6" stroke-width="1.6" opacity="0.85"/>
                    </svg>
                    ${renderSelectorGrid(poolSlot, hoodSlot, vibeSlot, actSlot)}
                    <div class="hero-cta-row">
                        <button type="button" id="startOnboardBtn" class="hero-cta-main">Weave Me Into Thursday &rarr;</button>
                        <button type="button" id="jumpDemoBtn" class="hero-cta-alt">Jump to Thursday Night (Demo)</button>
                    </div>
                </div>
            </section>
        `;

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
                    <p>Leans romantic without boxing anyone in. Vote privately Friday morning, and mutual Sparks unlock a 72-hour chat with a DC date idea.</p>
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
