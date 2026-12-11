import { escapeHtml } from '../utils/translatorEngine.js';

const DIAL_LABELS = {
    polite: 'Boardroom Polite Rewrite',
    real: 'What They Actually Mean',
    blunt: 'Blunt Coworker in Slack'
};

export function renderJargonOutput(container, { result, dial }) {
    if (!container || !result) return;

    const badgeClass = result.tone === 'red' ? 'badge-red' : result.tone === 'amber' ? 'badge-amber' : 'badge-green';

    const hitsMarkup = result.hits.length
        ? `
            <span class="field-label">Decoded Buzzwords Found (${result.hits.length})</span>
            <div class="hits-list">
                ${result.hits.map(h => `
                    <div class="hit-row">
                        <span class="hit-phrase">&ldquo;${escapeHtml(h.phrase)}&rdquo;${h.count > 1 ? ` (&times;${h.count})` : ''}</span>
                        <span class="hit-meaning">&rarr; ${escapeHtml(h.meaning)}</span>
                    </div>
                `).join('')}
            </div>
        `
        : `<p style="font-size:0.83rem;color:var(--success);font-weight:600;margin:0;">${escapeHtml(result.noJargonNote || 'Clear human prose detected.')}</p>`;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="jargonOutHead" class="panel-title">2. Plain-Human Translation</h2>
            <button type="button" class="btn-primary" id="copyTranslationBtn">Copy Plain-Human Translation</button>
        </div>

        <div class="score-header">
            <div>
                <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.05em;color:#93c5fd;font-weight:700;">Jargon Density Score</div>
                <div class="score-big">${result.densityScore} / 100</div>
            </div>
            <span class="badge ${badgeClass}">${escapeHtml(result.verdict)}</span>
        </div>

        <div class="translated-card lvl-${escapeHtml(dial)}">
            <span class="badge badge-slate">${escapeHtml(DIAL_LABELS[dial] || DIAL_LABELS.real)}</span>
            <p class="translated-text">${escapeHtml(result.translated)}</p>
        </div>

        ${hitsMarkup}
    `;
}
