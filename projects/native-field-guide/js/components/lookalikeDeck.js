import { escapeHtml, getBotanicalSvg } from '../utils/helpers.js';
import { buildLookalikeStrategy } from '../data/strategyBlueprint.js';
import { hydratePlantPhotos } from '../services/geoPhotoApi.js';

export function renderLookalikeDeck(container, { lookalikes, activeIndex, location, onSelectIndex }) {
    if (!container || !lookalikes?.length) return;

    const safeIndex = Math.max(0, Math.min(activeIndex, lookalikes.length - 1));
    const pair = lookalikes[safeIndex];
    const strat = buildLookalikeStrategy(pair, location);

    const tabsMarkup = lookalikes.map((item, idx) => `
        <button
            type="button"
            class="pair-tab-btn"
            role="tab"
            aria-selected="${idx === safeIndex ? 'true' : 'false'}"
            data-pair-index="${idx}"
        >${escapeHtml(item.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="deck-nav-bar">
            <div class="pair-tabs" role="tablist" aria-label="Regional invasive lookalike pairs">
                ${tabsMarkup}
            </div>
            <div class="deck-arrows">
                <button type="button" class="nav-arrow-btn" data-deck-step="-1" aria-label="Previous lookalike pair">&larr; Prev</button>
                <span class="pair-counter">${safeIndex + 1} / ${lookalikes.length}</span>
                <button type="button" class="nav-arrow-btn" data-deck-step="1" aria-label="Next lookalike pair">Next &rarr;</button>
            </div>
        </div>

        <div class="comparison-grid" data-swipe-zone="true">
            <article class="plant-compare-card is-invasive">
                <div class="plant-photo-frame" data-sci-photo="${escapeHtml(pair.invasive.scientificName)}" data-common-name="${escapeHtml(pair.invasive.commonName)}">
                    <div class="photo-placeholder">
                        ${getBotanicalSvg('invasive')}
                        <span>${escapeHtml(pair.invasive.commonName)}</span>
                    </div>
                    <span class="role-ribbon ribbon-invasive">Invasive &bull; Avoid / Remove</span>
                </div>
                <div class="compare-body">
                    <div>
                        <h3>${escapeHtml(pair.invasive.commonName)}</h3>
                        <p class="sci-name">${escapeHtml(pair.invasive.scientificName)}</p>
                    </div>
                    <div class="cue-box">
                        <strong>How to Recognize It</strong>
                        ${escapeHtml(pair.invasive.idCue)}
                    </div>
                    <div class="cue-box">
                        <strong>Why It Hurts Local Habitat</strong>
                        ${escapeHtml(pair.invasive.threat)}
                    </div>
                    <p class="photo-credit" data-photo-credit>Botanical reference illustration (enriching photo via iNaturalist&hellip;)</p>
                </div>
            </article>

            <article class="plant-compare-card is-native">
                <div class="plant-photo-frame" data-sci-photo="${escapeHtml(pair.native.scientificName)}" data-common-name="${escapeHtml(pair.native.commonName)}">
                    <div class="photo-placeholder">
                        ${getBotanicalSvg('native')}
                        <span>${escapeHtml(pair.native.commonName)}</span>
                    </div>
                    <span class="role-ribbon ribbon-native">Native Lookalike &bull; Protect / Plant</span>
                </div>
                <div class="compare-body">
                    <div>
                        <h3>${escapeHtml(pair.native.commonName)}</h3>
                        <p class="sci-name">${escapeHtml(pair.native.scientificName)}</p>
                    </div>
                    <div class="cue-box">
                        <strong>How to Recognize It</strong>
                        ${escapeHtml(pair.native.idCue)}
                    </div>
                    <div class="cue-box">
                        <strong>Wildlife &amp; Ecosystem Value</strong>
                        ${escapeHtml(pair.native.benefit)}
                    </div>
                    <p class="photo-credit" data-photo-credit>Botanical reference illustration (enriching photo via iNaturalist&hellip;)</p>
                </div>
            </article>
        </div>

        <div class="spot-difference-bar">
            <strong>Quick Field ID Cue:</strong> ${escapeHtml(pair.spotDifference)}
        </div>

        <div class="strategist-inline-box strategist-only" aria-label="Strategist Mode notes for Step 1">
            <h4>Step 1 Funnel Blueprint &bull; Organic Search &amp; Trust Hook</h4>
            <ul class="strategist-inline-list">
                <li><strong>Target SEO / AEO Query:</strong> ${escapeHtml(strat.seoQuery)}</li>
                <li><strong>GA4 Event:</strong> <code>${escapeHtml(strat.gaEvent)}</code></li>
                <li><strong>CRM Interest Signal:</strong> <code>${escapeHtml(strat.crmSignal)}</code></li>
                <li><strong>Editorial Role:</strong> ${escapeHtml(strat.editorialHook)}</li>
            </ul>
        </div>
    `;

    hydratePlantPhotos(container);

    // Wire tab & arrow clicks
    container.querySelectorAll('[data-pair-index]').forEach(btn => {
        btn.addEventListener('click', () => {
            onSelectIndex(Number(btn.dataset.pairIndex));
        });
    });

    container.querySelectorAll('[data-deck-step]').forEach(btn => {
        btn.addEventListener('click', () => {
            const delta = Number(btn.dataset.deckStep);
            const next = (safeIndex + delta + lookalikes.length) % lookalikes.length;
            onSelectIndex(next);
        });
    });

    // Lightweight touch-swipe support on mobile
    const swipeZone = container.querySelector('[data-swipe-zone]');
    if (swipeZone) {
        let touchStartX = 0;
        swipeZone.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        swipeZone.addEventListener('touchend', e => {
            const diff = e.changedTouches[0].screenX - touchStartX;
            if (Math.abs(diff) > 48) {
                const delta = diff < 0 ? 1 : -1;
                const next = (safeIndex + delta + lookalikes.length) % lookalikes.length;
                onSelectIndex(next);
            }
        }, { passive: true });
    }
}