import { CMS_MISTAKES } from '../data/sandboxData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderEditorSimulator(container, fixedMap) {
    if (!container) return;

    const total = CMS_MISTAKES.length;
    const fixedCount = CMS_MISTAKES.filter(m => fixedMap[m.id]).length;
    const pct = Math.round((fixedCount / total) * 100);
    const level = pct === 100 ? 'high' : pct >= 50 ? 'mid' : 'low';
    const badgeClass = pct === 100 ? 'badge-green' : pct >= 50 ? 'badge-amber' : 'badge-red';

    const cardsHtml = CMS_MISTAKES.map(m => {
        const isFixed = Boolean(fixedMap[m.id]);
        return `
            <article class="mistake-card ${isFixed ? 'fixed' : ''}">
                <div class="mistake-head">
                    <h3 class="mistake-title">${escapeHtml(m.title)}</h3>
                    <span class="badge ${isFixed ? 'badge-green' : 'badge-red'}">${isFixed ? 'Fixed ✓' : escapeHtml(m.category)}</span>
                </div>
                <div class="snippet-box ${isFixed ? 'good' : 'bad'}">
                    ${escapeHtml(isFixed ? m.goodSnippet : m.badSnippet)}
                </div>
                <p class="mistake-why">${escapeHtml(m.why)}</p>
                <div>
                    <button type="button" class="${isFixed ? 'btn-ghost' : 'btn-primary'}" data-toggle-fix="${escapeHtml(m.id)}">
                        ${isFixed ? 'Show Broken Version' : 'Fix It'}
                    </button>
                </div>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="simHeading" class="panel-title">1. &ldquo;Spot &amp; Fix&rdquo; Drupal Editor Simulator</h2>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" data-action="fix-all">Fix All 6 Mistakes</button>
                <button type="button" class="btn-ghost" data-action="reset-all">Reset Broken State</button>
            </div>
        </div>

        <div class="meter-wrap">
            <div class="meter-head">
                <span>Brand &amp; WCAG 2.1 AA Readiness Score</span>
                <span class="badge ${badgeClass}">${fixedCount} / ${total} Fixed (${pct}%)</span>
            </div>
            <div class="meter-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
                <div class="meter-fill ${level}" style="width:${pct}%;"></div>
            </div>
        </div>

        <div class="mistakes-grid">
            ${cardsHtml}
        </div>
    `;
}
