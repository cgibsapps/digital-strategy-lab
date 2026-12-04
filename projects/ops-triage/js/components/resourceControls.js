import { escapeHtml } from '../utils/helpers.js';

export function renderResourceControls(container, { scenarios, activeScenario, state }) {
    container.innerHTML = `
        <div class="control-top-bar">
            <div>
                <span class="control-label">1. Select Institutional Crunch Scenario</span>
                <div class="scenario-pills" role="group" aria-label="Select institutional scenario">
                    ${Object.values(scenarios).map(sc => `
                        <button
                            type="button"
                            class="scenario-btn"
                            data-scenario="${escapeHtml(sc.id)}"
                            aria-pressed="${sc.id === activeScenario.id ? 'true' : 'false'}"
                        >${escapeHtml(sc.title)}</button>
                    `).join('')}
                </div>
            </div>

            <div class="deck-actions">
                <button type="button" class="btn-ghost" data-action="auto-balance">Auto-Balance Sprint</button>
                <button type="button" class="btn-ghost" data-action="reset-scenario">Reset Raw Intake</button>
            </div>
        </div>

        <div class="scenario-context-banner">
            <strong>Incoming Situation:</strong> ${escapeHtml(activeScenario.context)}
        </div>

        <div class="controls-grid">
            <div class="slider-card">
                <div class="slider-header">
                    <label for="internalHoursSlider" class="slider-title">Core Team Capacity</label>
                    <span class="slider-value" id="internalHoursVal">${state.internalHours} hrs/wk</span>
                </div>
                <input
                    type="range"
                    id="internalHoursSlider"
                    class="range-input"
                    min="60"
                    max="160"
                    step="5"
                    value="${state.internalHours}"
                >
                <span class="slider-hint">Internal writers, web/CMS producers &amp; coordinators</span>
            </div>

            <div class="slider-card">
                <div class="slider-header">
                    <label for="freelanceHoursSlider" class="slider-title">Freelance &amp; Vendor Pool</label>
                    <span class="slider-value" id="freelanceHoursVal">${state.freelanceHours} hrs/wk</span>
                </div>
                <input
                    type="range"
                    id="freelanceHoursSlider"
                    class="range-input"
                    min="0"
                    max="80"
                    step="5"
                    value="${state.freelanceHours}"
                >
                <span class="slider-hint">Vetted freelance writers, designers &amp; video editors</span>
            </div>

            <div class="toggle-card">
                <div class="toggle-row">
                    <div>
                        <span class="toggle-title">Legal &amp; Compliance Buffer</span>
                        <span class="toggle-desc">Reserves internal hours for General Counsel / sponsor sign-off before launch.</span>
                    </div>
                    <button
                        type="button"
                        class="buffer-toggle-btn"
                        data-toggle="legalBuffer"
                        aria-pressed="${state.legalBuffer ? 'true' : 'false'}"
                    >${state.legalBuffer ? 'Protected' : 'Bypassed'}</button>
                </div>
            </div>

            <div class="toggle-card">
                <div class="toggle-row">
                    <div>
                        <span class="toggle-title">Editorial &amp; WCAG QA Buffer</span>
                        <span class="toggle-desc">Protects copyediting, brand voice, and Section 508 / WCAG accessibility checks.</span>
                    </div>
                    <button
                        type="button"
                        class="buffer-toggle-btn"
                        data-toggle="qaBuffer"
                        aria-pressed="${state.qaBuffer ? 'true' : 'false'}"
                    >${state.qaBuffer ? 'Protected' : 'Bypassed'}</button>
                </div>
            </div>
        </div>
    `;
}