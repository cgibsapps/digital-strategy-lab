import { escapeHtml } from '../utils/helpers.js';

export function renderPageQueue(container, { visiblePages, selectedId }) {
    if (!container) return;

    const listHtml = visiblePages.map(p => {
        const badgeClass = p.risk === 'red' ? 'badge-red' : p.risk === 'amber' ? 'badge-amber' : 'badge-green';
        return `
            <button type="button" class="page-row-btn" data-page-id="${escapeHtml(p.id)}" aria-pressed="${p.id === selectedId ? 'true' : 'false'}">
                <div class="page-top">
                    <span class="page-url">${escapeHtml(p.url)}</span>
                    <span class="badge ${badgeClass}">${escapeHtml(p.issueType)}</span>
                </div>
                <div class="page-meta">
                    <strong>${escapeHtml(p.subdomainLabel)}</strong> &bull; Owner: ${escapeHtml(p.owner)} &bull; Updated: ${escapeHtml(p.lastUpdated)} &bull; Bounce: ${escapeHtml(p.bounceRate)}
                </div>
                <div class="page-finding">${escapeHtml(p.finding)}</div>
            </button>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="queueHeading" class="panel-title">2. Flagged Pages Queue (${visiblePages.length} shown)</h2>
            <span class="badge badge-slate">Click Any URL to Draft Owner Email</span>
        </div>
        <div class="page-list">${listHtml}</div>
    `;
}
