import { escapeHtml } from '../utils/helpers.js';

const NICHE_PRESETS = [
    { value: 0, label: '0+ (Any)' },
    { value: 25, label: '25+ (Skip Mainstream)' },
    { value: 50, label: '50+ (Cult & Rising)' },
    { value: 75, label: '75+ (Deep Cuts)' }
];

export function describeMinNicheness(minScore) {
    if (minScore <= 0) return '0+ (All Popularity Tiers)';
    if (minScore < 25) return `${minScore}+ (Mostly All Artists)`;
    if (minScore < 50) return `${minScore}+ (Skip Mainstream)`;
    if (minScore < 75) return `${minScore}+ (Cult & Emerging)`;
    return `${minScore}+ (Deep Underground)`;
}

export function renderSeedControls(container, {
    profiles,
    seeds,
    searchMode,
    minNicheness = 0,
    needsResearch = false,
    isLoading = false,
    inputValue = ''
}) {
    const profileButtons = Object.values(profiles).map(p => `
        <button type="button" class="chip-btn" data-profile="${escapeHtml(p.id)}" ${isLoading ? 'disabled' : ''}>
            ${escapeHtml(p.label)}
        </button>
    `).join('');

    const chipsMarkup = seeds.length > 0
        ? seeds.map((seed, idx) => `
            <span class="seed-chip">
                <span class="seed-chip-tag">${escapeHtml(seed.kind)}</span>
                ${escapeHtml(seed.chipLabel)}
                <button type="button" data-remove-seed="${idx}" aria-label="Remove ${escapeHtml(seed.chipLabel)}">&times;</button>
            </span>
        `).join('')
        : `<span class="seed-empty-hint">No seeds added yet — click a sample taste profile above or search up to 10 artists/songs.</span>`;

    const placeholder = searchMode === 'song'
        ? 'Search a song to verify artist (e.g., Simulation Swarm, Redbone, Ribbons)...'
        : 'Search an artist (e.g., Big Thief, Four Tet, Cleo Sol)...';

    const nichePresetButtons = NICHE_PRESETS.map(p => `
        <button
            type="button"
            class="niche-preset-btn ${minNicheness === p.value ? 'active' : ''}"
            data-niche-preset="${p.value}"
            ${isLoading ? 'disabled' : ''}
        >${escapeHtml(p.label)}</button>
    `).join('');

    const discoverLabel = isLoading
        ? 'Searching Deeper Catalog...'
        : needsResearch
            ? `Re-Search (Nicheness ${minNicheness}+)`
            : minNicheness > 0
                ? `Discover Artists (${minNicheness}+)`
                : 'Discover Artists';

    container.innerHTML = `
        <div class="presets-row">
            <div class="sample-presets">
                <span class="preset-label">Try a Sample Taste Profile:</span>
                ${profileButtons}
            </div>
        </div>

        <div>
            <div class="search-header-row">
                <label for="seedInput" class="control-label">
                    Add Seed Artists or Songs (${seeds.length}/10)
                </label>
                <div class="search-mode-toggle" role="group" aria-label="Search type">
                    <button type="button" class="mode-pill ${searchMode === 'artist' ? 'active' : ''}" data-search-mode="artist">Artist</button>
                    <button type="button" class="mode-pill ${searchMode === 'song' ? 'active' : ''}" data-search-mode="song">Song (Verify Artist)</button>
                </div>
            </div>

            <div class="search-box-wrapper">
                <input
                    type="text"
                    id="seedInput"
                    value="${escapeHtml(inputValue)}"
                    placeholder="${escapeHtml(placeholder)}"
                    autocomplete="off"
                    ${seeds.length >= 10 || isLoading ? 'disabled' : ''}
                >
                <div id="autocompleteDropdown" class="autocomplete-dropdown hidden"></div>
            </div>
        </div>

        <div class="seed-chips-container" aria-label="Selected seed inputs">
            ${chipsMarkup}
        </div>

        <div class="niche-control-box">
            <div class="niche-control-header">
                <label for="nicheRangeInput" class="control-label">
                    Minimum Nicheness Score
                </label>
                <span id="nicheValueBadge" class="niche-value-badge">
                    ${escapeHtml(describeMinNicheness(minNicheness))}
                </span>
            </div>
            <div class="niche-slider-row">
                <span class="niche-axis-label">0 (Mainstream)</span>
                <input
                    type="range"
                    id="nicheRangeInput"
                    min="0"
                    max="90"
                    step="5"
                    value="${minNicheness}"
                    aria-label="Minimum Nicheness Score"
                    ${isLoading ? 'disabled' : ''}
                >
                <span class="niche-axis-label">90 (Deep Cut)</span>
            </div>
            <div class="niche-presets-row" role="group" aria-label="Quick minimum nicheness presets">
                ${nichePresetButtons}
            </div>
        </div>

        <div class="seed-actions-row">
            <span id="seedLimitNote" class="seed-limit-note">
                ${needsResearch
                    ? `Threshold changed to ${minNicheness}+ — click Re-Search to pull artists meeting this score.`
                    : seeds.length >= 10
                        ? 'Maximum of 10 seeds reached.'
                        : 'Filters up to 100 related artists by Nicheness before selecting your top 5 matches.'}
            </span>
            <div class="seed-btn-group">
                <button type="button" class="btn-ghost" data-action="clear-seeds" ${seeds.length === 0 || isLoading ? 'disabled' : ''}>Clear All</button>
                <button
                    type="button"
                    id="discoverActionBtn"
                    class="btn-primary ${needsResearch ? 'needs-research' : ''}"
                    data-action="discover"
                    ${seeds.length === 0 || isLoading ? 'disabled' : ''}
                >
                    ${escapeHtml(discoverLabel)}
                </button>
            </div>
        </div>
    `;
}

/**
 * Updates slider labels and button copy in-place so dragging the range slider stays smooth.
 */
export function updateNichenessDisplay(container, { minNicheness, needsResearch, isLoading, seedCount }) {
    const badge = container.querySelector('#nicheValueBadge');
    const slider = container.querySelector('#nicheRangeInput');
    const note = container.querySelector('#seedLimitNote');
    const btn = container.querySelector('#discoverActionBtn');

    if (badge) badge.textContent = describeMinNicheness(minNicheness);
    if (slider && Number(slider.value) !== minNicheness) slider.value = String(minNicheness);

    container.querySelectorAll('[data-niche-preset]').forEach(p => {
        p.classList.toggle('active', Number(p.dataset.nichePreset) === minNicheness);
    });

    if (note) {
        note.textContent = needsResearch
            ? `Threshold changed to ${minNicheness}+ — click Re-Search to pull artists meeting this score.`
            : seedCount >= 10
                ? 'Maximum of 10 seeds reached.'
                : 'Filters up to 100 related artists by Nicheness before selecting your top 5 matches.';
    }

    if (btn && !isLoading) {
        btn.classList.toggle('needs-research', needsResearch);
        btn.textContent = needsResearch
            ? `Re-Search (Nicheness ${minNicheness}+)`
            : minNicheness > 0
                ? `Discover Artists (${minNicheness}+)`
                : 'Discover Artists';
    }
}

export function renderAutocompleteResults(dropdownEl, options, statusMessage = '') {
    if (!dropdownEl) return;

    if (statusMessage) {
        dropdownEl.innerHTML = `<div class="autocomplete-status">${escapeHtml(statusMessage)}</div>`;
        dropdownEl.classList.remove('hidden');
        return;
    }

    if (!options || options.length === 0) {
        dropdownEl.classList.add('hidden');
        dropdownEl.innerHTML = '';
        return;
    }

    dropdownEl.innerHTML = options.map((opt, idx) => `
        <button type="button" class="autocomplete-item" data-pick-option="${idx}">
            <span>${escapeHtml(opt.display)}</span>
            <span class="autocomplete-sub">${escapeHtml(opt.sub)}</span>
        </button>
    `).join('');
    dropdownEl.classList.remove('hidden');
}