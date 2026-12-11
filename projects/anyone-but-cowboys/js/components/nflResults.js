import { escapeHtml } from '../utils/nflMatcher.js';

export function renderNflResults(container, result) {
    if (!container || !result) return;

    const cardsHtml = result.top3.map((team, idx) => `
        <article class="nfl-card ${idx === 0 ? 'top-match' : ''}">
            <div class="nfl-swatch-bar" aria-hidden="true">
                <span style="background:${team.colors[0]};"></span>
                <span style="background:${team.colors[1]};"></span>
            </div>
            <div class="nfl-card-body">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                    <span class="badge ${idx === 0 ? 'badge-green' : 'badge-blue'}">#${idx + 1} Match &bull; ${team.matchPct}%</span>
                    <span style="font-size:0.73rem;color:var(--text-muted);font-weight:700;">~${team.miles.toLocaleString('en-US')} mi away</span>
                </div>
                <h3 class="nfl-team-name">${escapeHtml(team.name)}</h3>
                <div class="nfl-meta">${escapeHtml(team.city)} &bull; ${escapeHtml(team.div)}</div>
                <p class="nfl-why">${escapeHtml(team.vibeLine)}</p>
                <div class="nfl-facts">
                    ${team.reasons.length ? `<div><strong>Why You Matched:</strong> ${escapeHtml(team.reasons.join(' • '))}</div>` : ''}
                    <div style="margin-top:0.25rem;"><strong>Rival to Dislike Immediately:</strong> ${escapeHtml(team.rival)}</div>
                </div>
            </div>
        </article>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="nflResHead" class="panel-title">2. Your Top 3 Non-Cowboys Franchises</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">
                    Scored across all 31 eligible NFL clubs from <strong>${escapeHtml(result.location.region)} (ZIP ${escapeHtml(result.location.zip)})</strong>.
                </p>
            </div>
            <button type="button" class="btn-primary" id="copyCertBtn">Copy Official Fandom Transfer Certificate</button>
        </div>

        <div class="matches-grid">
            ${cardsHtml}
        </div>
    `;
}
