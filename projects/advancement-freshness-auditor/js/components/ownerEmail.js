import { escapeHtml, buildOwnerCheckInEmail } from '../utils/helpers.js';

export function renderOwnerEmail(container, page) {
    if (!container || !page) return;

    const emailText = buildOwnerCheckInEmail(page);
    const badgeClass = page.risk === 'red' ? 'badge-red' : page.risk === 'amber' ? 'badge-amber' : 'badge-green';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="emailHeading" class="panel-title">3. Owner Copy-Refresh Check-In</h2>
            <button type="button" class="btn-primary" id="copyOwnerEmailBtn">Copy Owner Check-In Email</button>
        </div>

        <div class="detail-banner">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
                <strong>${escapeHtml(page.url)}</strong>
                <span class="badge ${badgeClass}">${escapeHtml(page.issueType)}</span>
            </div>
            <div><strong>Recommended CMS / UX Fix:</strong> ${escapeHtml(page.recommendedFix)}</div>
        </div>

        <pre class="output-pre">${escapeHtml(emailText)}</pre>
    `;
}
