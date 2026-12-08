import { KW_PRESETS } from '../data/presets.js';
import { escapeHtml, formatCurrency } from '../utils/helpers.js';

export function renderKwControls(container, state) {
    if (!container) return;
    const d = state.inputs;

    const presetBtns = Object.values(KW_PRESETS).map(p => `
        <button type="button" class="chip-btn" data-preset="${escapeHtml(p.id)}" aria-pressed="${state.presetId === p.id ? 'true' : 'false'}">${escapeHtml(p.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="kwControlsHeading" class="panel-title">1. Enter Keywords &amp; Deal Value</h2>
            <button type="button" class="btn-ghost" data-action="reset-kw">Reset Preset</button>
        </div>

        <div class="preset-strip" role="group" aria-label="SaaS keyword matchup presets">
            ${presetBtns}
        </div>

        <div class="slider-block">
            <label class="field-label" for="bofuKwInput">Low-Volume Buyer Keyword (BOFU)</label>
            <input id="bofuKwInput" class="field-input" data-text="bofuKeyword" value="${escapeHtml(d.bofuKeyword)}">
        </div>

        <div class="slider-block">
            <label class="field-label" for="tofuKwInput">High-Volume Glossary Keyword (TOFU)</label>
            <input id="tofuKwInput" class="field-input" data-text="tofuKeyword" value="${escapeHtml(d.tofuKeyword)}">
        </div>

        <div class="slider-block">
            <div class="slider-head">
                <label for="acvRange">Average Deal Size (ACV)</label>
                <span class="slider-val" id="acvVal">${formatCurrency(d.acv)}</span>
            </div>
            <input type="range" id="acvRange" data-num="acv" min="3000" max="120000" step="1000" value="${d.acv}">
        </div>

        <div class="slider-block">
            <div class="slider-head">
                <label for="bofuVolRange">Buyer Keyword Monthly Volume</label>
                <span class="slider-val" id="bofuVolVal">${d.bofuVol} / mo</span>
            </div>
            <input type="range" id="bofuVolRange" data-num="bofuVol" min="10" max="300" step="5" value="${d.bofuVol}">
        </div>

        <div class="slider-block">
            <div class="slider-head">
                <label for="bofuConvRange">Buyer Page Visit-to-Demo Rate</label>
                <span class="slider-val" id="bofuConvVal">${d.bofuConv}%</span>
            </div>
            <input type="range" id="bofuConvRange" data-num="bofuConv" min="1.5" max="12" step="0.5" value="${d.bofuConv}">
        </div>

        <div class="slider-block" style="margin-bottom:0;">
            <div class="slider-head">
                <label for="tofuVolRange">Glossary Keyword Monthly Volume</label>
                <span class="slider-val" id="tofuVolVal">${d.tofuVol.toLocaleString('en-US')} / mo</span>
            </div>
            <input type="range" id="tofuVolRange" data-num="tofuVol" min="1000" max="15000" step="250" value="${d.tofuVol}">
        </div>
    `;
}
