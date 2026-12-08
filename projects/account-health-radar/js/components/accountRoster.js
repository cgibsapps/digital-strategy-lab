import { escapeHtml, formatCurrency } from '../utils/helpers.js';

export function renderAccountRoster(container, { evaluatedAccounts, filterStatus, selectedId }) {
    if (!container) return;

    const filters = [
        { id: 'all', label: `All (${evaluatedAccounts.length})` },
        { id: 'red', label: `At Risk (${evaluatedAccounts.filter(a => a.status === 'red').length})` },
        { id: 'amber', label: `Watchlist (${evaluatedAccounts.filter(a => a.status === 'amber').length})` },
        { id: 'green', label: `Healthy / Growth (${evaluatedAccounts.filter(a => a.status === 'green').length})` }
    ];

    const filtered = filterStatus === 'all'
        ? evaluatedAccounts
        : evaluatedAccounts.filter(a => a.status === filterStatus);

    const filterBtns = filters.map(f => `
        <button
            type="button"
            class="chip-btn"
            data-filter-status="${escapeHtml(f.id)}"
            aria-pressed="${filterStatus === f.id ? 'true' : 'false'}"
        >${escapeHtml(f.label)}</button>
    `).join('');

    const cardsHtml = filtered.length
        ? filtered.map(acc => {
            const badgeClass = acc.status === 'red' ? 'badge-red' : acc.status === 'amber' ? 'badge-amber' : 'badge-green';
            const topSignal = acc.signals[0]?.text || '';
            return `
                <button
                    type="button"
                    class="roster-card-btn"
                    data-account-id="${escapeHtml(acc.id)}"
                    aria-pressed="${acc.id === selectedId ? 'true' : 'false'}"
                >
                    <div class="roster-top">
                        <span class="roster-name">${escapeHtml(acc.name)}</span>
                        <span class="badge ${badgeClass}">${escapeHtml(acc.statusLabel)}</span>
                    </div>
                    <div class="roster-meta">
                        <span><strong>${formatCurrency(acc.mrr)}/mo</strong></span>
                        <span>NSM: ${acc.nsmAttainment}%</span>
                        <span>CSAT: ${acc.csat.toFixed(1)}</span>
                    </div>
                    <div class="roster-signal">${escapeHtml(topSignal)}</div>
                </button>
            `;
        }).join('')
        : '<p style="font-size:0.86rem;color:var(--text-muted);">No accounts currently match this health filter.</p>';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="rosterHeading" class="panel-title">2. Client Account Roster</h2>
        </div>
        <div class="filter-strip" role="group" aria-label="Filter accounts by health">
            ${filterBtns}
        </div>
        <div class="roster-list">
            ${cardsHtml}
        </div>
    `;
}
