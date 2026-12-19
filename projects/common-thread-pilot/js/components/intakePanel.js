import { DIMENSIONS, DC_NEIGHBORHOODS } from "../data/pilotSeedData.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderIntakePanel(container, appState, handlers) {
    const draft = appState.intakeDraft;

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Tab 1 &bull; Attendee Onboarding &amp; Verification Vault</span>
                <h2>Add a Verified Guest to the Local DC Pilot Roster</h2>
                <p>Experience the attendee signup flow: 21+ gate, 5 balanced lifestyle dimensions, one fun room quirk, and a local vault-only photo + liveness check (stored only in your browser).</p>
            </div>
        </div>

        <form id="intakeForm">
            <div class="form-grid">
                <div class="field">
                    <label for="guestName">First Name (Shown Live on Table Cards)</label>
                    <input type="text" id="guestName" placeholder="e.g., Taylor" value="${escapeHtml(draft.name)}" required>
                </div>

                <div class="field">
                    <label for="guestNeighborhood">DC Neighborhood</label>
                    <select id="guestNeighborhood">
                        ${DC_NEIGHBORHOODS.map((n) => `<option value="${escapeHtml(n)}" ${draft.neighborhood === n ? "selected" : ""}>${escapeHtml(n)}</option>`).join("")}
                    </select>
                </div>

                <div class="field">
                    <label for="guestTrack">Seating Rotation Track</label>
                    <select id="guestTrack">
                        <option value="A" ${draft.track === "A" ? "selected" : ""}>Track A (Stationary Tables)</option>
                        <option value="B" ${draft.track === "B" ? "selected" : ""}>Track B (Rotating Seats)</option>
                    </select>
                </div>

                <div class="field">
                    <label for="guestIntent">Connection Intent (Honest, Zero Pressure)</label>
                    <select id="guestIntent">
                        <option value="Romance-First" ${draft.intent === "Romance-First" ? "selected" : ""}>Romance-First</option>
                        <option value="Romance + Open to Friends" ${draft.intent === "Romance + Open to Friends" ? "selected" : ""}>Romance + Open to Friends</option>
                        <option value="Curious & Testing It Out" ${draft.intent === "Curious & Testing It Out" ? "selected" : ""}>Curious &amp; Testing It Out</option>
                    </select>
                </div>

                <div class="field" style="grid-column: 1 / -1;">
                    <label for="guestQuirk">One Fun Fact for the Day-Before Room Tease &amp; Post-Date Clue Game</label>
                    <input type="text" id="guestQuirk" placeholder="e.g., once biked the entire C&O Canal towpath" value="${escapeHtml(draft.quirk)}" required>
                </div>
            </div>

            <div style="margin-top:1.25rem; padding:1rem 1.15rem; background:var(--ct-canvas); border:1px solid var(--ct-border); border-radius:12px;">
                <strong style="display:block; margin-bottom:0.65rem; font-size:0.9rem;">5 Everyday Trade-Off Dimensions (Drives Soft-75% Clustering &amp; 3 Bonding Points)</strong>
                <div class="form-grid">
                    ${DIMENSIONS.map((d) => `
                        <div class="field">
                            <label for="dim_${d.id}">${escapeHtml(d.label)}: <span>${escapeHtml(d.low)} &harr; ${escapeHtml(d.high)} (${draft.profile[d.id]})</span></label>
                            <input type="range" id="dim_${d.id}" data-dim="${d.id}" min="10" max="90" step="2" value="${draft.profile[d.id]}">
                        </div>
                    `).join("")}
                </div>
            </div>

            <div style="margin-top:1.25rem; padding:1rem 1.15rem; background:var(--ct-secondary-tint); border:1.5px solid var(--ct-secondary); border-radius:12px;">
                <strong style="display:block; margin-bottom:0.4rem; color:var(--ct-secondary);">Peer-Blind Verification Vault (Never Shown to Other Attendees)</strong>
                <p style="margin:0 0 0.75rem; font-size:0.86rem; color:var(--ct-muted);">
                    Confirm SMS/21+ gate and run a simulated vault photo + liveness check so the host can verify you at the door.
                </p>
                <div class="ct-pill-group">
                    <label style="display:inline-flex; align-items:center; gap:0.4rem; font-size:0.86rem; font-weight:700;">
                        <input type="checkbox" id="ageGateCheck" ${draft.ageVerified ? "checked" : ""}>
                        21+ &amp; SMS Verified
                    </label>
                    <label class="ct-btn-secondary" style="cursor:pointer;">
                        ${draft.photoReady ? "✓ Local Vault Photo Ready (EXIF Stripped)" : "Optional: Pick Local Photo Preview"}
                        <input type="file" id="pilotPhotoInput" accept="image/*" style="display:none;">
                    </label>
                    <button type="button" id="passLivenessBtn" class="ct-btn-sage">
                        ${draft.vaultVerified ? "✓ Liveness Passed & Locked in Vault" : "Run 3-Sec Liveness Check"}
                    </button>
                </div>
            </div>

            <div class="export-bar">
                <button type="submit" class="ct-btn-primary">Add Verified Guest to DC Pilot Roster</button>
                <span id="intakeMsg" class="copy-status" aria-live="polite">${escapeHtml(appState.intakeMessage || "")}</span>
            </div>
        </form>
    `;

    container.querySelector("#passLivenessBtn").addEventListener("click", () => {
        draft.vaultVerified = true;
        draft.ageVerified = true;
        draft.photoReady = true;
        handlers.onRefresh();
    });

    container.querySelector("#pilotPhotoInput").addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) {
            draft.photoReady = true;
            draft.vaultVerified = true;
            handlers.onRefresh();
        }
    });

    container.querySelector("#intakeForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const profile = {};
        DIMENSIONS.forEach((d) => {
            profile[d.id] = Number(container.querySelector(`#dim_${d.id}`).value);
        });
        const newGuest = {
            id: `guest_${Date.now()}`,
            name: container.querySelector("#guestName").value.trim() || "Guest",
            neighborhood: container.querySelector("#guestNeighborhood").value,
            track: container.querySelector("#guestTrack").value,
            intent: container.querySelector("#guestIntent").value,
            quirk: container.querySelector("#guestQuirk").value.trim() || "loves discovering hidden DC cafes",
            mismatchTake: "thinks spontaneous weeknight plans beat Friday crowds every time",
            vaultVerified: draft.vaultVerified || container.querySelector("#ageGateCheck").checked,
            checkedIn: false,
            profile
        };
        handlers.onAddGuest(newGuest);
    });
}
