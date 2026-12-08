import { SAAS_PRESETS, STRATEGY_MIXES } from '../data/presets.js';
import { escapeHtml, formatCurrency, formatNumber } from '../utils/helpers.js';

export function renderControlPanel(container, state) {
    if (!container) return;

    const presetButtons = Object.values(SAAS_PRESETS).map(preset => `
        <button
            type="button"
            class="chip-btn"
            data-preset="${escapeHtml(preset.id)}"
            aria-pressed="${state.presetId === preset.id ? 'true' : 'false'}"
        >${escapeHtml(preset.shortLabel)}</button>
    `).join('');

    const mixButtons = Object.values(STRATEGY_MIXES).map(mix => `
        <button
            type="button"
            class="mix-card-btn"
            data-mix="${escapeHtml(mix.id)}"
            aria-pressed="${state.inputs.mixId === mix.id ? 'true' : 'false'}"
        >
            <div class="mix-card-title">
                <span>${escapeHtml(mix.label)}</span>
                <span class="badge ${mix.id === 'bofu' ? 'badge-green' : mix.id === 'balanced' ? 'badge-blue' : 'badge-amber'}">${escapeHtml(mix.badge)}</span>
            </div>
            <div class="mix-card-desc">${escapeHtml(mix.description)}</div>
        </button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="controlsHeading" class="panel-title">1. Client Economics &amp; Content Mix</h2>
            <button type="button" class="btn-ghost" data-action="reset-preset">Reset Defaults</button>
        </div>

        <div class="control-group">
            <div class="control-label-row">
                <span class="control-label">B2B SaaS Profile Preset</span>
            </div>
            <div class="preset-grid" role="group" aria-label="B2B SaaS presets">
                ${presetButtons}
            </div>
        </div>

        <div class="control-group">
            <div class="control-label-row">
                <span class="control-label">Content Strategy Mix</span>
            </div>
            <div class="mix-grid" role="group" aria-label="Content strategy mix">
                ${mixButtons}
            </div>
        </div>

        <hr class="divider-line">

        <div class="control-group">
            <div class="control-label-row">
                <label class="control-label" for="acvInput">Average Contract Value (ACV)</label>
                <span class="control-value" id="acvVal">${formatCurrency(state.inputs.acv)}</span>
            </div>
            <input type="range" id="acvInput" data-field="acv" min="2400" max="100000" step="1200" value="${state.inputs.acv}">
            <p class="control-hint">Annual revenue earned per new software customer.</p>
        </div>

        <div class="control-group">
            <div class="control-label-row">
                <label class="control-label" for="retainerInput">Monthly Content &amp; SEO Retainer</label>
                <span class="control-value" id="retainerVal">${formatCurrency(state.inputs.monthlyRetainer)}/mo</span>
            </div>
            <input type="range" id="retainerInput" data-field="monthlyRetainer" min="4000" max="25000" step="500" value="${state.inputs.monthlyRetainer}">
            <p class="control-hint">Agency retainer plus production spend (${formatCurrency(state.inputs.monthlyRetainer * 12)}/year).</p>
        </div>

        <div class="control-group">
            <div class="control-label-row">
                <label class="control-label" for="visitsInput">Steady-State Monthly Organic Visits</label>
                <span class="control-value" id="visitsVal">${formatNumber(state.inputs.baseMonthlyVisits)}/mo</span>
            </div>
            <input type="range" id="visitsInput" data-field="baseMonthlyVisits" min="600" max="15000" step="100" value="${state.inputs.baseMonthlyVisits}">
            <p class="control-hint">Baseline monthly search visits once SEO momentum ramps.</p>
        </div>

        <div class="control-group">
            <div class="control-label-row">
                <label class="control-label" for="churnInput">Annual Customer Churn Rate</label>
                <span class="control-value" id="churnVal">${state.inputs.annualChurnPct}%</span>
            </div>
            <input type="range" id="churnInput" data-field="annualChurnPct" min="5" max="35" step="1" value="${state.inputs.annualChurnPct}">
            <p class="control-hint">Lower churn extends customer lifetime and increases LTV.</p>
        </div>

        <div class="control-group">
            <div class="control-label-row">
                <label class="control-label" for="marginInput">Gross Margin</label>
                <span class="control-value" id="marginVal">${state.inputs.grossMarginPct}%</span>
            </div>
            <input type="range" id="marginInput" data-field="grossMarginPct" min="60" max="90" step="1" value="${state.inputs.grossMarginPct}">
        </div>
    `;
}
