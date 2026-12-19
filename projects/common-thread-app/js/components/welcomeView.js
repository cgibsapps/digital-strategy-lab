import { SENTENCE_SLOTS } from "../data/appData.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderWelcomeView(container, state, handlers) {
    const poolSlot = SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx];
    const hoodSlot = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx];
    const vibeSlot = SENTENCE_SLOTS.vibe[state.slots.vibeIdx];
    const actSlot = SENTENCE_SLOTS.activity[state.slots.activityIdx];

    container.innerHTML = `
        <div class="welcome-wrap">
            <div class="sticker-row" aria-hidden="true">
                <span class="sticker-card tilt-left">&#10024; zero swiping</span>
                <span class="sticker-card tilt-mid">&#128274; photo-blind &amp; human-verified</span>
                <span class="sticker-card tilt-right">&#127863; dc thursday nights</span>
            </div>

            <section class="sentence-canvas" aria-label="Customize your Thursday night">
                <div class="sentence-eyebrow">washington, dc &bull; curated speed-dating pools &bull; tap any pill to remix</div>
                <h1 class="interactive-sentence">
                    this thursday, meet
                    <button type="button" class="slot-pill is-coral" data-slot="poolSizeIdx" title="Tap to switch pool size">${escapeHtml(poolSlot.label)}</button>
                    in
                    <button type="button" class="slot-pill is-gold" data-slot="neighborhoodIdx" title="Tap to switch DC neighborhood">${escapeHtml(hoodSlot.label)}</button>
                    for
                    <button type="button" class="slot-pill is-sage" data-slot="vibeIdx" title="Tap to switch vibe">${escapeHtml(vibeSlot.label)}</button>,
                    then stay for
                    <button type="button" class="slot-pill is-gold" data-slot="activityIdx" title="Tap to switch post-date activity">${escapeHtml(actSlot.label)}</button>.
                </h1>
                <p class="slot-hint">
                    ${poolSlot.rounds} relaxed ${poolSlot.mins}-minute rounds at <strong>${escapeHtml(hoodSlot.venue)}</strong> &bull; soft-75% compatibility pool &bull; scores stay hidden live
                </p>

                <div class="hero-cta-row">
                    <button type="button" id="startOnboardBtn" class="ct-cta-cream">
                        save my seat &rarr;
                    </button>
                    <button type="button" id="jumpDemoBtn" class="ct-cta-ghost-dark">
                        skip to thursday night (demo)
                    </button>
                </div>
            </section>

            <section class="promise-strip" aria-label="How Common Thread feels different">
                <div class="promise-card">
                    <strong>no secret-alley mystery</strong>
                    <p>You get the real DC neighborhood bar 24 hours ahead, 3 lighthearted room teasers, and a clear schedule.</p>
                </div>
                <div class="promise-card">
                    <strong>skip &ldquo;what do you do?&rdquo;</strong>
                    <p>When you sit down across from someone, your card shows 3 shared bonding points so conversation clicks fast.</p>
                </div>
                <div class="promise-card">
                    <strong>spark, friend, or pass</strong>
                    <p>Romance-forward without boxing anyone in. Vote privately Friday morning&mdash;mutual Sparks unlock a 72h chat + DC date spot.</p>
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
