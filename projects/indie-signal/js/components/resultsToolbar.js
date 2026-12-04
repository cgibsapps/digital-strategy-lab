import { escapeHtml } from '../utils/helpers.js';

export function renderResultsToolbar(container, { lens, backingFilter, visibleCount, totalCount, searchMeta }) {
    const lensCopy = lens === 'scout'
        ? 'A&R / Growth Scout Lens: Surfacing unsigned and indie-backed artists with strong organic listener momentum.'
        : 'Indie Listener Lens: Showing transparent label backing alongside playable previews and direct Spotify & YouTube links.';

    const exportLabel = lens === 'scout' ? 'Copy Scouting Brief' : 'Copy Discovery List';

    const nicheMetaText = searchMeta
        ? `Nicheness Floor: ${searchMeta.minNicheness}+ (${searchMeta.qualifyingCount} of ${searchMeta.poolScanned} related artists qualified)`
        : '';

    container.innerHTML = `
        <div class="toolbar-top">
            <div>
                <div class="lens-switcher" role="group" aria-label="Switch strategy lens">
                    <button type="button" class="lens-btn ${lens === 'listener' ? 'active' : ''}" data-lens="listener">
                        Indie Listener Lens
                    </button>
                    <button type="button" class="lens-btn ${lens === 'scout' ? 'active' : ''}" data-lens="scout">
                        A&amp;R / Growth Scout Lens
                    </button>
                </div>
                <p class="lens-summary-copy">${escapeHtml(lensCopy)}</p>
            </div>

            <button type="button" id="copyExportBtn" class="btn-ghost" data-action="copy-export">
                ${escapeHtml(exportLabel)}
            </button>
        </div>

        <div class="toolbar-bottom">
            <div class="backing-pills" role="group" aria-label="Filter by label backing">
                <button type="button" class="filter-pill ${backingFilter === 'all' ? 'active' : ''}" data-backing-filter="all">
                    All Backing Tiers (Natural Mix)
                </button>
                <button type="button" class="filter-pill ${backingFilter === 'indieOnly' ? 'active' : ''}" data-backing-filter="indieOnly">
                    Indie &amp; Unsigned Only
                </button>
            </div>

            <div class="toolbar-right-meta">
                <details class="score-explainer">
                    <summary>How Nicheness Score works</summary>
                    <p>
                        Computed on an inverted log<sub>10</sub> scale of ListenBrainz unique listeners (<strong>0</strong> = Global Mainstream, <strong>100</strong> = Deep Underground) across up to 100 related artists before selecting your top 5 matches.
                    </p>
                </details>
                <div class="results-counts-stack">
                    <span class="results-count">Showing ${visibleCount} of ${totalCount} top matches</span>
                    ${nicheMetaText ? `<span class="niche-scan-meta">${escapeHtml(nicheMetaText)}</span>` : ''}
                </div>
            </div>
        </div>
    `;
}