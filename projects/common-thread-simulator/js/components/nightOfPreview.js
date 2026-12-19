import { generateBondingPoints, simulateMorningReveal } from "../services/matchingEngine.js";
import { escapeHtml, copyToClipboard, downloadJson } from "../utils/helpers.js";

export function renderNightOfPreview(container, state, userProfile, sim, handlers) {
    const partners = sim.clusteredPartners;
    const selected = partners.find((p) => p.id === state.selectedPartnerId) || partners[0];
    const bondingPoints = generateBondingPoints(userProfile, selected);
    const roundIdx = partners.findIndex((p) => p.id === selected.id) + 1;
    const currentVote = state.votes[selected.id] || null;

    // 3 pool-wide pre-event teasers from actual clustered pool
    const teasers = partners.slice(0, 3).map((p) => `Someone in tonight's room ${p.quirk}.`);

    // Post-date mystery clue card tied to partner #2 (or #1)
    const mysteryTarget = partners[Math.min(2, partners.length - 1)];
    const clueGuessResult = state.clueGuessId
        ? (state.clueGuessId === mysteryTarget.id
            ? `Spot on! That clue belongs to ${mysteryTarget.name} (${mysteryTarget.neighborhood}). Easy excuse to walk over and say hi at the trivia table.`
            : `Not quite! That one wasn't ${partners.find((x) => x.id === state.clueGuessId)?.name || "them"}. Try another neighbor from your rounds.`)
        : "";

    const votedCount = Object.keys(state.votes).length;
    const reveal = state.showReveal ? simulateMorningReveal(userProfile, partners, state.votes) : null;

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Step 4 &bull; Night-Of Cards, Clue Game &amp; Next-Morning Reveal</span>
                <h2 id="nightHeading">Step Inside Your Clustered DC Room</h2>
                <p>Click any person in your ${sim.rounds}-round lineup to preview their live 3-point card (scores hidden by default), test the post-date mystery clue, and cast private next-morning votes.</p>
            </div>
            <label style="display:inline-flex; align-items:center; gap:0.45rem; font-size:0.84rem; font-weight:700; cursor:pointer;">
                <input type="checkbox" id="peekScoreToggle" ${state.peekScore ? "checked" : ""}>
                Peek Behind the Curtain (Show Hidden Score)
            </label>
        </div>

        <div class="tease-banner">
            <h3>Day-Before Pool Tease (Sent 24h Ahead, Zero Homework)</h3>
            <ul class="tease-list">
                ${teasers.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
            </ul>
        </div>

        <div class="night-grid">
            <div>
                <strong style="display:block; font-size:0.86rem; text-transform:uppercase; letter-spacing:0.04em; color:var(--ct-muted); margin-bottom:0.55rem;">
                    Your ${sim.rounds} One-on-One Rounds (Photo-Blind Until Walk-In)
                </strong>
                <div class="roster-list">
                    ${partners.map((p, idx) => {
                        const v = state.votes[p.id];
                        return `
                            <button type="button" class="person-tile ${p.id === selected.id ? "is-active" : ""}" data-partner="${p.id}">
                                <div class="person-name">
                                    <span>R${idx + 1}: ${escapeHtml(p.name)}</span>
                                    ${v ? `<span class="vote-badge ${v}">${v}</span>` : (state.peekScore ? `<span class="vote-badge friend">${p.scoreWithUser}%</span>` : "")}
                                </div>
                                <div class="person-meta">${escapeHtml(p.neighborhood)} &bull; ${escapeHtml(p.intent)}</div>
                            </button>
                        `;
                    }).join("")}
                </div>
            </div>

            <div class="date-card" aria-live="polite">
                <div class="date-card-top">
                    <span class="ct-step-tag" style="margin:0;">Round ${roundIdx} of ${sim.rounds} &bull; Table ${roundIdx} &bull; ${sim.poolSize === 16 ? "6:00" : "5:00"} Timer</span>
                    <span class="ct-pill-note">
                        ${state.peekScore ? `Hidden Score: ${selected.scoreWithUser}% Match` : "Score Hidden Live"}
                    </span>
                </div>
                <h3 style="font-family:var(--ct-serif); font-size:1.35rem; margin:0 0 0.25rem;">Say hi to ${escapeHtml(selected.name)}</h3>
                <p style="margin:0; font-size:0.86rem; color:var(--ct-muted);">${escapeHtml(selected.neighborhood)} &bull; ${escapeHtml(selected.intent)}</p>

                <strong style="display:block; font-size:0.82rem; text-transform:uppercase; letter-spacing:0.04em; color:var(--ct-sage); margin-top:0.95rem;">
                    3 App-Curated Bonding Points (Skip &ldquo;What do you do?&rdquo;)
                </strong>
                <ul class="bonding-list">
                    ${bondingPoints.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
                </ul>

                <div class="vote-row">
                    <span style="font-size:0.82rem; font-weight:700; color:var(--ct-muted); align-self:center; margin-right:0.25rem;">Next-Morning Private Pick:</span>
                    <button type="button" class="ct-btn-pill ${currentVote === "spark" ? "is-selected" : ""}" data-vote="spark">Spark (Romantic)</button>
                    <button type="button" class="ct-btn-pill ${currentVote === "friend" ? "is-selected" : ""}" data-vote="friend">Friend (Platonic)</button>
                    <button type="button" class="ct-btn-pill ${currentVote === "pass" ? "is-selected" : ""}" data-vote="pass">Pass</button>
                </div>
            </div>
        </div>

        <div class="clue-card">
            <span class="ct-step-tag">Post-Date Group Activity Bonus &bull; Mystery Clue Game</span>
            <p style="margin:0.25rem 0 0.75rem; font-size:0.93rem;">
                <strong>Unlocked at the Trivia / Wine-Bar Hangout:</strong> Find the person in tonight&rsquo;s room who <em>${escapeHtml(mysteryTarget.quirk)}</em>, and also <em>${escapeHtml(mysteryTarget.mismatchTake)}</em>!
            </p>
            <div class="ct-pill-group">
                ${partners.slice(0, 6).map((p) => `
                    <button type="button" class="ct-btn-pill ${state.clueGuessId === p.id ? "is-selected" : ""}" data-guess="${p.id}">
                        Is it ${escapeHtml(p.name)}?
                    </button>
                `).join("")}
            </div>
            ${clueGuessResult ? `<p style="margin:0.65rem 0 0; font-size:0.88rem; font-weight:700; color:var(--ct-sage);">${escapeHtml(clueGuessResult)}</p>` : ""}
        </div>

        <div class="export-bar">
            <button type="button" id="simulateRevealBtn" class="ct-btn-primary">
                Simulate Next-Morning Reveal (${votedCount} vote${votedCount === 1 ? "" : "s"} cast)
            </button>
            <button type="button" id="copySimSummaryBtn" class="ct-btn-secondary">Copy Pool Simulation Summary</button>
            <button type="button" id="downloadSimJsonBtn" class="ct-btn-secondary">Download Simulation JSON</button>
            <span id="simCopyStatus" class="copy-status" aria-live="polite"></span>
        </div>

        ${reveal ? `
            <div class="reveal-box" aria-live="polite">
                <h3 style="font-family:var(--ct-serif); margin:0 0 0.35rem;">Friday 9:00 AM &bull; Private Mutual Match Reveal</h3>
                <p style="margin:0 0 0.75rem; font-size:0.9rem; color:var(--ct-muted);">
                    Double-opt-in only, so nobody ever sees an unrequited pick. Mutual Sparks unlock a 72-hour chat with a tailored DC spot.
                </p>
                ${reveal.sparks.length === 0 && reveal.friends.length === 0
                    ? `<p style="margin:0; font-weight:700;">Mark at least one person as <strong>Spark</strong> or <strong>Friend</strong> above (or try a couple more picks) to see mutual next-morning connections!</p>`
                    : `
                        ${reveal.sparks.map((m) => `
                            <div class="match-item">
                                <strong>Mutual Spark with ${escapeHtml(m.partner.name)} (${escapeHtml(m.partner.neighborhood)})</strong>
                                <div style="font-size:0.88rem; color:var(--ct-muted); margin-top:0.2rem;">
                                    72h Chat Unlocked &bull; Suggested DC Date Nudge: <em>${escapeHtml(m.dateIdea)}</em>
                                </div>
                            </div>
                        `).join("")}
                        ${reveal.friends.map((m) => `
                            <div class="match-item">
                                <strong>Mutual Friend with ${escapeHtml(m.partner.name)} (${escapeHtml(m.partner.neighborhood)})</strong>
                                <div style="font-size:0.88rem; color:var(--ct-muted); margin-top:0.2rem;">
                                    ${escapeHtml(m.groupIdea)}
                                </div>
                            </div>
                        `).join("")}
                    `}
            </div>
        ` : ""}
    `;

    container.querySelector("#peekScoreToggle").addEventListener("change", (e) => handlers.onTogglePeek(e.target.checked));
    container.querySelectorAll("[data-partner]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onSelectPartner(btn.dataset.partner));
    });
    container.querySelectorAll("[data-vote]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onVote(selected.id, btn.dataset.vote));
    });
    container.querySelectorAll("[data-guess]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onGuessClue(btn.dataset.guess));
    });
    container.querySelector("#simulateRevealBtn").addEventListener("click", handlers.onSimulateReveal);

    container.querySelector("#copySimSummaryBtn").addEventListener("click", async () => {
        const text = [
            "COMMON THREAD: DC COMPATIBILITY POOL SIMULATION SUMMARY",
            "========================================================",
            `Pool Size: ${sim.poolSize} attendees (${sim.rounds} one-on-one rounds)`,
            `Random Room Average: ${sim.randomStats.avg.toFixed(1)}% (min ${sim.randomStats.min}%, >=75%: ${sim.randomStats.above75}/${sim.rounds})`,
            `Common Thread Soft-75% Cluster Avg: ${sim.clusteredStats.avg.toFixed(1)}% (min ${sim.clusteredStats.min}%, >=75%: ${sim.clusteredStats.above75}/${sim.rounds})`,
            `Compatibility Lift Over Random Seating: +${(sim.clusteredStats.avg - sim.randomStats.avg).toFixed(1)} points`,
            "",
            "Day-Before Room Teasers:",
            ...teasers.map((t) => `- ${t}`),
            "",
            `Sample Bonding Points with ${selected.name} (${selected.neighborhood}):`,
            ...bondingPoints.map((pt, i) => `${i + 1}. ${pt}`)
        ].join("\n");
        await copyToClipboard(text);
        const st = container.querySelector("#simCopyStatus");
        st.textContent = "Copied Simulation Summary!";
        setTimeout(() => { st.textContent = ""; }, 2600);
    });

    container.querySelector("#downloadSimJsonBtn").addEventListener("click", () => {
        downloadJson("common-thread-pool-simulation.json", {
            userProfile,
            poolSize: sim.poolSize,
            randomStats: sim.randomStats,
            clusteredStats: sim.clusteredStats,
            clusteredPartners: partners.map(({ id, name, neighborhood, intent, scoreWithUser }) => ({ id, name, neighborhood, intent, scoreWithUser })),
            votes: state.votes
        });
    });
}
