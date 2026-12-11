import { FIVE_REASONS_NO_COWBOYS } from '../data/nfl31Teams.js';
import { escapeHtml } from '../utils/nflMatcher.js';

export function renderCaseAgainst(container) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="caseHead" class="panel-title">Exhibit A: 5 Factual Reasons Not to Pick the Dallas Cowboys</h2>
            <span class="badge badge-red">Dallas Score: 0% (Locked)</span>
        </div>

        <div class="indictment-grid">
            ${FIVE_REASONS_NO_COWBOYS.map(r => `
                <article class="indict-card">
                    <div class="indict-num">${escapeHtml(r.num)}</div>
                    <h3 class="indict-title">${escapeHtml(r.title)}</h3>
                    <p class="indict-body">${escapeHtml(r.body)}</p>
                </article>
            `).join('')}
        </div>
    `;
}
