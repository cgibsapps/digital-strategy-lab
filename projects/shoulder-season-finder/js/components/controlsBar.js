import { CONTINENTS } from '../data/destinationsData.js';
import { escapeHtml, fToC } from '../utils/seasonMath.js';

export function renderControlsBar(container, { state, filteredDests, weather, searchState }) {
    if (!container) return;

    const isLoading = weather.sourceMode === 'loading' || searchState.isSearching;
    const isLive = weather.sourceMode === 'live';
    const bannerCls = isLive ? 'is-live' : isLoading ? 'is-loading' : 'is-fallback';
    const pillCls = isLive ? 'badge-green' : isLoading ? 'badge-blue' : 'badge-amber';
    const pillText = isLive ? 'LIVE API DATA' : isLoading ? 'LOADING OPEN-METEO' : 'HARDCODED FALLBACK';
    const bannerCopy = isLive
        ? weather.sourceLabel
        : isLoading
            ? `Fetching live Open-Meteo climate & weather data...`
            : `Live Open-Meteo weather could not be reached — displaying hardcoded 12-month climate & crowd normals.`;

    const contBtns = CONTINENTS.map(c => `
        <button type="button" class="chip-btn" data-continent="${escapeHtml(c.id)}" aria-pressed="${!state.customDest && state.continent === c.id ? 'true' : 'false'}">${escapeHtml(c.label)}</button>
    `).join('');

    const tierBtns = [
        { id: 'all', label: 'All Styles (Classics + Niche)' },
        { id: 'niche', label: 'Niche Gems Only' },
        { id: 'classic', label: 'Iconic Classics' }
    ].map(t => `
        <button type="button" class="chip-btn" data-tier="${t.id}" aria-pressed="${!state.customDest && state.tier === t.id ? 'true' : 'false'}">${t.label}</button>
    `).join('');

    const optionsHtml = [
        ...(state.customDest ? [`<option value="${escapeHtml(state.customDest.id)}" selected>★ ${escapeHtml(state.customDest.name)} [Custom Search]</option>`] : []),
        ...filteredDests.map(d => `
            <option value="${escapeHtml(d.id)}" ${!state.customDest && d.id === state.destId ? 'selected' : ''}>
                ${escapeHtml(d.name)} [${d.tier === 'niche' ? 'Niche Gem' : 'Classic'} • ${escapeHtml(d.continent)}]
            </option>
        `)
    ].join('');

    const matchesHtml = searchState.matches.length > 1 ? `
        <div class="search-results-row">
            <strong>Did you mean:</strong>
            ${searchState.matches.map((m, idx) => `
                <button type="button" class="chip-btn" data-pick-geo="${idx}" aria-pressed="${state.customDest?.id === m.id ? 'true' : 'false'}" style="padding:0.25rem 0.65rem;font-size:0.75rem;">${escapeHtml(m.name)}</button>
            `).join('')}
        </div>
    ` : '';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="ctrlHead" class="panel-title">1. Search Any Place on Earth or Browse 36 Global Destinations</h2>
            <button type="button" class="btn-ghost" data-action="refresh-weather" ${isLoading ? 'disabled' : ''}>Refresh Live Weather</button>
        </div>

        <div class="data-status-banner ${bannerCls}" role="status">
            <div class="data-status-main">
                <span class="badge ${pillCls}">${pillText}</span>
                <span>${escapeHtml(bannerCopy)}</span>
            </div>
        </div>

        <div class="custom-search-box">
            <form id="customPlaceForm" class="custom-search-form" novalidate>
                <label for="customPlaceInput" class="field-label" style="margin:0;">Search Any Place on Earth:</label>
                <input
                    id="customPlaceInput"
                    type="text"
                    class="field-input custom-search-input"
                    value="${escapeHtml(searchState.query)}"
                    placeholder="Type any city, town, or island (e.g. Reykjavik, Savannah, Chiang Mai, Bend OR)..."
                >
                <button type="submit" class="btn-primary" ${searchState.isSearching ? 'disabled' : ''}>${searchState.isSearching ? 'Searching...' : 'Search Place'}</button>
                ${state.customDest ? '<button type="button" class="btn-ghost" data-action="clear-custom">Back to 36 Curated</button>' : ''}
            </form>
            ${searchState.statusMsg ? `<div class="search-status-msg ${searchState.isError ? 'is-error' : ''}">${escapeHtml(searchState.statusMsg)}</div>` : ''}
            ${matchesHtml}
        </div>

        <div class="filter-row" role="group" aria-label="Continent filter">
            ${contBtns}
        </div>
        <div class="filter-row" role="group" aria-label="Discovery tier filter">
            ${tierBtns}
        </div>

        <div class="dest-picker-grid">
            <div>
                <label class="field-label" for="destSelect">Curated Destination (${filteredDests.length} matching)</label>
                <select id="destSelect" class="field-select">
                    ${optionsHtml}
                </select>
            </div>

            <div class="slider-mini">
                <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;">
                    <label for="idealTempRange">Ideal High Temp</label>
                    <span id="idealTempVal" style="color:var(--accent);">${state.idealTempF}&deg;F (${fToC(state.idealTempF)}&deg;C)</span>
                </div>
                <input id="idealTempRange" type="range" min="48" max="88" step="2" value="${state.idealTempF}">
            </div>

            <div class="slider-mini">
                <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;">
                    <label for="rainTolRange">Rain Tolerance</label>
                    <span id="rainTolVal" style="color:var(--accent);">${state.rainTolerance === 1 ? 'Dry Only' : state.rainTolerance === 2 ? 'Moderate' : 'Don\'t Mind'}</span>
                </div>
                <input id="rainTolRange" type="range" min="1" max="3" step="1" value="${state.rainTolerance}">
            </div>

            <div class="slider-mini">
                <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;">
                    <label for="crowdSensRange">Crowd &amp; Price Priority</label>
                    <span id="crowdSensVal" style="color:var(--accent);">${state.crowdSensitivity === 3 ? 'High (Beat Crowds)' : state.crowdSensitivity === 2 ? 'Balanced' : 'Low'}</span>
                </div>
                <input id="crowdSensRange" type="range" min="1" max="3" step="1" value="${state.crowdSensitivity}">
            </div>
        </div>
    `;
}
