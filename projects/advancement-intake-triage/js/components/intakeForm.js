import { DELIVERABLE_TYPES, REQUIRED_ASSETS, INTAKE_PRESETS } from '../data/intakeData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderIntakeForm(container, state) {
    if (!container) return;

    const presetBtns = Object.values(INTAKE_PRESETS).map(p => `
        <button type="button" class="chip-btn" data-preset="${escapeHtml(p.id)}" aria-pressed="${state.presetId === p.id ? 'true' : 'false'}">${escapeHtml(p.label)}</button>
    `).join('');

    const typeBtns = Object.values(DELIVERABLE_TYPES).map(t => `
        <button type="button" class="chip-btn" data-dtype="${escapeHtml(t.id)}" aria-pressed="${state.deliverableType === t.id ? 'true' : 'false'}">
            ${escapeHtml(t.label)} (${t.standardDays}d SLA)
        </button>
    `).join('');

    const activeType = DELIVERABLE_TYPES[state.deliverableType] || DELIVERABLE_TYPES.landingPage;
    const visibleAssets = REQUIRED_ASSETS.filter(a => a.id !== 'givingUrl' || activeType.needsGivingUrl);

    const assetsHtml = visibleAssets.map(a => `
        <label class="asset-toggle">
            <input type="checkbox" data-asset="${escapeHtml(a.id)}" ${state.assets[a.id] ? 'checked' : ''}>
            <span>${escapeHtml(a.label)}</span>
        </label>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="intakeFormHeading" class="panel-title">1. Incoming Web Request Details</h2>
            <button type="button" class="btn-ghost" data-action="reset-intake">Reset Sample</button>
        </div>

        <div class="preset-strip" role="group" aria-label="Common Advancement request presets">
            ${presetBtns}
        </div>

        <div class="two-col">
            <div>
                <label class="field-label" for="reqTitle">Project / Request Title</label>
                <input id="reqTitle" class="field-input" data-field="projectTitle" value="${escapeHtml(state.projectTitle)}">
            </div>
            <div>
                <label class="field-label" for="reqName">Internal Requester &amp; Unit</label>
                <input id="reqName" class="field-input" data-field="requester" value="${escapeHtml(state.requester)}">
            </div>
        </div>

        <div class="field-group">
            <span class="field-label">Deliverable Size &amp; Standard Turnaround</span>
            <div class="type-chips" role="group" aria-label="Deliverable type">
                ${typeBtns}
            </div>
        </div>

        <div class="field-group">
            <div class="slider-head">
                <label for="daysRange">Business Days Until Requested Launch</label>
                <span id="daysVal" style="color:var(--accent);">${state.daysRequested} business day${state.daysRequested === 1 ? '' : 's'}</span>
            </div>
            <input type="range" id="daysRange" min="1" max="15" step="1" value="${state.daysRequested}">
        </div>

        <div class="assets-box">
            <span class="field-label" style="margin-bottom:0;">Asset Readiness Check (Check What Requester Actually Attached)</span>
            <div class="assets-list">
                ${assetsHtml}
            </div>
        </div>
    `;
}
