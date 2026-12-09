import { escapeHtml } from '../utils/helpers.js';

export function renderFleetRoster(container, { visibleSites, selectedId }) {
    if (!container) return;

    const listHtml = visibleSites.map(s => {
        const badgeClass = s.status === 'red' ? 'badge-red' : s.status === 'amber' ? 'badge-amber' : 'badge-green';
        return `
            <button type="button" class="site-card-btn" data-site-id="${escapeHtml(s.id)}" aria-pressed="${s.id === selectedId ? 'true' : 'false'}">
                <div class="site-top">
                    <span class="site-name">${escapeHtml(s.name)}</span>
                    <span class="badge ${badgeClass}">${escapeHtml(s.issueBadge)}</span>
                </div>
                <div class="site-meta">${escapeHtml(s.domain)} &bull; <strong>${escapeHtml(s.host)}</strong> &bull; PHP ${escapeHtml(s.phpVersion)}</div>
                <div class="site-issue">${escapeHtml(s.issueDetail)}</div>
            </button>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="fleetRosterHeading" class="panel-title">2. Managed Client Sites (${visibleSites.length})</h2>
        </div>
        <div class="site-list">
            ${listHtml || '<p style="font-size:0.85rem;color:var(--text-muted);">No client sites match this filter.</p>'}
        </div>
    `;
}
