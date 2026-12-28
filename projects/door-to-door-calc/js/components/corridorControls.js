import { CORRIDORS } from '../data/corridorsData.js';
import { VEHICLE_PROFILES, escapeHtml, miToKm } from '../utils/corridorMath.js';

export function renderCorridorControls(container, { state, corridor, citySearch }) {
    if (!container) return;

    const vehOpts = Object.values(VEHICLE_PROFILES).map(v => `
        <option value="${escapeHtml(v.id)}" ${state.vehicleType === v.id ? 'selected' : ''}>${escapeHtml(v.label)}</option>
    `).join('');

    const corrOpts = [
        ...(state.liveCorridor ? [`<option value="live-cities" ${state.corridorId === 'live-cities' ? 'selected' : ''}>★ ${escapeHtml(state.liveCorridor.label)} [Live Cities]</option>`] : []),
        ...CORRIDORS.map(c => `<option value="${escapeHtml(c.id)}" ${c.id === state.corridorId ? 'selected' : ''}>${escapeHtml(c.label)}</option>`)
    ].join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="corrCtrlHead" class="panel-title">1. Route Any Two Real Cities or Pick a Corridor</h2>
            <span class="badge badge-green">Live Geocoding &bull; Miles + km &bull; Climate-Weighted Value</span>
        </div>

        <div class="city-pair-box">
            <form id="cityPairForm" class="city-pair-form" novalidate>
                <div>
                    <label class="field-label" for="originCityIn">Starting City (Any City on Earth)</label>
                    <input id="originCityIn" class="field-input" value="${escapeHtml(citySearch.origin)}" placeholder="e.g. Richmond, VA or Austin, TX">
                </div>
                <div>
                    <label class="field-label" for="destCityIn">Destination City</label>
                    <input id="destCityIn" class="field-input" value="${escapeHtml(citySearch.dest)}" placeholder="e.g. Burlington, VT or New Orleans, LA">
                </div>
                <button type="submit" class="btn-primary" ${citySearch.loading ? 'disabled' : ''}>
                    ${citySearch.loading ? 'Geocoding...' : 'Calculate Real Route'}
                </button>
            </form>
            ${citySearch.status ? `<div class="city-pair-status ${citySearch.isError ? 'is-error' : ''}" role="status">${escapeHtml(citySearch.status)}</div>` : ''}
        </div>

        <div class="corr-form-grid">
            <div>
                <label class="field-label" for="corridorSelect">Active Route / Preset Corridor</label>
                <select id="corridorSelect" class="field-select">${corrOpts}</select>
            </div>

            <div>
                <label class="field-label" for="travelersSelect">Travelers</label>
                <select id="travelersSelect" class="field-select">
                    ${[1, 2, 3, 4].map(n => `<option value="${n}" ${state.travelers === n ? 'selected' : ''}>${n} Traveler${n > 1 ? 's' : ''}</option>`).join('')}
                </select>
            </div>

            <div>
                <label class="field-label" for="vehicleSelect">Vehicle Type (Driving)</label>
                <select id="vehicleSelect" class="field-select">${vehOpts}</select>
            </div>

            <div>
                <label class="field-label" for="transitSelect">Airport / Station Access</label>
                <select id="transitSelect" class="field-select">
                    <option value="metro" ${state.airportTransit === 'metro' ? 'selected' : ''}>Metro / Subway Transit</option>
                    <option value="rideshare" ${state.airportTransit === 'rideshare' ? 'selected' : ''}>Rideshare / Taxi</option>
                    <option value="parking" ${state.airportTransit === 'parking' ? 'selected' : ''}>Drive &amp; Airport Parking</option>
                </select>
            </div>

            <div>
                <label class="field-label" for="tsaSelect">TSA / Bags</label>
                <select id="tsaSelect" class="field-select">
                    <option value="std-carry" ${!state.hasPreCheck && !state.checkedBags ? 'selected' : ''}>Standard TSA + Carry-On</option>
                    <option value="pre-sprint" ${state.preCheckSprint ? 'selected' : ''}>TSA Pre Invincible (20 Mins Before Boarding)</option>
                        <option value="pre-carry" ${state.hasPreCheck && !state.preCheckSprint && !state.checkedBags ? 'selected' : ''}>TSA PreCheck + Carry-On</option>
                    <option value="std-bag" ${!state.hasPreCheck && state.checkedBags ? 'selected' : ''}>Standard TSA + Checked Bag</option>
                    <option value="pre-bag" ${state.hasPreCheck && state.checkedBags ? 'selected' : ''}>TSA PreCheck + Checked Bag</option>
                </select>
            </div>
        </div>

        ${corridor.id === 'custom' ? `
            <div class="custom-dist-bar">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.3rem;font-size:0.82rem;font-weight:700;">
                    <label for="customMilesRange">Custom One-Way Distance</label>
                    <span id="customDistLabel" style="color:var(--accent);">${state.customMiles.toLocaleString('en-US')} miles (${miToKm(state.customMiles).toLocaleString('en-US')} km)</span>
                </div>
                <input id="customMilesRange" type="range" min="100" max="1200" step="10" value="${state.customMiles}">
                <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);margin-top:0.2rem;">
                    <span>100 mi (161 km)</span>
                    <span>600 mi (966 km)</span>
                    <span>1,200 mi (1,931 km)</span>
                </div>
            </div>
        ` : ''}

        <div class="transit-info-strip">
            <div><strong>Origin Metro / Subway Link:</strong> ${escapeHtml(corridor.metroOrigin)}</div>
            <div style="margin-top:0.2rem;"><strong>Destination Metro / Subway Link:</strong> ${escapeHtml(corridor.metroDest)}</div>
        </div>
    `;
}
