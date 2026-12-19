import { computeMutualMatches } from "../services/roundRobinEngine.js";
import { escapeHtml, copyToClipboard, downloadJson } from "../utils/helpers.js";

export function renderMatchEnginePanel(container, pilot, ui, handlers) {
    const byId = Object.fromEntries(pilot.roster.map((p) => [p.id, p]));
    const voter = byId[ui.voterId] || pilot.roster[0];
    const oppositeTrack = voter.track === "A" ? "B" : "A";
    const metPartners = pilot.roster.filter((p) => p.track === oppositeTrack).slice(0, pilot.schedule.rounds.length);
    const voterVotes = pilot.votes[voter.id] || {};

    const results = computeMutualMatches(pilot.roster, pilot.votes);
    const votersResponded = Object.values(pilot.votes).filter((v) => Object.keys(v).length > 0).length;

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Tab 4 &bull; Next-Morning Private Double-Opt-In Match Engine</span>
                <h2>Compute Mutual Sparks, Friend Pods &amp; DC Date Nudges</h2>
                <p>Votes open the next morning for 12–24 hours so the group activity counts. Cast votes as any guest—or simulate full-room votes in one click.</p>
            </div>
            <div class="ct-pill-group">
                <button type="button" id="autoVoteBtn" class="ct-btn-primary">Auto-Simulate Full Room Votes</button>
                <button type="button" id="resetSandboxBtn" class="ct-btn-secondary">Reset Sandbox</button>
            </div>
        </div>

        <div class="kpi-strip">
            <div class="kpi-box">
                <span class="kpi-label">Morning Votes Submitted</span>
                <div class="kpi-val">${votersResponded} / ${pilot.roster.length}</div>
            </div>
            <div class="kpi-box is-good">
                <span class="kpi-label">Mutual Spark Pairs</span>
                <div class="kpi-val">${results.sparks.length}</div>
            </div>
            <div class="kpi-box is-good">
                <span class="kpi-label">Mutual Friend Pairs</span>
                <div class="kpi-val">${results.friends.length}</div>
            </div>
            <div class="kpi-box">
                <span class="kpi-label">Guests w/ &ge;1 Mutual Match</span>
                <div class="kpi-val">${results.connectedPct.toFixed(0)}%</div>
            </div>
        </div>

        <div class="live-grid">
            <div>
                <div class="field" style="margin-bottom:0.85rem;">
                    <label for="voterSelect">Cast Next-Morning Private Votes As:</label>
                    <select id="voterSelect">
                        ${pilot.roster.map((p) => `<option value="${p.id}" ${p.id === voter.id ? "selected" : ""}>${escapeHtml(p.name)} (${escapeHtml(p.neighborhood)} • Track ${p.track})</option>`).join("")}
                    </select>
                </div>

                ${metPartners.map((target) => {
                    const sig = voterVotes[target.id] || "";
                    return `
                        <div class="roster-card">
                            <div>
                                <strong>${escapeHtml(target.name)}</strong>
                                <div style="font-size:0.78rem; color:var(--ct-muted);">${escapeHtml(target.neighborhood)} &bull; ${escapeHtml(target.intent)}</div>
                            </div>
                            <div class="ct-pill-group">
                                <button type="button" class="ct-btn-pill ${sig === "spark" ? "is-selected" : ""}" data-target="${target.id}" data-sig="spark">Spark</button>
                                <button type="button" class="ct-btn-pill ${sig === "friend" ? "is-selected" : ""}" data-target="${target.id}" data-sig="friend">Friend</button>
                                <button type="button" class="ct-btn-pill ${sig === "pass" ? "is-selected" : ""}" data-target="${target.id}" data-sig="pass">Pass</button>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>

            <div>
                <h3 style="font-family:var(--ct-display); font-size:1.18rem; margin:0 0 0.6rem;">Mutual Spark Matches (72h Expiring Chat + DC Spot)</h3>
                ${results.sparks.length === 0
                    ? `<p style="font-size:0.9rem; color:var(--ct-muted); margin-bottom:1rem;">No mutual Sparks computed yet—click <strong>Auto-Simulate Full Room Votes</strong> above or cast matching Spark votes from two guests.</p>`
                    : results.sparks.map((m) => `
                        <div class="match-card spark-card">
                            <strong>${escapeHtml(m.a.name)} &harr; ${escapeHtml(m.b.name)}</strong>
                            <span style="font-size:0.78rem; color:var(--ct-highlight-ink); font-weight:700; margin-left:0.4rem;">(${m.score}% hidden compatibility)</span>
                            <div style="font-size:0.86rem; margin-top:0.25rem;">
                                <strong>Auto-Loaded DC Date Nudge:</strong> ${escapeHtml(m.dateSpot)}
                            </div>
                        </div>
                    `).join("")}

                <h3 style="font-family:var(--ct-display); font-size:1.18rem; margin:1.15rem 0 0.6rem;">Mutual Friend Connections (Optional Follow-Up Hang)</h3>
                ${results.friends.length === 0
                    ? `<p style="font-size:0.9rem; color:var(--ct-muted);">No mutual Friend connections yet.</p>`
                    : results.friends.map((m) => `
                        <div class="match-card">
                            <strong>${escapeHtml(m.a.name)} &amp; ${escapeHtml(m.b.name)}</strong>
                            <div style="font-size:0.84rem; color:var(--ct-muted); margin-top:0.2rem;">
                                Invited to an optional small-group Saturday morning DC coffee walk.
                            </div>
                        </div>
                    `).join("")}
            </div>
        </div>

        <div class="export-bar">
            <button type="button" id="copyReportBtn" class="ct-btn-primary">Copy Host Run-of-Show &amp; Match Report</button>
            <button type="button" id="downloadPilotBtn" class="ct-btn-secondary">Download Pilot JSON</button>
            <span id="matchCopyStatus" class="copy-status" aria-live="polite"></span>
        </div>
    `;

    container.querySelector("#autoVoteBtn").addEventListener("click", handlers.onAutoVote);
    container.querySelector("#resetSandboxBtn").addEventListener("click", handlers.onResetSandbox);
    container.querySelector("#voterSelect").addEventListener("change", (e) => handlers.onSelectVoter(e.target.value));

    container.querySelectorAll("[data-target]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onCastVote(voter.id, btn.dataset.target, btn.dataset.sig));
    });

    container.querySelector("#copyReportBtn").addEventListener("click", async () => {
        const lines = [
            `COMMON THREAD DC PILOT REPORT — ${pilot.event.title}`,
            "================================================================",
            `Venue: ${pilot.event.venue} (${pilot.event.neighborhood}) | ${pilot.event.dateLabel}`,
            `Roster: ${pilot.roster.length} verified guests | Rounds: ${pilot.schedule.rounds.length} x ${pilot.event.roundMinutes} min`,
            `Clustered Room Compatibility Average: ${pilot.schedule.roomAvg.toFixed(1)}%`,
            `Post-Date Activity: ${pilot.event.postActivity}`,
            "",
            `MUTUAL SPARK MATCHES (${results.sparks.length}):`,
            ...(results.sparks.length ? results.sparks.map((m) => `- ${m.a.name} <-> ${m.b.name} | Suggested DC Spot: ${m.dateSpot}`) : ["- None computed yet"]),
            "",
            `MUTUAL FRIEND CONNECTIONS (${results.friends.length}):`,
            ...(results.friends.length ? results.friends.map((m) => `- ${m.a.name} & ${m.b.name}`) : ["- None computed yet"]),
            "",
            `Room Conversion: ${results.connectedPct.toFixed(0)}% of attendees left with >=1 mutual connection.`
        ];
        await copyToClipboard(lines.join("\n"));
        const st = container.querySelector("#matchCopyStatus");
        st.textContent = "Copied Host Run-of-Show & Match Report!";
        setTimeout(() => { st.textContent = ""; }, 2600);
    });

    container.querySelector("#downloadPilotBtn").addEventListener("click", () => {
        downloadJson("common-thread-dc-pilot-export.json", {
            event: pilot.event,
            roster: pilot.roster,
            scheduleSummary: { rounds: pilot.schedule.rounds.length, roomAvg: pilot.schedule.roomAvg },
            mutualMatches: {
                sparks: results.sparks.map((m) => ({ a: m.a.name, b: m.b.name, dateSpot: m.dateSpot })),
                friends: results.friends.map((m) => ({ a: m.a.name, b: m.b.name }))
            }
        });
    });
}
