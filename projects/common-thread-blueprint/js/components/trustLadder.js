import { TRUST_LAYERS } from "../data/blueprintData.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderTrustLadder(container, state, onSelectTrust) {
    const active = TRUST_LAYERS.find((t) => t.id === state.selectedTrust) || TRUST_LAYERS[1];

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Section 3 &bull; Trust &amp; Safety Architecture</span>
                <h2 id="trustHeading">Peer-Blind, Platform-Verified Trust Ladder</h2>
                <p>How Common Thread keeps attendees photo-blind to one another while verifying every single person in the room is a real, accountable human.</p>
            </div>
        </div>

        <div class="trust-grid" role="tablist" aria-label="Verification layers">
            ${TRUST_LAYERS.map((layer) => `
                <button type="button"
                    role="tab"
                    class="trust-step-btn ${layer.id === active.id ? "is-selected" : ""}"
                    data-trust="${layer.id}"
                    aria-selected="${layer.id === active.id}">
                    <span class="trust-num">${escapeHtml(layer.step)}</span>
                    <span class="trust-name">${escapeHtml(layer.name)}</span>
                </button>
            `).join("")}
        </div>

        <div class="trust-detail-grid" aria-live="polite">
            <div class="trust-col">
                <h4>What Other Attendees See</h4>
                <p>${escapeHtml(active.peerView)}</p>
            </div>
            <div class="trust-col">
                <h4>What Common Thread Verifies</h4>
                <p>${escapeHtml(active.platformCheck)}</p>
            </div>
            <div class="trust-col">
                <h4>Privacy &amp; Data Hygiene Rule</h4>
                <p>${escapeHtml(active.privacyPolicy)}</p>
            </div>
        </div>
    `;

    container.querySelectorAll("[data-trust]").forEach((btn) => {
        btn.addEventListener("click", () => onSelectTrust(btn.dataset.trust));
    });
}
