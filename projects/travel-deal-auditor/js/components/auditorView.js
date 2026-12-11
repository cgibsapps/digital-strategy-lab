import { escapeHtml, POINT_PRESETS, evaluatePointsDeal, calculateHiddenFees } from '../utils/dealMath.js';

export function renderModeHeader(container, mode) {
    if (!container) return;
    container.innerHTML = `
        <div class="panel-title-row" style="margin-bottom:0;">
            <h2 id="audModeHead" class="panel-title">Choose Your Deal Audit</h2>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;" role="group" aria-label="Auditor mode">
                <button type="button" class="chip-btn" data-mode="points" aria-pressed="${mode === 'points' ? 'true' : 'false'}">Mode 1: Points vs. Cash Check</button>
                <button type="button" class="chip-btn" data-mode="fees" aria-pressed="${mode === 'fees' ? 'true' : 'false'}">Mode 2: Hidden-Fee Stripper</button>
            </div>
        </div>
    `;
}

export function renderAuditorBody(container, state) {
    if (!container) return;

    if (state.mode === 'points') {
        const res = evaluatePointsDeal(state.points);
        const badgeCls = res.tone === 'steal' ? 'badge-green' : res.tone === 'fair' ? 'badge-blue' : 'badge-red';

        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="audBodyHead" class="panel-title">Points vs. Cash &mdash; Cents-Per-Point (CPP) Grader</h2>
                <button type="button" class="btn-primary" id="copyAuditBtn">Copy Deal Audit Summary</button>
            </div>

            <div class="preset-row" role="group" aria-label="Sample points scenarios">
                ${POINT_PRESETS.map(p => `
                    <button type="button" class="chip-btn" data-pt-preset="${p.id}">${escapeHtml(p.label)}</button>
                `).join('')}
            </div>

            <div class="points-grid">
                <div>
                    <label class="field-label" for="ptCash">Cash Price ($)</label>
                    <input id="ptCash" type="number" min="1" class="field-input" data-ptfield="cash" value="${state.points.cash}">
                </div>
                <div>
                    <label class="field-label" for="ptPoints">Points Required</label>
                    <input id="ptPoints" type="number" min="100" step="500" class="field-input" data-ptfield="points" value="${state.points.points}">
                </div>
                <div>
                    <label class="field-label" for="ptFees">Award Taxes &amp; Fees ($)</label>
                    <input id="ptFees" type="number" min="0" class="field-input" data-ptfield="fees" value="${state.points.fees}">
                </div>
                <div>
                    <label class="field-label" for="ptBase">Program Baseline (&cent;/pt)</label>
                    <select id="ptBase" class="field-select" data-ptfield="baseline">
                        <option value="1.0" ${state.points.baseline === 1.0 ? 'selected' : ''}>1.0&cent; (Cash-Back Floor)</option>
                        <option value="1.3" ${state.points.baseline === 1.3 ? 'selected' : ''}>1.3&cent; (Avg Airline Miles)</option>
                        <option value="1.5" ${state.points.baseline === 1.5 ? 'selected' : ''}>1.5&cent; (Flexible Credit Points)</option>
                        <option value="1.7" ${state.points.baseline === 1.7 ? 'selected' : ''}>1.7&cent; (Hyatt / Transfer Sweet Spot)</option>
                    </select>
                </div>
            </div>

            <div class="cpp-hero">
                <div>
                    <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Redemption Value</div>
                    <div class="cpp-big">${res.cpp.toFixed(2)}&cent; / pt</div>
                    <div style="font-size:0.74rem;color:#cbd5e1;">Net cash saved: $${res.netCashSaved.toFixed(0)}</div>
                </div>
                <div>
                    <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Typical Value of Those Points</div>
                    <div class="cpp-big">$${res.estPointBankValue.toFixed(0)}</div>
                    <div style="font-size:0.74rem;color:#cbd5e1;">At ${state.points.baseline.toFixed(1)}&cent;/pt baseline</div>
                </div>
                <div>
                    <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Verdict</div>
                    <div style="margin-top:0.35rem;"><span class="badge ${badgeCls}">${escapeHtml(res.grade)}</span></div>
                </div>
            </div>

            <div class="verdict-strip ${res.tone}">
                <strong>Plain-English Takeaway:</strong> ${escapeHtml(res.advice)}
            </div>
        `;
        return;
    }

    const a = calculateHiddenFees(state.optA, state.nights);
    const b = calculateHiddenFees(state.optB, state.nights);
    const aWins = a.allIn <= b.allIn;
    const savings = Math.abs(a.allIn - b.allIn);

    const renderOpt = (key, opt, calc, isWinner) => `
        <article class="option-col ${isWinner ? 'is-winner' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                <strong style="font-size:0.95rem;color:var(--text-primary);">${escapeHtml(opt.name)}</strong>
                ${isWinner ? '<span class="badge badge-green">True All-In Winner</span>' : `<span class="badge badge-red">+$${savings.toFixed(0)} More</span>`}
            </div>
            <div class="fee-fields">
                <div>
                    <label class="field-label" for="${key}_base">Headline Rate / Night ($)</label>
                    <input id="${key}_base" type="number" min="0" class="field-input" data-opt="${key}" data-field="baseRate" value="${opt.baseRate}">
                </div>
                <div>
                    <label class="field-label" for="${key}_resort">Resort / Dest. Fee / Night ($)</label>
                    <input id="${key}_resort" type="number" min="0" class="field-input" data-opt="${key}" data-field="resortFeePerNight" value="${opt.resortFeePerNight}">
                </div>
                <div>
                    <label class="field-label" for="${key}_park">Overnight Parking / Night ($)</label>
                    <input id="${key}_park" type="number" min="0" class="field-input" data-opt="${key}" data-field="parkingPerNight" value="${opt.parkingPerNight}">
                </div>
                <div>
                    <label class="field-label" for="${key}_bags">Carry-On / Seat Fees ($)</label>
                    <input id="${key}_bags" type="number" min="0" class="field-input" data-opt="${key}" data-field="bagsAndSeats" value="${opt.bagsAndSeats}">
                </div>
                <div style="grid-column:1 / -1;">
                    <label class="field-label" for="${key}_xfer">Extra Airport Transfer / Rideshare ($)</label>
                    <input id="${key}_xfer" type="number" min="0" class="field-input" data-opt="${key}" data-field="transferCost" value="${opt.transferCost}">
                </div>
            </div>
            <div class="all-in-total">
                <div>
                    <div style="font-size:0.74rem;color:var(--text-muted);">Base $${calc.baseTotal} + Hidden Fees <strong>$${calc.mandatoryExtras}</strong> (+${calc.hiddenPct.toFixed(0)}%)</div>
                    <strong style="font-size:0.86rem;">True All-In Total</strong>
                </div>
                <strong style="font-size:1.45rem;color:var(--text-primary);">$${calc.allIn.toLocaleString('en-US')}</strong>
            </div>
        </article>
    `;

    container.innerHTML = `
        <div class="panel-title-row">
            <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
                <h2 id="audBodyHead" class="panel-title">Hidden-Fee Stripper &mdash; Side-by-Side True Price</h2>
                <label for="nightsInput" style="font-size:0.8rem;font-weight:700;">Nights:</label>
                <input id="nightsInput" type="number" min="1" max="30" class="field-input" style="width:72px;" value="${state.nights}">
            </div>
            <button type="button" class="btn-primary" id="copyAuditBtn">Copy Deal Audit Summary</button>
        </div>

        <div class="stripper-grid">
            ${renderOpt('optA', state.optA, a, aWins)}
            ${renderOpt('optB', state.optB, b, !aWins)}
        </div>

        <div class="verdict-strip ${savings > 0 ? 'steal' : 'fair'}">
            <strong>All-In Verdict:</strong> <strong>${escapeHtml(aWins ? state.optA.name : state.optB.name)}</strong> is actually <strong>$${savings.toFixed(0)} cheaper</strong> once mandatory resort fees, parking, bags, and transfers are counted&mdash;even if the other option had a flashier headline rate.
        </div>
    `;
}
