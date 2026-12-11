import { SACRIFICE_DECISIONS } from '../data/athleteData.js';
import { escapeHtml } from '../utils/athleteMath.js';

export function renderSacrificesCard(container, state) {
    if (!container) return;

    const cardsHtml = SACRIFICE_DECISIONS.map(dec => {
        const picked = state.choices[dec.id] || 'B';
        const activeOpt = picked === 'A' ? dec.optA : dec.optB;
        return `
            <article class="sac-card">
                <h3 class="sac-title">${escapeHtml(dec.title)}</h3>
                <p class="sac-desc">${escapeHtml(dec.desc)}</p>
                <div class="sac-options" role="group" aria-label="${escapeHtml(dec.title)}">
                    <button type="button" class="sac-btn" data-dec="${dec.id}" data-pick="A" aria-pressed="${picked === 'A' ? 'true' : 'false'}">${escapeHtml(dec.optA.label)}</button>
                    <button type="button" class="sac-btn" data-dec="${dec.id}" data-pick="B" aria-pressed="${picked === 'B' ? 'true' : 'false'}">${escapeHtml(dec.optB.label)}</button>
                </div>
                <div class="sac-impact-note">${escapeHtml(activeOpt.verdict)}</div>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="sacHead" class="panel-title">2. Six High-Stakes Sacrifice Decisions</h2>
            <span class="badge badge-slate">Click Either Path to Compare</span>
        </div>
        <div class="sacrifice-list">${cardsHtml}</div>
    `;
}
