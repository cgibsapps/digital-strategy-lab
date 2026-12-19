import { COMPETITORS, COMPARISON_ROWS } from "../data/blueprintData.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderLandscapeCompare(container, state, onSelectCompetitor) {
    const active = COMPETITORS[state.selectedCompetitor] || COMPETITORS.mystery;

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Section 1 &bull; Category Teardown</span>
                <h2 id="landscapeHeading">How Common Thread Fixes the Dating Landscape</h2>
                <p>Click any existing model to compare its core friction point against Common Thread&rsquo;s warm, peer-blind pool format.</p>
            </div>
            <div class="ct-pill-group" role="group" aria-label="Select competitor to highlight">
                ${Object.values(COMPETITORS).map((c) => `
                    <button type="button"
                        class="ct-btn-pill ${c.id === active.id ? "is-selected" : ""}"
                        data-comp="${c.id}"
                        aria-pressed="${c.id === active.id}">
                        ${escapeHtml(c.label)}
                    </button>
                `).join("")}
            </div>
        </div>

        <div class="compare-callout">
            <div class="callout-box is-old">
                <span class="callout-label">Where ${escapeHtml(active.label)} Breaks Down</span>
                <h3>${escapeHtml(active.failureHeadline)}</h3>
                <p>${escapeHtml(active.failureBody)}</p>
            </div>
            <div class="callout-box is-ct">
                <span class="callout-label">Common Thread&rsquo;s Down-to-Earth Answer</span>
                <h3>${escapeHtml(active.ctFixHeadline)}</h3>
                <p>${escapeHtml(active.ctFixBody)}</p>
            </div>
        </div>

        <div class="table-scroll">
            <table class="ct-table">
                <thead>
                    <tr>
                        <th scope="col">Experience Layer</th>
                        <th scope="col" class="${active.id === "swipe" ? "col-highlight" : ""}">Swipe Apps</th>
                        <th scope="col" class="${active.id === "speed" ? "col-highlight" : ""}">Blind Speed Dating</th>
                        <th scope="col" class="${active.id === "mystery" ? "col-highlight" : ""}">Mystery Clubs (222)</th>
                        <th scope="col" class="col-ct">Common Thread (DC)</th>
                    </tr>
                </thead>
                <tbody>
                    ${COMPARISON_ROWS.map((row) => `
                        <tr>
                            <th scope="row">${escapeHtml(row.dimension)}</th>
                            <td class="${active.id === "swipe" ? "col-highlight" : ""}">${escapeHtml(row.swipe)}</td>
                            <td class="${active.id === "speed" ? "col-highlight" : ""}">${escapeHtml(row.speed)}</td>
                            <td class="${active.id === "mystery" ? "col-highlight" : ""}">${escapeHtml(row.mystery)}</td>
                            <td class="col-ct">${escapeHtml(row.ct)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    container.querySelectorAll("[data-comp]").forEach((btn) => {
        btn.addEventListener("click", () => onSelectCompetitor(btn.dataset.comp));
    });
}
