import { escapeHtml, copyToClipboard } from "../utils/helpers.js";

export function renderHostControl(container, pilot, handlers) {
    const trackA = pilot.roster.filter((p) => p.track === "A");
    const trackB = pilot.roster.filter((p) => p.track === "B");
    const checkedInCount = pilot.roster.filter((p) => p.checkedIn).length;
    const verifiedCount = pilot.roster.filter((p) => p.vaultVerified).length;
    const teasers = pilot.roster.slice(0, 3).map((p) => `• Someone in tonight's room ${p.quirk}.`);

    const byId = Object.fromEntries(pilot.roster.map((p) => [p.id, p]));

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Tab 2 &bull; Host Control Room</span>
                <h2>${escapeHtml(pilot.event.title)}</h2>
                <p>${escapeHtml(pilot.event.venue)} (${escapeHtml(pilot.event.neighborhood)}) &bull; ${escapeHtml(pilot.event.dateLabel)} &bull; After-Rounds: ${escapeHtml(pilot.event.postActivity)}</p>
            </div>
            <div class="ct-pill-group">
                <button type="button" id="checkInAllBtn" class="ct-btn-secondary">Check In All Guests</button>
                <button type="button" id="rebuildScheduleBtn" class="ct-btn-primary">Generate Zero-Repeat Seating Chart</button>
            </div>
        </div>

        <div class="kpi-strip">
            <div class="kpi-box is-good">
                <span class="kpi-label">Vault Verified</span>
                <div class="kpi-val">${verifiedCount} / ${pilot.roster.length}</div>
            </div>
            <div class="kpi-box">
                <span class="kpi-label">Checked In at Door</span>
                <div class="kpi-val">${checkedInCount} / ${pilot.roster.length}</div>
            </div>
            <div class="kpi-box is-good">
                <span class="kpi-label">Clustered Room Avg</span>
                <div class="kpi-val">${pilot.schedule.roomAvg.toFixed(1)}%</div>
            </div>
            <div class="kpi-box">
                <span class="kpi-label">Scheduled Rounds</span>
                <div class="kpi-val">${pilot.schedule.rounds.length} &times; ${pilot.event.roundMinutes}m</div>
            </div>
        </div>

        <div style="background:var(--ct-highlight-bg); border:1.5px solid var(--ct-highlight); border-radius:12px; padding:0.95rem 1.1rem; margin-bottom:1.1rem; display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">
            <div>
                <strong style="display:block; font-size:0.84rem; text-transform:uppercase; color:var(--ct-highlight-ink); margin-bottom:0.25rem;">Ready-to-Send Day-Before Pool Tease (24h SMS / Email)</strong>
                <div style="font-size:0.88rem; line-height:1.5;">${teasers.map((t) => escapeHtml(t)).join("<br>")}</div>
            </div>
            <button type="button" id="copyTeaseBtn" class="ct-btn-secondary">Copy Room Tease</button>
        </div>

        <h3 style="font-family:var(--ct-serif); font-size:1.15rem; margin:0 0 0.25rem;">Door Check-In Roster (Match Against Private Vault Photo)</h3>
        <p style="margin:0 0 0.75rem; font-size:0.86rem; color:var(--ct-muted);">Click any guest to toggle Door Check-In status. Track A stays seated by table number; Track B rotates +1 table every round.</p>

        <div class="roster-columns">
            <div>
                <strong style="display:block; font-size:0.8rem; text-transform:uppercase; color:var(--ct-secondary); margin-bottom:0.45rem;">Track A — Table Anchors (${trackA.length})</strong>
                ${trackA.map((p, i) => `
                    <div class="roster-card ${p.checkedIn ? "checked-in" : ""}">
                        <div>
                            <strong>Table ${i + 1}: ${escapeHtml(p.name)}</strong>
                            <div style="font-size:0.78rem; color:var(--ct-muted);">${escapeHtml(p.neighborhood)} &bull; ${escapeHtml(p.intent)}</div>
                        </div>
                        <button type="button" class="ct-btn-pill" data-checkin="${p.id}">
                            ${p.checkedIn ? "✓ Checked In" : "Confirm Door Match"}
                        </button>
                    </div>
                `).join("")}
            </div>
            <div>
                <strong style="display:block; font-size:0.8rem; text-transform:uppercase; color:var(--ct-accent-dark); margin-bottom:0.45rem;">Track B — Rotators (${trackB.length})</strong>
                ${trackB.map((p) => `
                    <div class="roster-card ${p.checkedIn ? "checked-in" : ""}">
                        <div>
                            <strong>${escapeHtml(p.name)}</strong>
                            <div style="font-size:0.78rem; color:var(--ct-muted);">${escapeHtml(p.neighborhood)} &bull; ${escapeHtml(p.intent)}</div>
                        </div>
                        <button type="button" class="ct-btn-pill" data-checkin="${p.id}">
                            ${p.checkedIn ? "✓ Checked In" : "Confirm Door Match"}
                        </button>
                    </div>
                `).join("")}
            </div>
        </div>

        <h3 style="font-family:var(--ct-serif); font-size:1.15rem; margin:1.2rem 0 0.35rem;">Round 1 Seating Preview (Zero Repeats Across All ${pilot.schedule.rounds.length} Rounds)</h3>
        <div class="table-scroll">
            <table class="ct-table">
                <thead>
                    <tr>
                        <th>Table</th>
                        <th>Track A (Seated)</th>
                        <th>Track B (Round 1 Partner)</th>
                        <th>Hidden Match Score (Host Only)</th>
                    </tr>
                </thead>
                <tbody>
                    ${(pilot.schedule.rounds[0]?.tables || []).map((tbl) => `
                        <tr>
                            <td><strong>Table ${tbl.table}</strong></td>
                            <td>${escapeHtml(byId[tbl.aId]?.name || "")} (${escapeHtml(byId[tbl.aId]?.neighborhood || "")})</td>
                            <td>${escapeHtml(byId[tbl.bId]?.name || "")} (${escapeHtml(byId[tbl.bId]?.neighborhood || "")})</td>
                            <td><span class="status-chip ok">${tbl.score}%</span></td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    container.querySelectorAll("[data-checkin]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onToggleCheckIn(btn.dataset.checkin));
    });
    container.querySelector("#checkInAllBtn").addEventListener("click", handlers.onCheckInAll);
    container.querySelector("#rebuildScheduleBtn").addEventListener("click", handlers.onRebuildSchedule);
    container.querySelector("#copyTeaseBtn").addEventListener("click", async () => {
        const msg = `Common Thread DC (${pilot.event.venue} • ${pilot.event.dateLabel})\nYour pool is locked! 3 fun facts floating around tomorrow's room:\n${teasers.join("\n")}`;
        await copyToClipboard(msg);
        const b = container.querySelector("#copyTeaseBtn");
        b.textContent = "Copied!";
        setTimeout(() => { b.textContent = "Copy Room Tease"; }, 2000);
    });
}
