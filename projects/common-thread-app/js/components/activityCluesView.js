import { SENTENCE_SLOTS } from "../data/appData.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderCluesView(container, state, pool, handlers) {
    const actSlot = SENTENCE_SLOTS.activity[state.slots.activityIdx];
    const hoodSlot = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx];

    const deck = pool.slice(0, Math.min(5, pool.length));
    const idx = state.clues.cardIdx % deck.length;
    const target = deck[idx];
    const guessId = state.clues.guesses[target.id] || null;
    const isCorrect = guessId === target.id;
    const guessedName = guessId ? (pool.find((p) => p.id === guessId)?.name || "") : "";

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:1rem; flex-wrap:wrap; margin-bottom:0.85rem;">
            <div>
                <span class="onboard-kicker">8:15 pm &bull; post-date group hangout at ${escapeHtml(hoodSlot.venue)}</span>
                <h2 class="onboard-title" style="margin-bottom:0.25rem;">${escapeHtml(actSlot.label)} &amp; mystery clue cards</h2>
                <p style="margin:0; font-size:0.9rem; color:var(--ct-muted);">
                    No awkward post-round lingering&mdash;everyone hangs out together, and these optional match/mismatch clues give you an easy reason to walk back over to someone you liked.
                </p>
            </div>
            <span class="ct-quiet-pill" style="cursor:default; background:var(--ct-sage-tint); border-color:#b8dcd0; color:#194d3d;">
                Clues Solved: ${state.clues.score} / ${deck.length}
            </span>
        </div>

        <section class="clue-stage-card" aria-live="polite">
            <span class="onboard-kicker" style="color:#8a5a05;">mystery clue ${idx + 1} of ${deck.length}</span>
            <p class="clue-prompt-text">
                &ldquo;Find the neighbor in tonight&rsquo;s room who <strong>${escapeHtml(target.quirk)}</strong>&mdash;and also <em>${escapeHtml(target.mismatch)}</em>.&rdquo;
            </p>

            <div class="guess-grid">
                ${pool.slice(0, 8).map((p) => {
                    let cls = "";
                    if (guessId === p.id) cls = isCorrect ? "is-right" : "is-wrong";
                    return `
                        <button type="button" class="guess-pill ${cls}" data-guess="${p.id}">
                            ${escapeHtml(p.name)} (${escapeHtml(p.neighborhood)})
                        </button>
                    `;
                }).join("")}
            </div>

            ${guessId ? `
                <div style="margin-top:1.15rem; padding:0.75rem 1rem; border-radius:14px; background:${isCorrect ? "var(--ct-sage-tint)" : "#fff"}; border:1px solid ${isCorrect ? "#b8dcd0" : "var(--ct-border)"}; font-size:0.9rem; font-weight:700; color:${isCorrect ? "#194d3d" : "var(--ct-coral-dark)"};">
                    ${isCorrect
                        ? `Spot on! That's ${escapeHtml(target.name)} from ${escapeHtml(target.neighborhood)} — instant excuse to grab a seat near them for ${escapeHtml(actSlot.label)}!`
                        : `Not ${escapeHtml(guessedName)}! Try another neighbor from your rounds (or ask around the room!).`}
                </div>
            ` : ""}

            <div style="display:flex; justify-content:center; gap:0.65rem; flex-wrap:wrap; margin-top:1.35rem;">
                <button type="button" id="nextClueBtn" class="btn-pill-soft">next mystery clue &rarr;</button>
                <button type="button" id="jumpFridayBtn" class="btn-pill-pine">fast-forward to friday 9am reveal &rarr;</button>
            </div>
        </section>
    `;

    container.querySelectorAll("[data-guess]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onGuess(target.id, btn.dataset.guess));
    });
    container.querySelector("#nextClueBtn").addEventListener("click", () => handlers.onNextClue((idx + 1) % deck.length));
    container.querySelector("#jumpFridayBtn").addEventListener("click", handlers.onGoReveal);
}
