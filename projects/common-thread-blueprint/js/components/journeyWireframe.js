import { JOURNEY_STAGES } from "../data/blueprintData.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderJourneyWireframe(container, state, onSelectStage) {
    const stage = JOURNEY_STAGES.find((s) => s.id === state.selectedStage) || JOURNEY_STAGES[0];

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Section 2 &bull; Interactive Experience Wireframe</span>
                <h2 id="wireframeHeading">Walk Through a Full Common Thread Night (5 Stages)</h2>
                <p>Click any stage below to inspect the attendee phone screen alongside the behavioral research and anti-mystery tone rules behind it.</p>
            </div>
        </div>

        <div class="ct-pill-group" role="tablist" aria-label="Attendee journey stages">
            ${JOURNEY_STAGES.map((s) => `
                <button type="button"
                    role="tab"
                    class="ct-btn-pill ${s.id === stage.id ? "is-selected" : ""}"
                    data-stage="${s.id}"
                    aria-selected="${s.id === stage.id}">
                    ${escapeHtml(s.step)}: ${escapeHtml(s.label)}
                </button>
            `).join("")}
        </div>

        <div class="wireframe-layout">
            <div class="phone-frame" aria-label="Mobile screen preview for ${escapeHtml(stage.label)}">
                <div class="phone-notch" aria-hidden="true"></div>
                <div class="phone-screen">
                    <div class="phone-topbar">
                        <span>${escapeHtml(stage.phoneHeader)}</span>
                        <span>DC</span>
                    </div>
                    <h3 class="phone-title">${escapeHtml(stage.phoneTitle)}</h3>
                    <p class="phone-sub">${escapeHtml(stage.phoneSub)}</p>
                    ${stage.phoneBlocks.map((b) => `
                        <div class="phone-card ${escapeHtml(b.tone)}">
                            <strong>${escapeHtml(b.title)}</strong>
                            <div>${escapeHtml(b.body).replace(/\n/g, "<br>")}</div>
                        </div>
                    `).join("")}
                    <div class="phone-pill-row">
                        ${stage.chips.map((c) => `
                            <span class="phone-chip ${escapeHtml(c.cls)}">${escapeHtml(c.text)}</span>
                        `).join("")}
                    </div>
                </div>
            </div>

            <div class="rationale-stack">
                <div class="rationale-card">
                    <h3>Behavioral Science Rationale</h3>
                    <p>${escapeHtml(stage.research)}</p>
                </div>
                <div class="rationale-card">
                    <h3>Product &amp; UX Design Rule</h3>
                    <p>${escapeHtml(stage.uxRule)}</p>
                </div>
                <div class="rationale-card tone-check">
                    <h3>Anti-222 Tone Check (&ldquo;Warm, Not Mysterious&rdquo;)</h3>
                    <p>${escapeHtml(stage.toneCheck)}</p>
                </div>
                <div class="rationale-card">
                    <h3>Pilot Success Metric to Track</h3>
                    <p>${escapeHtml(stage.kpi)}</p>
                </div>
            </div>
        </div>
    `;

    container.querySelectorAll("[data-stage]").forEach((btn) => {
        btn.addEventListener("click", () => onSelectStage(btn.dataset.stage));
    });
}
