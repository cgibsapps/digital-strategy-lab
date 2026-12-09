import { SAMPLE_SCENES } from '../data/mediaPresets.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderMediaControls(container, state, heroContrast) {
    if (!container) return;

    const sceneBtns = Object.values(SAMPLE_SCENES).map(s => `
        <button type="button" class="chip-btn" data-scene="${escapeHtml(s.id)}" aria-pressed="${!state.isCustomUpload && state.sceneId === s.id ? 'true' : 'false'}">${escapeHtml(s.label)}</button>
    `).join('');

    const contrastPass = heroContrast >= 4.5;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="mediaCtrlHeading" class="panel-title">1. Choose Event Photo &amp; Optimization Settings</h2>
            ${state.isCustomUpload ? `<span class="badge badge-blue">Custom Photo Loaded (${escapeHtml(state.customLabel)})</span>` : '<span class="badge badge-slate">100% Browser-Local Canvas</span>'}
        </div>

        <div class="source-bar">
            <div class="sample-chips" role="group" aria-label="Built-in sample event scenes">
                ${sceneBtns}
            </div>
            <label class="upload-label">
                <span>Upload Your Own Photo</span>
                <input type="file" id="photoUploadInput" accept="image/jpeg,image/png,image/webp">
            </label>
        </div>

        <div class="sliders-grid">
            <div>
                <div class="sl-head">
                    <label for="qualitySlider">JPEG Compression Quality</label>
                    <span id="qualityVal" style="color:var(--accent);">${state.qualityPct}%</span>
                </div>
                <input type="range" id="qualitySlider" min="40" max="92" step="2" value="${state.qualityPct}">
                <div style="font-size:0.74rem;color:var(--text-muted);margin-top:0.25rem;">Lower slightly until all 4 crops sit comfortably under 200KB.</div>
            </div>

            <div>
                <div class="sl-head">
                    <label for="scrimSlider">Hero Scrim Darkness (WCAG)</label>
                    <span id="scrimVal" style="color:var(--accent);">${state.scrimPct}%</span>
                </div>
                <input type="range" id="scrimSlider" min="0" max="80" step="5" value="${state.scrimPct}">
                <div class="contrast-pill">
                    <span class="badge ${contrastPass ? 'badge-green' : 'badge-red'}">
                        Contrast: ${heroContrast || '--'}:1 (${contrastPass ? 'WCAG AA Pass ✓' : 'Increase Scrim'})
                    </span>
                </div>
            </div>

            <div>
                <label class="field-label" for="heroHeadlineInput">Hero Preview Headline</label>
                <input id="heroHeadlineInput" class="field-input" data-meta="heroOverlay" value="${escapeHtml(state.heroOverlay)}">
            </div>
        </div>
    `;
}
