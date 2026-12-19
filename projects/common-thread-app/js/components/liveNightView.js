import { SENTENCE_SLOTS } from "../data/appData.js";
import { getBondingPoints } from "../services/matchingService.js";
import { escapeHtml, formatClock } from "../utils/helpers.js";

export function renderLiveNightView(container, state, userProfile, pool, timerState, handlers) {
    const poolSlot = SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx];
    const hoodSlot = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx];
    const actSlot = SENTENCE_SLOTS.activity[state.slots.activityIdx];

    const idx = Math.min(state.live.roundIdx, pool.length - 1);
    const partner = pool[idx];
    const points = getBondingPoints(userProfile, partner);
    const noteVal = state.live.notes[partner.id] || "";
    const isLastRound = idx === pool.length - 1;

    container.innerHTML = `
        <div class="evening-top">
            <div>
                <span style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.06em; color:var(--ct-pine-muted);">
                    live at ${escapeHtml(hoodSlot.venue)} &bull; round ${idx + 1} of ${pool.length}
                </span>
                <div style="font-family:var(--ct-serif); font-size:1.15rem; color:var(--ct-pine-cream); margin-top:0.15rem;">
                    glance at one prompt, put your phone face-down, and enjoy.
                </div>
            </div>

            <div class="timer-pill-wrap">
                <span id="liveTimerText" class="live-clock">${formatClock(timerState.secondsLeft)}</span>
                <button type="button" id="toggleClockBtn" class="btn-pill-primary" style="padding:0.42rem 0.9rem; font-size:0.8rem;">
                    ${timerState.running ? "pause" : "start"}
                </button>
                <button type="button" id="addMinBtn" class="btn-pill-soft" style="padding:0.4rem 0.72rem; font-size:0.78rem;">+1m</button>
            </div>
        </div>

        <article class="partner-stage-card" aria-label="Current speed-date round card">
            <div class="partner-badge-row">
                <span class="table-pill">Table ${idx + 1} &bull; Round ${idx + 1}</span>
                <span class="hidden-score-pill">match score hidden live</span>
            </div>

            <h2 class="partner-heading">say hi to ${escapeHtml(partner.name.toLowerCase())}.</h2>
            <p class="partner-sub">${escapeHtml(partner.neighborhood)} &bull; ${escapeHtml(partner.intent)}</p>

            <span style="font-size:0.76rem; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; color:var(--ct-sage);">
                3 things you two should bond over
            </span>
            <ul class="bonding-stack">
                ${points.map((pt, i) => `
                    <li>
                        <span class="bond-num">${i + 1}</span>
                        <span>${escapeHtml(pt)}</span>
                    </li>
                `).join("")}
            </ul>

            <div class="memory-note-box">
                <label for="roundMemoryNote">private 1-line note for friday morning (only you see this)</label>
                <input type="text" id="roundMemoryNote" placeholder="e.g., hilarious Lisbon story, ask about trivia!" value="${escapeHtml(noteVal)}">
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-top:1.15rem;">
                <button type="button" id="prevRoundBtn" class="btn-pill-soft" ${idx === 0 ? "disabled style='opacity:0.45;'" : ""} style="background:#f1e8d9; color:#1a241f; border-color:#e4d8c5;">
                    &larr; previous table
                </button>
                <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
                    ${!isLastRound ? `<button type="button" id="nextRoundBtn" class="btn-pill-pine">rotate to table ${idx + 2} &rarr;</button>` : ""}
                    <button type="button" id="goToCluesBtn" class="btn-pill-primary">
                        ${isLastRound ? `head to ${escapeHtml(actSlot.label)} &rarr;` : `skip ahead to ${escapeHtml(actSlot.label)} &rarr;`}
                    </button>
                </div>
            </div>
        </article>

        <div class="round-dots-bar" aria-label="Jump to any round">
            ${pool.map((p, i) => `
                <button type="button" class="round-dot-btn ${i === idx ? "is-active" : ""}" data-ridx="${i}">
                    R${i + 1}: ${escapeHtml(p.name)}
                </button>
            `).join("")}
        </div>
    `;

    container.querySelector("#toggleClockBtn").addEventListener("click", handlers.onToggleClock);
    container.querySelector("#addMinBtn").addEventListener("click", handlers.onAddMinute);
    container.querySelector("#roundMemoryNote").addEventListener("input", (e) => {
        handlers.onSaveNote(partner.id, e.target.value);
    });
    container.querySelector("#prevRoundBtn").addEventListener("click", () => handlers.onGoRound(Math.max(0, idx - 1)));
    const nextBtn = container.querySelector("#nextRoundBtn");
    if (nextBtn) nextBtn.addEventListener("click", () => handlers.onGoRound(idx + 1));
    container.querySelector("#goToCluesBtn").addEventListener("click", handlers.onGoToClues);

    container.querySelectorAll("[data-ridx]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onGoRound(Number(btn.dataset.ridx)));
    });
}
