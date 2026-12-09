import { escapeHtml } from '../utils/helpers.js';

export function renderRecommendationView(container, result) {
    if (!container || !result) return;
    const w = result.winner;

    const warningsHtml = result.warnings.map(msg => `
        <div class="trap-alert" role="alert"><strong>Watch Out:</strong> ${escapeHtml(msg)}</div>
    `).join('');

    const barsHtml = result.ranked.map((p, idx) => `
        <div class="score-row ${idx === 0 ? 'top-pick' : ''}">
            <div class="score-row-head">
                <span>${idx === 0 ? '★ ' : ''}${escapeHtml(p.label)}</span>
                <span>${p.score} / 100</span>
            </div>
            <div class="score-track">
                <div class="score-fill" style="width:${p.score}%;"></div>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="recHeading" class="panel-title">2. Platform Recommendation &amp; Guardrails</h2>
            <button type="button" class="btn-primary" id="copyCmsBriefBtn">Copy Client Recommendation Brief</button>
        </div>

        <div class="winner-hero">
            <p class="winner-eyebrow">Recommended Build Path &bull; Fit Score ${w.score}/100</p>
            <h3 class="winner-title">${escapeHtml(w.label)}</h3>
            <p class="winner-desc">${escapeHtml(w.whyPick)}</p>
        </div>

        ${warningsHtml}

        <div class="specs-grid">
            <div class="spec-box">
                <strong>Recommended Hosting</strong>
                ${escapeHtml(w.hosting)}
            </div>
            <div class="spec-box">
                <strong>Post-Launch Care Plan</strong>
                ${escapeHtml(w.careNote)}
            </div>
        </div>

        <span class="field-label">Platform Comparison Scores</span>
        <div class="score-bars">
            ${barsHtml}
        </div>
    `;
}
