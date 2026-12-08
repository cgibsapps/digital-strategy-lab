import { escapeHtml, generateThreeScripts } from '../utils/helpers.js';

export function renderScriptsGrid(container, state) {
    if (!container) return;
    const scripts = generateThreeScripts(state);

    container.innerHTML = scripts.map(sc => `
        <article class="script-card ${sc.recommended ? 'recommended' : ''}">
            <div class="script-card-head">
                <h3>${escapeHtml(sc.title)}</h3>
                <span class="badge ${sc.recommended ? 'badge-blue' : 'badge-slate'}">${escapeHtml(sc.badge)}</span>
            </div>
            <p class="script-when">${escapeHtml(sc.when)}</p>
            <div class="script-bubble">${escapeHtml(sc.text)}</div>
            <div class="script-card-foot">
                <span class="margin-note">${escapeHtml(sc.marginNote)}</span>
                <button type="button" class="${sc.recommended ? 'btn-primary' : 'btn-secondary'}" data-copy-script="${escapeHtml(sc.id)}">Copy Script</button>
            </div>
        </article>
    `).join('');
}
