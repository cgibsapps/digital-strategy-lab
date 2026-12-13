import { HUB_AIRPORTS } from '../data/airportsData.js';
import { escapeHtml, formatMins } from '../utils/layoverMath.js';

export function renderLayoverControls(container, state) {
    if (!container) return;
    const isCustom = state.airportCode === 'CUSTOM';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="layCtrlHead" class="panel-title">1. Enter Your Real Flight Times &amp; Hub Airport</h2>
            <span class="badge badge-blue">26 Global Hubs + Custom Airport</span>
        </div>

        <div class="clock-row-grid">
            <div>
                <label class="field-label" for="layDateIn">Layover Date</label>
                <input id="layDateIn" type="date" class="field-input" value="${escapeHtml(state.layoverDate)}">
            </div>
            <div>
                <label class="field-label" for="landTimeIn">Flight Lands At (Local Time)</label>
                <input id="landTimeIn" type="time" class="field-input" value="${escapeHtml(state.landingTime)}">
            </div>
            <div>
                <label class="field-label" for="depTimeIn">Next Flight Departs At (Local Time)</label>
                <input id="depTimeIn" type="time" class="field-input" value="${escapeHtml(state.departureTime)}">
            </div>
        </div>

        <div class="layover-grid">
            <div>
                <label class="field-label" for="airportSelect">Hub Airport</label>
                <select id="airportSelect" class="field-select">
                    ${HUB_AIRPORTS.map(a => `
                        <option value="${escapeHtml(a.code)}" ${a.code === state.airportCode ? 'selected' : ''}>${escapeHtml(a.name)}</option>
                    `).join('')}
                    <option value="CUSTOM" ${isCustom ? 'selected' : ''}>★ Custom Airport (Enter Transit Mins)</option>
                </select>
            </div>

            ${isCustom ? `
                <div>
                    <label class="field-label" for="customTransitIn">One-Way Transit to City (mins)</label>
                    <input id="customTransitIn" type="number" min="5" max="120" class="field-input" value="${state.customTransitMins}">
                </div>
            ` : `
                <div>
                    <label class="field-label" for="customCityNote">Airport Transit Speed</label>
                    <input id="customCityNote" class="field-input" value="${(HUB_AIRPORTS.find(a => a.code === state.airportCode) || HUB_AIRPORTS[0]).transitMinsOneWay} mins each way (Rail/Metro)" disabled>
                </div>
            `}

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
            <h2 id="layOutHead" class="panel-title">2. Real-Clock Timeline &amp; Verdict (${escapeHtml(airport.code)} &bull; ${calc.layoverHrs}h Layover)</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" id="downloadLayoverIcsBtn">Download .ics Layover Alarms</button>
                <button type="button" class="btn-secondary" id="copyLayoverBtn">Copy Layover Plan</button>
            </div>
        </div>

        <div class="verdict-hero ${calc.tone}">
            <div>
                <span class="badge ${badgeCls}">${escapeHtml(calc.verdict)}</span>
                <div class="verdict-big">${escapeHtml(calc.headline)}</div>
                <p style="font-size:0.84rem;color:var(--text-primary);margin:0;">${escapeHtml(calc.explanation)}</p>
            </div>
            <div style="text-align:right;">
                <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);">Hard Return Cutoff</div>
                <strong style="font-size:1.25rem;color:var(--text-primary);">${escapeHtml(calc.timeline.leaveDowntownCutoff)}</strong>
                <div style="font-size:0.72rem;color:var(--text-muted);">${formatMins(calc.returnMinutesBeforeNextFlight)} before departure</div>
            </div>
        </div>

        <span class="field-label">Minute-by-Minute Real Clock Timeline</span>
        <div class="clock-timeline-grid">
            <div class="clock-step">
                <div class="b-lbl">1. Exit Terminal</div>
                <div class="clock-time">${escapeHtml(calc.timeline.exitAirport)}</div>
                <div>After deplane &amp; customs</div>
            </div>
            <div class="clock-step">
                <div class="b-lbl">2. Arrive Downtown</div>
                <div class="clock-time">${escapeHtml(calc.timeline.arriveDowntown)}</div>
                <div>Start exploring!</div>
            </div>
            <div class="clock-step is-cutoff">
                <div class="b-lbl">3. Board Return Transit</div>
                <div class="clock-time">${escapeHtml(calc.timeline.leaveDowntownCutoff)}</div>
                <div><strong>Hard Cutoff Alarm</strong></div>
            </div>
            <div class="clock-step">
                <div class="b-lbl">4. Hit TSA / Security</div>
                <div class="clock-time">${escapeHtml(calc.timeline.hitSecurity)}</div>
                <div>Allow ${calc.reSecurityMins}m screening</div>
            </div>
            <div class="clock-step">
                <div class="b-lbl">5. Reach Gate</div>
                <div class="clock-time">${escapeHtml(calc.timeline.atGate)}</div>
                <div>45m boarding cushion</div>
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
