import { escapeHtml } from '../utils/helpers.js';

export function renderTriageTable(container, { items, filterBucket }) {
    if (!container) return;

    const visible = filterBucket === 'all'
        ? items
        : items.filter(i => i.bucket === filterBucket);

    const rowsHtml = visible.map(item => {
        const deltaStr = `${item.trafficDeltaPct > 0 ? '+' : ''}${item.trafficDeltaPct}%`;
        const deltaClass = item.trafficDeltaPct < 0 ? 'delta-down' : 'delta-up';
        return `
            <tr>
                <td>
                    <div class="url-path">${escapeHtml(item.url)}</div>
                    <div class="url-meta">${escapeHtml(item.title)} &bull; ${escapeHtml(item.intent)} &bull; ${item.monthsOld} mos old</div>
                </td>
                <td><strong>#${item.rank}</strong></td>
                <td>${item.monthlyClicks.toLocaleString('en-US')}</td>
                <td class="${deltaClass}">${escapeHtml(deltaStr)}</td>
                <td><strong>${item.demos6Mo}</strong></td>
                <td><span class="badge ${escapeHtml(item.bucketMeta.badgeClass)}">${escapeHtml(item.bucketMeta.label)}</span></td>
                <td><div class="action-note">${escapeHtml(item.recommendation)}</div></td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="triageTableHeading" class="panel-title">2. Prioritized URL Action Queue (${visible.length} shown)</h2>
            <span class="badge badge-slate">Sorted by Fastest Impact</span>
        </div>

        <div class="audit-table-wrap">
            <table class="audit-table">
                <thead>
                    <tr>
                        <th scope="col">URL &amp; Page</th>
                        <th scope="col">Rank</th>
                        <th scope="col">Clicks/Mo</th>
                        <th scope="col">6-Mo Trend</th>
                        <th scope="col">Demos</th>
                        <th scope="col">Triage Bucket</th>
                        <th scope="col">Recommended Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml || '<tr><td colspan="7">No URLs in this bucket.</td></tr>'}
                </tbody>
            </table>
        </div>
    `;
}
