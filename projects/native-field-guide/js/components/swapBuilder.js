import { SPACES } from '../data/regions.js';
import { buildSpaceStrategy } from '../data/strategyBlueprint.js';
import { escapeHtml, getBotanicalSvg } from '../utils/helpers.js';
import { hydratePlantPhotos } from '../services/geoPhotoApi.js';

export function renderSwapBuilder(container, {
    location,
    ecoregion,
    activeSpace,
    selectedIds,
    onSelectSpace,
    onTogglePlant,
    onClearPlan,
    onCopyPlan
}) {
    if (!container || !ecoregion) return;

    const spaceMeta = SPACES[activeSpace] || SPACES.balcony;
    const matchingPlants = ecoregion.natives.filter(p => p.spaces.includes(activeSpace));
    const selectedPlants = selectedIds
        .map(id => ecoregion.natives.find(p => p.id === id))
        .filter(Boolean);

    const spaceStrat = buildSpaceStrategy({
        location,
        ecoregion,
        spaceMeta,
        selectedPlants
    });

    const spaceButtonsMarkup = Object.values(SPACES).map(sp => `
        <button
            type="button"
            class="space-btn"
            data-space-id="${sp.id}"
            aria-pressed="${sp.id === activeSpace ? 'true' : 'false'}"
        >${escapeHtml(sp.label)}</button>
    `).join('');

    const slotsMarkup = [0, 1, 2].map(slotIdx => {
        const plant = selectedPlants[slotIdx];
        if (!plant) {
            return `
                <div class="plan-slot">
                    <span class="slot-empty-text">Slot ${slotIdx + 1}: Pick a native plant below</span>
                </div>
            `;
        }
        return `
            <div class="plan-slot filled">
                <div class="slot-header">
                    <span class="slot-name">${escapeHtml(plant.commonName)}</span>
                    <button
                        type="button"
                        class="slot-remove-btn"
                        data-remove-plant="${escapeHtml(plant.id)}"
                        aria-label="Remove ${escapeHtml(plant.commonName)} from habitat plan"
                    >&times;</button>
                </div>
                <div class="slot-meta">${escapeHtml(plant.sun)} &bull; ${escapeHtml(plant.water)} Water</div>
            </div>
        `;
    }).join('');

    const cardsMarkup = matchingPlants.map(plant => {
        const isSelected = selectedIds.includes(plant.id);
        const isFull = selectedIds.length >= 3 && !isSelected;
        const tipText = plant.spaceTips[activeSpace] || plant.spaceTips.yard;

        return `
            <article class="native-card ${isSelected ? 'is-selected' : ''}">
                <div class="plant-photo-frame" data-sci-photo="${escapeHtml(plant.scientificName)}" data-common-name="${escapeHtml(plant.commonName)}">
                    <div class="photo-placeholder">
                        ${getBotanicalSvg('native')}
                        <span>${escapeHtml(plant.commonName)}</span>
                    </div>
                    <span class="role-ribbon ribbon-native">${escapeHtml(spaceMeta.shortLabel)} Ready</span>
                </div>

                <div class="native-card-body">
                    <div>
                        <h3>${escapeHtml(plant.commonName)}</h3>
                        <p class="sci-name">${escapeHtml(plant.scientificName)}</p>
                    </div>

                    <div class="spec-pills">
                        <span class="spec-pill">Sun: ${escapeHtml(plant.sun)}</span>
                        <span class="spec-pill">Water: ${escapeHtml(plant.water)}</span>
                    </div>

                    <p class="wildlife-note">${escapeHtml(plant.wildlife)}</p>
                    <p class="space-tip"><strong>${escapeHtml(spaceMeta.shortLabel)} Tip:</strong> ${escapeHtml(tipText)}</p>

                    <div class="native-card-footer">
                        <button
                            type="button"
                            class="${isSelected ? 'btn-secondary' : 'btn-primary'} pick-btn"
                            data-toggle-plant="${escapeHtml(plant.id)}"
                            ${isFull ? 'disabled' : ''}
                        >
                            ${isSelected ? 'Selected in Plan ✓ (Remove)' : isFull ? 'Plan Full (3/3 Picked)' : '+ Add to My 3-Plant Plan'}
                        </button>
                        <p class="photo-credit" data-photo-credit>Native species card (enriching photo&hellip;)</p>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="space-selector-bar">
            <div>
                <span class="control-label">Choose Your Growing Space</span>
                <div class="space-buttons" role="group" aria-label="Growing space filter">
                    ${spaceButtonsMarkup}
                </div>
            </div>
            <span class="field-hint">${escapeHtml(spaceMeta.hint)}</span>
        </div>

        <div class="plan-tray" aria-live="polite">
            <div class="plan-tray-top">
                <h3>
                    My ${escapeHtml(location.city)} Habitat Plan (${escapeHtml(spaceMeta.shortLabel)})
                    <span class="plan-progress-badge">${selectedPlants.length} / 3 Selected</span>
                </h3>
                <div class="plan-tray-actions">
                    <button
                        type="button"
                        id="copyPlanBtn"
                        class="btn-primary"
                        ${selectedPlants.length === 0 ? 'disabled' : ''}
                    >
                        ${selectedPlants.length === 3 ? 'Copy My 3-Plant Habitat Plan' : `Copy Plan (${selectedPlants.length}/3)`}
                    </button>
                    <button
                        type="button"
                        id="clearPlanBtn"
                        class="btn-secondary"
                        ${selectedPlants.length === 0 ? 'disabled' : ''}
                    >Reset Picks</button>
                </div>
            </div>

            <div class="plan-slots-grid">
                ${slotsMarkup}
            </div>

            <div class="strategist-inline-box strategist-only" aria-label="Strategist Mode notes for Step 2">
                <h4>Step 2 Funnel Blueprint &bull; Personalized Capture &amp; Supporter Routing</h4>
                <ul class="strategist-inline-list">
                    <li><strong>Target SEO / AEO Query:</strong> ${escapeHtml(spaceStrat.seoQuery)}</li>
                    <li><strong>GA4 Event:</strong> <code>${escapeHtml(spaceStrat.gaEvent)}</code></li>
                    <li><strong>CRM Segment Tag:</strong> <code>${escapeHtml(spaceStrat.crmSegment)}</code></li>
                    <li><strong>Conversion Bridge:</strong> ${escapeHtml(spaceStrat.conversionBridge)}</li>
                </ul>
            </div>
        </div>

        <div class="native-cards-grid">
            ${cardsMarkup}
        </div>
    `;

    hydratePlantPhotos(container);

    // Wire space buttons
    container.querySelectorAll('[data-space-id]').forEach(btn => {
        btn.addEventListener('click', () => onSelectSpace(btn.dataset.spaceId));
    });

    // Wire plant toggles and slot removes
    container.querySelectorAll('[data-toggle-plant]').forEach(btn => {
        btn.addEventListener('click', () => onTogglePlant(btn.dataset.togglePlant));
    });

    container.querySelectorAll('[data-remove-plant]').forEach(btn => {
        btn.addEventListener('click', () => onTogglePlant(btn.dataset.removePlant));
    });

    const clearBtn = container.querySelector('#clearPlanBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', onClearPlan);
    }

    const copyBtn = container.querySelector('#copyPlanBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => onCopyPlan(copyBtn));
    }
}