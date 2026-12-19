import { THEMES, getThemeById } from "../data/themes.js";
import { escapeHtml } from "../utils/helpers.js";

export function renderThemeBar(container, state, handlers) {
    const current = getThemeById(state.theme);

    container.innerHTML = `
        <div class="theme-studio-inner">
            <div class="theme-studio-meta">
                <span class="theme-studio-label">Theme Preview Studio</span>
                <span class="theme-studio-desc"><strong>${escapeHtml(current.name)}</strong> &mdash; ${escapeHtml(current.tagline)}</span>
            </div>
            <div class="theme-studio-controls" role="group" aria-label="Switch Common Thread theme">
                ${THEMES.map((t) => `
                    <button type="button"
                        class="theme-chip-btn ${t.id === state.theme && !state.compareMode ? "is-active" : ""}"
                        data-theme-pick="${t.id}"
                        aria-pressed="${t.id === state.theme && !state.compareMode}">
                        <span class="theme-swatches" aria-hidden="true">
                            ${t.swatches.slice(1, 4).map((hex) => `<i style="background:${hex};"></i>`).join("")}
                        </span>
                        <span>${escapeHtml(t.shortName)}</span>
                    </button>
                `).join("")}
                <button type="button"
                    id="toggleCompareThemesBtn"
                    class="theme-compare-btn ${state.compareMode ? "is-active" : ""}"
                    aria-pressed="${state.compareMode}">
                    ${state.compareMode ? "← Back to Live App" : "Compare All 4 Side-by-Side"}
                </button>
            </div>
        </div>
    `;

    container.querySelectorAll("[data-theme-pick]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onSelectTheme(btn.dataset.themePick));
    });
    container.querySelector("#toggleCompareThemesBtn").addEventListener("click", handlers.onToggleCompare);
}

export function renderCompareAllView(container, state, handlers) {
    container.innerHTML = `
        <div class="compare-studio-wrap">
            <div class="compare-studio-head">
                <div>
                    <span class="onboard-kicker">4 Original Visual Identities &bull; Zero 222 Overlap</span>
                    <h2 class="onboard-title" style="margin-bottom:0.25rem;">Compare All 4 Common Thread Themes Side-by-Side</h2>
                    <p class="onboard-sub" style="margin-bottom:0;">
                        Each theme changes the palette, typography, welcome hero layout, door boarding pass, and live evening round atmosphere. Click any card to test the full working app in that look.
                    </p>
                </div>
            </div>

            <div class="compare-grid-2x2">
                ${THEMES.map((t) => `
                    <article class="compare-tile ct-preview-${t.id} ${state.theme === t.id ? "is-current" : ""}">
                        <div class="compare-tile-top">
                            <div>
                                <span class="compare-kicker">${escapeHtml(t.fontLabel)}</span>
                                <h3>${escapeHtml(t.name)}</h3>
                            </div>
                            <div class="compare-swatch-row" aria-label="Color palette">
                                ${t.swatches.map((hex) => `<span class="compare-swatch" style="background:${hex};" title="${hex}"></span>`).join("")}
                            </div>
                        </div>

                        <!-- Live Mini Specimen Preview -->
                        <div class="mini-specimen mini-${t.id}">
                            <div class="mini-hero-box">
                                <span class="mini-badge">${escapeHtml(t.heroBadge)}</span>
                                <div class="mini-headline">
                                    ${t.id === "loom" ? "Thursday in Adams Morgan: 16 verified locals, 3 shared threads per round."
                                    : t.id === "riso" ? "THU 7PM • ADAMS MORGAN • 16 LOCALS • TEAM TRIVIA"
                                    : t.id === "matchbook" ? "THURSDAY SPECIALS — 16 Locals • Adams Morgan • Trivia After"
                                    : "Golden Hour in Adams Morgan — 16 locals, 8 chats & patio trivia."}
                                </div>
                            </div>
                            <div class="mini-round-box">
                                <span class="mini-round-tag">Round 3 • Maya (Mount Pleasant)</span>
                                <div class="mini-prompt">1. You both guard slow weekend coffee mornings.</div>
                                <div class="mini-tags">
                                    <span class="mini-pill-a">${escapeHtml(t.sparkLabel)}</span>
                                    <span class="mini-pill-b">${escapeHtml(t.friendLabel)}</span>
                                </div>
                            </div>
                        </div>

                        <p class="compare-note"><strong>Inspiration:</strong> ${escapeHtml(t.inspiration)}</p>
                        <p class="compare-note"><strong>Signature UI:</strong> ${escapeHtml(t.signatureDetail)}</p>

                        <div class="compare-actions">
                            <button type="button" class="compare-launch-btn" data-launch-theme="${t.id}">
                                ${state.theme === t.id ? "Currently Active — Test Full App →" : `Test Full App in ${escapeHtml(t.shortName)} →`}
                            </button>
                            <button type="button" class="compare-copy-btn" data-copy-theme="${t.id}" title="Copy pure standalone app link in this theme">
                                Copy Link
                            </button>
                        </div>
                    </article>
                `).join("")}
            </div>
        </div>
    `;

    container.querySelectorAll("[data-launch-theme]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onLaunchTheme(btn.dataset.launchTheme));
    });
    container.querySelectorAll("[data-copy-theme]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            await handlers.onCopyThemeLink(btn.dataset.copyTheme);
            const orig = btn.textContent;
            btn.textContent = "Copied ✓";
            setTimeout(() => { btn.textContent = orig; }, 1800);
        });
    });
}
