import { NON_SPORT_TRAITS, TOP_20_SPORTS } from '../data/top20Sports.js';
import { escapeHtml, matchSportsForTraits } from '../utils/matcherEngine.js';

export function renderSportsMain(container, state) {
    if (!container) return;

    if (state.mode === 'matcher') {
        const top3 = matchSportsForTraits(state.selectedTraits);

        const traitBtns = NON_SPORT_TRAITS.map(t => {
            const on = state.selectedTraits.includes(t.id);
            return `<button type="button" class="chip-btn" data-trait="${escapeHtml(t.id)}" aria-pressed="${on ? 'true' : 'false'}">${escapeHtml(t.label)}</button>`;
        }).join('');

        const cardsHtml = top3.map((sp, idx) => `
            <article class="match-card ${idx === 0 ? 'rank-1' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                    <span class="badge ${idx === 0 ? 'badge-green' : 'badge-blue'}">#${idx + 1} Pick &bull; ${sp.matchPct}% Match</span>
                    <span style="font-size:0.73rem;color:var(--text-muted);font-weight:700;">Global #${sp.rank}</span>
                </div>
                <h3>${escapeHtml(sp.name)}</h3>
                <p class="match-sub">${escapeHtml(sp.fans)}</p>
                <p class="match-pitch"><strong>Why it fits:</strong> ${escapeHtml(sp.doesForSociety)}</p>
                <div class="watch-box">
                    <strong style="color:var(--accent);display:block;margin-bottom:0.15rem;">How to Watch Your First Match:</strong>
                    ${escapeHtml(sp.firstWatch)}
                </div>
            </article>
        `).join('');

        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="sportsMainHead" class="panel-title">Pick Non-Sports Things You Already Enjoy</h2>
                <button type="button" class="btn-primary" id="copySportsMatchBtn">Copy My Sports Match Guide</button>
            </div>

            <div class="traits-grid" role="group" aria-label="Non-sports interests">
                ${traitBtns}
            </div>

            <div class="matches-grid">
                ${cardsHtml}
            </div>
        `;
        return;
    }

    const activeSport = TOP_20_SPORTS.find(s => s.id === state.selectedSportId) || TOP_20_SPORTS[0];

    const listHtml = TOP_20_SPORTS.map(sp => `
        <button type="button" class="sport-row-btn" data-sport-id="${escapeHtml(sp.id)}" aria-pressed="${sp.id === activeSport.id ? 'true' : 'false'}">
            <span style="font-size:0.84rem;font-weight:700;color:var(--text-primary);">#${sp.rank}. ${escapeHtml(sp.name)}</span>
            <span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(sp.fans)}</span>
        </button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="sportsMainHead" class="panel-title">Top 20 Most-Watched Global Sports &mdash; History &amp; Honest Critique</h2>
            <span class="badge badge-slate">Click Any Sport to Inspect</span>
        </div>

        <div class="explorer-layout">
            <div class="sport-list">
                ${listHtml}
            </div>

            <div>
                <div class="detail-hero">
                    <div style="font-size:0.73rem;text-transform:uppercase;letter-spacing:0.06em;color:#93c5fd;font-weight:700;">
                        Global Viewership Rank #${activeSport.rank} &bull; ${escapeHtml(activeSport.fans)}
                    </div>
                    <h3>${escapeHtml(activeSport.name)}</h3>
                </div>

                <div class="society-stack">
                    <div class="soc-block">
                        <strong>Why It Was Created (Historical Origin)</strong>
                        <p>${escapeHtml(activeSport.origin)}</p>
                    </div>
                    <div class="soc-block good">
                        <strong>What It Genuinely Does for Society</strong>
                        <p>${escapeHtml(activeSport.doesForSociety)}</p>
                    </div>
                    <div class="soc-block critique">
                        <strong>What It Doesn&rsquo;t Do (Honest Critique)</strong>
                        <p>${escapeHtml(activeSport.doesNotDo)}</p>
                    </div>
                    <div class="soc-block">
                        <strong>Beginner&rsquo;s Entry Point</strong>
                        <p>${escapeHtml(activeSport.firstWatch)}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}
