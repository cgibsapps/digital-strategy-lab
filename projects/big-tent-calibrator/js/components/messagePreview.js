import { escapeHtml } from '../utils/helpers.js';

export function renderMessagePreview({ funnelEl, previewEl }, { funnelStages, channelMeta, personaObj, execution }) {
    funnelEl.innerHTML = funnelStages.map(stage => `
        <div class="funnel-step ${stage.id === execution.funnel ? 'active' : ''}">
            ${escapeHtml(stage.label)}
        </div>
    `).join('');

    const subjectBlock = execution.subject
        ? `<div class="preview-subject"><strong>Inbox Line:</strong> ${escapeHtml(execution.subject.replace(/^Subject:\s*/i, ''))}</div>`
        : '';

    previewEl.innerHTML = `
        <div class="preview-chrome">
            <span class="channel-pill">${escapeHtml(channelMeta.label)} &bull; ${escapeHtml(channelMeta.formatLabel)}</span>
            <span>Target: <strong>${escapeHtml(personaObj.name)}</strong></span>
        </div>
        <div class="preview-body">
            <span class="preview-kicker">${escapeHtml(execution.kicker)}</span>
            ${subjectBlock}
            <h3 class="preview-headline">${escapeHtml(execution.headline)}</h3>
            <p class="preview-copy">${escapeHtml(execution.copy)}</p>
            <div class="preview-cta-row">
                <span class="preview-cta-btn">${escapeHtml(execution.cta)}</span>
                <span class="preview-kpi">Primary KPI: <strong>${escapeHtml(execution.kpi)}</strong></span>
            </div>
        </div>
    `;
}