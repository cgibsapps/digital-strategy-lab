import { escapeHtml, formatClock } from "../utils/helpers.js";

export function renderLiveNightDeck(container, pilot, ui, handlers) {
    const rounds = pilot.schedule.rounds;
    const isActivityPhase = ui.activeRoundIdx >= rounds.length;
    const byId = Object.fromEntries(pilot.roster.map((p) => [p.id, p]));
    const viewer = byId[ui.viewerId] || pilot.roster[0];

    let activeTable = null;
    let partner = null;
    if (!isActivityPhase && rounds[ui.activeRoundIdx]) {
        activeTable = rounds[ui.activeRoundIdx].tables.find((t) => t.aId === viewer.id || t.bId === viewer.id);
        if (activeTable) {
            const pId = activeTable.aId === viewer.id ? activeTable.bId : activeTable.aId;
            partner = byId[pId];
        }
    }

    const clueCards = pilot.roster.slice(0, 6).map((p, i) => ({
        num: i + 1,
        text: `Find the neighbor in tonight's room who ${p.quirk} — and also ${p.mismatchTake}.`,
        answer: `${p.name} (${p.neighborhood})`
    }));

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Tab 3 &bull; Live Night Run-of-Show &amp; Attendee Phone View</span>
                <h2>${isActivityPhase ? "Post-Date Group Activity & Mystery Clue Deck" : `Round ${ui.activeRoundIdx + 1} of ${rounds.length} — Live Speed-Date Cards`}</h2>
                <p>Run the room timer on the host laptop/tablet and preview any attendee&rsquo;s real-time 3-point phone card (scores stay strictly hidden).</p>
            </div>
        </div>

        <div class="timer-banner">
            <div>
                <div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:0.06em; color:var(--ct-on-primary-muted); font-weight:800;">
                    ${isActivityPhase ? "Group Wind-Down Phase" : `Active Round Clock • Round ${ui.activeRoundIdx + 1} of ${rounds.length}`}
                </div>
                <div class="clock-readout" id="liveClockReadout">${formatClock(ui.secondsLeft)}</div>
            </div>
            <div class="ct-pill-group">
                <button type="button" id="timerToggleBtn" class="ct-btn-primary">${ui.timerRunning ? "Pause Clock" : "Start Round"}</button>
                <button type="button" id="timerPlusBtn" class="ct-btn-secondary">+1 Min</button>
                <button type="button" id="timerResetBtn" class="ct-btn-secondary">Reset</button>
                <button type="button" id="nextRoundBtn" class="ct-btn-sage">
                    ${ui.activeRoundIdx < rounds.length - 1 ? "Next Round &rarr;" : (isActivityPhase ? "Back to Round 1" : "Unlock Group Activity &rarr;")}
                </button>
            </div>
        </div>

        <div class="ct-pill-group" style="margin-bottom:1.15rem;" role="tablist" aria-label="Round switcher">
            ${rounds.map((r, i) => `
                <button type="button" class="ct-btn-pill ${ui.activeRoundIdx === i ? "is-selected" : ""}" data-round="${i}">
                    R${r.roundNumber}
                </button>
            `).join("")}
            <button type="button" class="ct-btn-pill ${isActivityPhase ? "is-selected" : ""}" data-round="${rounds.length}">
                Post-Date Group Activity
            </button>
        </div>

        ${isActivityPhase ? `
            <div style="background:var(--ct-secondary-tint); border:1.5px solid var(--ct-secondary); border-radius:14px; padding:1.1rem 1.2rem; margin-bottom:1rem;">
                <strong style="display:block; color:var(--ct-secondary); margin-bottom:0.25rem;">Pre-Arranged Group Wind-Down Unlocked: ${escapeHtml(pilot.event.postActivity)}</strong>
                <p style="margin:0; font-size:0.9rem; color:var(--ct-ink);">Everyone gathers together—zero awkward post-event lingering. Hand out or unlock these anonymous match/mismatch clues as an effortless conversation spark.</p>
            </div>
            <div class="clue-grid">
                ${clueCards.map((c) => `
                    <div class="clue-box">
                        <strong style="display:block; font-size:0.78rem; text-transform:uppercase; color:var(--ct-highlight-ink); margin-bottom:0.3rem;">Mystery Clue #${c.num}</strong>
                        <div>${escapeHtml(c.text)}</div>
                        ${ui.revealClueAnswers ? `<div style="margin-top:0.45rem; font-size:0.8rem; font-weight:800; color:var(--ct-secondary);">Host Key: ${escapeHtml(c.answer)}</div>` : ""}
                    </div>
                `).join("")}
            </div>
            <div style="margin-top:0.9rem;">
                <button type="button" id="toggleClueKeyBtn" class="ct-btn-secondary">
                    ${ui.revealClueAnswers ? "Hide Host Answer Key" : "Show Host Answer Key"}
                </button>
            </div>
        ` : `
            <div class="live-grid">
                <div>
                    <div class="field" style="margin-bottom:0.9rem;">
                        <label for="viewerSelect">Preview Phone Screen As Attendee:</label>
                        <select id="viewerSelect">
                            ${pilot.roster.map((p) => `<option value="${p.id}" ${p.id === viewer.id ? "selected" : ""}>${escapeHtml(p.name)} (Track ${p.track} • ${escapeHtml(p.neighborhood)})</option>`).join("")}
                        </select>
                    </div>
                    <div class="table-scroll">
                        <table class="ct-table">
                            <thead>
                                <tr><th>Table</th><th>Seated (A)</th><th>Partner (B)</th></tr>
                            </thead>
                            <tbody>
                                ${(rounds[ui.activeRoundIdx]?.tables || []).map((t) => `
                                    <tr style="${activeTable && activeTable.table === t.table ? "background:var(--ct-primary-tint); font-weight:700;" : ""}">
                                        <td>Table ${t.table}</td>
                                        <td>${escapeHtml(byId[t.aId]?.name || "")}</td>
                                        <td>${escapeHtml(byId[t.bId]?.name || "")}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="phone-live-card">
                    ${activeTable && partner ? `
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.65rem;">
                            <span class="ct-step-tag" style="margin:0;">${escapeHtml(viewer.name)}&rsquo;s Phone &bull; Table ${activeTable.table}</span>
                            <span class="ct-pill-note">Match Score Hidden Live</span>
                        </div>
                        <h3 style="font-family:var(--ct-serif); font-size:1.38rem; margin:0 0 0.25rem;">Meet ${escapeHtml(partner.name)}</h3>
                        <p style="margin:0; font-size:0.86rem; color:var(--ct-muted);">${escapeHtml(partner.neighborhood)} &bull; ${escapeHtml(partner.intent)}</p>
                        <strong style="display:block; font-size:0.8rem; text-transform:uppercase; letter-spacing:0.04em; color:var(--ct-secondary); margin-top:0.9rem;">
                            3 Curated Bonding Points for You Two
                        </strong>
                        <ul class="bonding-list">
                            ${activeTable.bondingPoints.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
                        </ul>
                        <p style="margin:0.85rem 0 0; font-size:0.8rem; color:var(--ct-muted);">
                            Tip: Glance at one prompt, put your phone face-down, and vote privately tomorrow morning!
                        </p>
                    ` : `<p>This guest is on standby this round—grab a quick drink at the bar!</p>`}
                </div>
            </div>
        `}
    `;

    container.querySelector("#timerToggleBtn").addEventListener("click", handlers.onToggleTimer);
    container.querySelector("#timerPlusBtn").addEventListener("click", handlers.onPlusMinute);
    container.querySelector("#timerResetBtn").addEventListener("click", handlers.onResetTimer);
    container.querySelector("#nextRoundBtn").addEventListener("click", handlers.onNextRound);

    container.querySelectorAll("[data-round]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onSelectRound(Number(btn.dataset.round)));
    });

    const viewerSel = container.querySelector("#viewerSelect");
    if (viewerSel) viewerSel.addEventListener("change", (e) => handlers.onSelectViewer(e.target.value));

    const clueKeyBtn = container.querySelector("#toggleClueKeyBtn");
    if (clueKeyBtn) clueKeyBtn.addEventListener("click", handlers.onToggleClueKey);
}
