import { VIBES, CONTINENTS, BUDGETS } from '../data/dupesData.js';
import { escapeHtml, getVibeLabel } from '../utils/dupeMatcher.js';

export function renderDupeControls(container, state) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="dupeCtrlHead" class="panel-title">1. Dial Your Trip Vibes (12 Options), Continent &amp; Budget</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-ghost" data-action="reset-dupes">Reset Filters</button>
                <button type="button" class="chip-btn" data-action="toggle-strategist" aria-pressed="${state.strategistMode ? 'true' : 'false'}">
                    ${state.strategistMode ? 'Strategist Mode: ON ✓' : 'Strategist Mode'}
                </button>
            </div>
        </div>

        <span class="field-label">Pick 1–4 Trip Vibes (${state.vibes.length} selected)</span>
        <div class="filter-line" role="group" aria-label="Trip vibes">
            ${VIBES.map(v => `
                <button type="button" class="chip-btn" data-vibe="${escapeHtml(v.id)}" aria-pressed="${state.vibes.includes(v.id) ? 'true' : 'false'}">${escapeHtml(v.label)}</button>
            `).join('')}
        </div>

        <span class="field-label">Continent (60 Niche Spots — 10 Per Livable Continent)</span>
        <div class="filter-line" role="group" aria-label="Continent selector">
            ${CONTINENTS.map(c => `
                <button type="button" class="chip-btn" data-continent="${escapeHtml(c)}" aria-pressed="${state.continent === c ? 'true' : 'false'}">${escapeHtml(c)}</button>
            `).join('')}
        </div>

        <span class="field-label">Budget Tier</span>
        <div class="filter-line" style="margin-bottom:0;" role="group" aria-label="Budget tier">
            ${BUDGETS.map(b => `
                <button type="button" class="chip-btn" data-budget="${escapeHtml(b.id)}" aria-pressed="${state.budget === b.id ? 'true' : 'false'}">${escapeHtml(b.label)}</button>
            `).join('')}
        </div>
    `;
}

export function renderDupeResults(container, { state, ranked, relaxedBudget }) {
    if (!container) return;

    const visibleList = ranked.slice(0, state.visibleCount);
    const hasMore = ranked.length > visibleList.length;

    const cardsHtml = visibleList.map((d, idx) => `
        <article class="dupe-card ${idx === 0 ? 'rank-1' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                <span class="badge ${idx === 0 ? 'badge-green' : 'badge-blue'}">#${idx + 1} Dupe &bull; ${d.matchPct}% Match</span>
                <span class="badge badge-slate">~${d.savingsPct}% Cheaper</span>
            </div>
            <div class="skip-tag">Skip: ${escapeHtml(d.skip)}</div>
            <h3 class="dupe-name">${escapeHtml(d.dupe)}</h3>
            <div class="dupe-vibe-tags">
                ${d.vibes.map(v => `
                    <span class="vibe-mini-tag ${state.vibes.includes(v) ? 'is-hit' : ''}">${escapeHtml(getVibeLabel(v))}</span>
                `).join('')}
            </div>
            <p class="dupe-why">${escapeHtml(d.why)}</p>
            <div class="dupe-meta">
                <div><strong>Continent:</strong> ${escapeHtml(d.continent)} &bull; <strong>Tier:</strong> ${d.budget === 'budget' ? '$' : d.budget === 'mid' ? '$$' : '$$$'}</div>
                <div><strong>Best Season:</strong> ${escapeHtml(d.season)}</div>
            </div>
        </article>
    `).join('');

    const strategistHtml = state.strategistMode ? `
        <div class="strategist-box">
            <span class="badge badge-blue">Destination-Marketing Funnel Lens</span>
            <h3 style="font-size:1rem;margin:0.35rem 0 0.2rem;">How Tourism Boards &amp; Travel Brands Turn Dupe Quizzes Into Revenue</h3>
            <div class="strategist-grid">
                <div class="strat-col">
                    <strong>1. High-Intent Organic Entry</strong>
                    Captures frustrated searchers typing &ldquo;alternatives to Santorini&rdquo; or &ldquo;less crowded Kyoto&rdquo; with zero paid-ad bounce.
                </div>
                <div class="strat-col">
                    <strong>2. Zero-Party Vibe Segmentation</strong>
                    Every vibe click across 12 categories tags the visitor&rsquo;s exact trip persona for tailored follow-up guides instead of generic blasts.
                </div>
                <div class="strat-col">
                    <strong>3. Partner &amp; Email Conversion</strong>
                    Offer a 3-day PDF/email itinerary for ${escapeHtml(visibleList[0]?.dupe || 'their top match')} paired with regional rail &amp; boutique hotel partners.
                </div>
            </div>
        </div>
    ` : '';

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="dupeOutHead" class="panel-title">2. Your Top ${visibleList.length} Under-the-Radar Niche Dupes</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">
                    Showing ${visibleList.length} of ${ranked.length} ranked matches${relaxedBudget ? ' (budget filter broadened so you still get full recommendations)' : ''}.
                </p>
            </div>
            <button type="button" class="btn-primary" id="copyDupeBtn">Copy Dupe Shortlist</button>
        </div>

        <div class="dupes-grid">${cardsHtml}</div>

        <div class="show-more-bar">
            <span>Want even more ideas? Currently showing <strong>${visibleList.length}</strong> of <strong>${ranked.length}</strong> matching niche destinations.</span>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                ${hasMore ? '<button type="button" class="btn-secondary" data-action="show-more">Show More Matches (+6)</button>' : ''}
                ${state.visibleCount > 6 ? '<button type="button" class="btn-ghost" data-action="show-less">Back to Top 6</button>' : ''}
            </div>
        </div>

        ${strategistHtml}
    `;
}
