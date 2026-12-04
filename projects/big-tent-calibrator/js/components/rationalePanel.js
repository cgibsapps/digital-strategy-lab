import { escapeHtml } from '../utils/helpers.js';

export function renderRationalePanel(container, { themeObj, personaObj, channelMeta, execution, activeFunnel }) {
    container.innerHTML = `
        <div class="anchor-banner">
            <span class="anchor-label">Unifying "Big Tent" Brand Anchor</span>
            <p class="anchor-text">${escapeHtml(themeObj.sharedAnchor)}</p>
        </div>

        <div class="rationale-list">
            <div class="rationale-item">
                <h3>Core Emotional Hook</h3>
                <p>${escapeHtml(personaObj.emotionalHook)}</p>
            </div>
            <div class="rationale-item">
                <h3>Voice &amp; Tone Calibration</h3>
                <p>${escapeHtml(personaObj.tone)}</p>
            </div>
            <div class="rationale-item">
                <h3>Funnel Role (${escapeHtml(activeFunnel.label)})</h3>
                <p>Moves <strong>${escapeHtml(personaObj.name)}</strong> from passive awareness to measurable action via <strong>${escapeHtml(channelMeta.label)}</strong> using a low-friction next step (<em>${escapeHtml(execution.cta)}</em>).</p>
            </div>
        </div>

        <div class="guardrail-box">
            <strong>Editorial &amp; Brand Guardrail</strong>
            <span>${escapeHtml(personaObj.guardrail)}</span>
        </div>
    `;
}