import { HUB_AIRPORTS } from '../data/airportsData.js';
import { escapeHtml, formatMins } from '../utils/layoverMath.js';

export function renderLayoverControls(container, state) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="layCtrlHead" class="panel-title">1. Choose Airport Hub &amp; Layover Conditions</h2>
            <span class="badge badge-blue">26 Global &amp; U.S. Hubs</span>
        </div>

        <div class="layover-grid">
            <div>
                <label class="field-label" for="airportSelect">Hub Airport</label>
                <select id="airportSelect" class="field-select">
                    ${HUB_AIRPORTS.map(a => `
                        <option value="${escapeHtml(a.code)}" ${a.code === state.airportCode ? 'selected' : ''}>${escapeHtml(a.name)}</option>
                    `).join('')}
                </select>
            </div>

            <div>
                <label class="field-label" for="layoverHrsRange">Total Layover: <strong id="layoverHrsVal" style="color:var(--accent);">${state.layoverHrs} hrs</strong></label>
                <input id="layoverHrsRange" type="range" min="2" max="12" step="0.5" value="${state.layoverHrs}" style="width:100%;accent-color:var(--accent);">
            </div>

            <div>
                <label class="field-label" for="flightTypeSelect">Flight Type</label>
                <select id="flightTypeSelect" class="field-select">
                    <option value="dom" ${!state.isInternational ? 'selected' : ''}>Domestic Connection</option>
                    <option value="intl" ${state.isInternational ? 'selected' : ''}>International (Customs)</option>
                </select>
            </div>

            <div>
                <label class="field-label" for="trustedSelect">Security &amp; Bags</label>
                <select id="trustedSelect" class="field-select">
                    <option value="fast-light" ${state.hasTrustedTraveler && !state.needBagStorage ? 'selected' : ''}>PreCheck/GE + Light Bag</option>
                    <option value="std-light" ${!state.hasTrustedTraveler && !state.needBagStorage ? 'selected' : ''}>Standard Line + Light Bag</option>
                    <option value="fast-store" ${state.hasTrustedTraveler && state.needBagStorage ? 'selected' : ''}>PreCheck/GE + Bag Storage</option>
                    <option value="std-store" ${!state.hasTrustedTraveler && state.needBagStorage ? 'selected' : ''}>Standard Line + Bag Storage</option>
                </select>
            </div>
        </div>
    `;
}

export function renderLayoverOutput(container, { airport, state, calc }) {
    if (!container || !airport || !calc) return;

    const badgeCls = calc.tone === 'go' ? 'badge-green' : calc.tone === 'risky' ? 'badge-amber' : 'badge-red';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="layOutHead" class="panel-title">2. Real Time Budget &amp; Verdict (${escapeHtml(airport.code)})</h2>
            <button type="button" class="btn-primary" id="copyLayoverBtn">Copy Layover Plan</button>
        </div>

        <div class="verdict-hero ${calc.tone}">
            <div>
                <span class="badge ${badgeCls}">${escapeHtml(calc.verdict)}</span>
                <div class="verdict-big">${escapeHtml(calc.headline)}</div>
                <p style="font-size:0.84rem;color:var(--text-primary);margin:0;">${escapeHtml(calc.explanation)}</p>
            </div>
            <div style="text-align:right;">
                <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);">Head Back to Airport</div>
                <strong style="font-size:1.15rem;color:var(--text-primary);">${formatMins(calc.returnMinutesBeforeNextFlight)} before departure</strong>
            </div>
        </div>

        <div class="budget-grid">
            <div class="b-stat"><div class="b-lbl">Deplaning</div><div class="b-val">${calc.deplaneMins}m</div></div>
            <div class="b-stat"><div class="b-lbl">Passport / Customs</div><div class="b-val">${calc.customsMins}m</div></div>
            <div class="b-stat"><div class="b-lbl">Round-Trip Transit</div><div class="b-val">${formatMins(calc.roundTripTransitMins)}</div></div>
            <div class="b-stat"><div class="b-lbl">Security Re-Entry</div><div class="b-val">${calc.reSecurityMins}m</div></div>
            <div class="b-stat"><div class="b-lbl">Gate Buffer</div><div class="b-val">${calc.gateCushionMins}m</div></div>
            <div class="b-stat" style="border-top:3px solid var(--accent);"><div class="b-lbl">Usable City Time</div><div class="b-val" style="color:var(--accent);">${formatMins(calc.usableMins)}</div></div>
        </div>

        <div class="mission-card">
            <div style="font-size:0.73rem;text-transform:uppercase;letter-spacing:0.06em;color:#93c5fd;font-weight:700;">
                ${calc.tone === 'stay' ? 'Stay Airside Playbook' : 'Realistic 1-Stop Micro-Mission'} &bull; ${escapeHtml(airport.city)}
            </div>
            <h3>${calc.tone === 'stay' ? `Best Way to Spend Your Layover Inside ${escapeHtml(airport.code)}` : `Recommended Escape From ${escapeHtml(airport.code)}`}</h3>
            <p>${escapeHtml(calc.tone === 'stay' ? airport.airsideTip : airport.mission)}</p>
            <p style="font-size:0.79rem;color:#86efac;margin:0;"><strong>Airport Rail / Transit Link:</strong> ${escapeHtml(airport.transitLine)}</p>
        </div>
    `;
}
