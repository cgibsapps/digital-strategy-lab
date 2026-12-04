import { escapeHtml } from '../utils/helpers.js';

function getFallbackSvg(iconicTaxon) {
    if (iconicTaxon === 'Aves') {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/></svg>`;
    }
    if (iconicTaxon === 'Insecta') {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20v-9"/><path d="M12 11c-2-5-8-6-8-1s4 5 8 3c4 2 8 2 8-3s-6-4-8 1Z"/><path d="M12 14c-3 1-6 4-4 6 2 1.5 4-1 4-3 0 2 2 4.5 4 3 2-2-1-5-4-6Z"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
}

export function formatSpeciesExportText(species, kit, location, includeStrategy = false) {
    const lines = [
        `SPECIES: ${species.commonName} (${species.scientificName})`,
        `Location: ${location.city}, ${location.state} | Recent Sightings: ${species.observationsCount}`,
        ``,
        `PLAIN-LANGUAGE MICRO-STORY:`,
        kit.microStory,
        ``,
        `SEASONAL SOCIAL CAPTION:`,
        kit.socialCaption,
        ``,
        `LOCAL STEWARDSHIP TIP:`,
        kit.stewardshipTip,
        ``,
        `SUGGESTED WCAG ALT-TEXT:`,
        kit.suggestedAltText
    ];

    if (includeStrategy && kit.strategy) {
        lines.push(
            ``,
            `STRATEGIST MODE — FUNNEL & ATTRIBUTION NOTES:`,
            `- Target SEO / AEO Query: ${kit.strategy.seoQuery}`,
            `- GA4 Tracking Event: ${kit.strategy.gaEvent}`,
            `- CRM Segment Tag: ${kit.strategy.crmSegment}`,
            `- Supporter Conversion Bridge: ${kit.strategy.nextStepCta}`
        );
    }

    lines.push(`iNaturalist Taxon: https://www.inaturalist.org/taxa/${species.taxonId}`);
    return lines.join('\n');
}

export function renderStoryCard(species, kit, index) {
    const safeName = escapeHtml(species.commonName);
    const safeSci = escapeHtml(species.scientificName);
    const safeAlt = escapeHtml(kit.suggestedAltText);
    const safeCredit = escapeHtml(species.photoAttribution || 'iNaturalist citizen science');
    const inatUrl = `https://www.inaturalist.org/taxa/${encodeURIComponent(species.taxonId)}`;
    const strat = kit.strategy;

    const mediaMarkup = species.photoUrl
        ? `<img
                src="${escapeHtml(species.photoUrl)}"
                alt="${safeAlt}"
                loading="lazy"
                data-fallback-taxon="${escapeHtml(species.iconicTaxon)}"
           >`
        : `<div class="media-fallback">
                ${getFallbackSvg(species.iconicTaxon)}
                <span>${safeName} &bull; Cached Field Snapshot</span>
           </div>`;

    return `
        <article class="species-card" data-card-index="${index}">
            <div class="card-media">
                ${mediaMarkup}
                <div class="media-badges">
                    <span class="taxon-badge">${escapeHtml(kit.badge)}</span>
                    <span class="count-badge">${species.observationsCount.toLocaleString()} sightings</span>
                </div>
            </div>

            <div class="card-body">
                <div class="species-heading">
                    <h3>${safeName}</h3>
                    <p class="scientific-name">${safeSci}</p>
                </div>

                <div class="kit-block">
                    <div class="kit-block-header">
                        <span class="kit-label">Plain-Language Micro-Story</span>
                        <span class="strat-tag">${escapeHtml(strat.stageTags.story)}</span>
                    </div>
                    <p>${escapeHtml(kit.microStory)}</p>
                </div>

                <div class="kit-block social-block">
                    <div class="kit-block-header">
                        <span class="kit-label">${escapeHtml(kit.seasonLabel)} Social Media Caption</span>
                        <span class="strat-tag">${escapeHtml(strat.stageTags.social)}</span>
                    </div>
                    <p>${escapeHtml(kit.socialCaption)}</p>
                </div>

                <div class="kit-block stewardship-block">
                    <div class="kit-block-header">
                        <span class="kit-label">Local Stewardship Tip</span>
                        <span class="strat-tag">${escapeHtml(strat.stageTags.stewardship)}</span>
                    </div>
                    <p>${escapeHtml(kit.stewardshipTip)}</p>
                </div>

                <div class="strategist-card-panel strategist-only" aria-label="Funnel and measurement notes for ${safeName}">
                    <h4 class="strategist-panel-title">Funnel &amp; Measurement Blueprint</h4>
                    <ul class="strategist-meta-list">
                        <li><strong>SEO / AEO Target:</strong> ${escapeHtml(strat.seoQuery)}</li>
                        <li><strong>GA4 Event:</strong> <code>${escapeHtml(strat.gaEvent)}</code></li>
                        <li><strong>CRM Tag:</strong> <code>${escapeHtml(strat.crmSegment)}</code></li>
                        <li><strong>Conversion Bridge:</strong> ${escapeHtml(strat.nextStepCta)}</li>
                    </ul>
                </div>

                <details class="alt-details">
                    <summary>WCAG Starter Alt-Text Draft</summary>
                    <p>${safeAlt}</p>
                </details>

                <div class="card-footer">
                    <div class="card-links">
                        <button type="button" class="btn secondary small" data-copy-index="${index}">Copy Species Kit</button>
                        <a href="${inatUrl}" target="_blank" rel="noopener" class="text-link">iNaturalist &#8599;</a>
                    </div>
                    <p class="photo-credit">Credit: ${safeCredit}</p>
                </div>
            </div>
        </article>
    `;
}

export function attachImageFallbacks(container) {
    container.querySelectorAll('img[data-fallback-taxon]').forEach(img => {
        img.addEventListener('error', () => {
            const taxon = img.dataset.fallbackTaxon || 'default';
            const fallback = document.createElement('div');
            fallback.className = 'media-fallback';
            fallback.innerHTML = `${getFallbackSvg(taxon)}<span>Image unavailable</span>`;
            img.replaceWith(fallback);
        });
    });
}