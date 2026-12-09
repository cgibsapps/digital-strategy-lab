import { HANDOFF_CHECKS } from '../data/handoffChecks.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderSpecList(container, { selectedId, readyMap }) {
    if (!container) return;

    const rows = HANDOFF_CHECKS.map(item => {
        const isReady = Boolean(readyMap[item.id]);
        return `
            <button
                type="button"
                class="spec-row-btn"
                data-spec-id="${escapeHtml(item.id)}"
                aria-pressed="${item.id === selectedId ? 'true' : 'false'}"
            >
                <div>
                    <div class="spec-name">${escapeHtml(item.title)}</div>
                    <div class="spec-tag">${escapeHtml(item.category)}</div>
                </div>
                <span class="badge ${isReady ? 'badge-green' : 'badge-red'}">${isReady ? 'Dev-Ready ✓' : 'Breaks'}</span>
            </button>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="specListHeading" class="panel-title">1. Seven Handoff Friction Points</h2>
        </div>
        <div class="spec-list">${rows}</div>
    `;
}
