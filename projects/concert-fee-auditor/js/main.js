const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const TICKET_PRESETS = [
    { id: 'indie', label: 'Indie Club Direct ($32)', face: 32, service: 7, facility: 3, resale: 0, parking: 10, qty: 2 },
    { id: 'arena', label: 'Arena Show + Fees ($95)', face: 95, service: 28, facility: 12, resale: 0, parking: 40, qty: 2 },
    { id: 'resale', label: 'Resale Markup Trap ($110)', face: 110, service: 44, facility: 14, resale: 85, parking: 45, qty: 2 }
];

const state = {
    mode: params.get('mode') === 'festival' ? 'festival' : 'ticket',
    ticket: { ...TICKET_PRESETS[1] },
    fest: {
        passPrice: 440,
        passFees: 85,
        hotelAndTravel: 620,
        days: 3,
        foodPerDay: 65,
        mustSeeActs: 7,
        avgClubShowCost: 58
    }
};

const dom = {
    modeRoot: document.getElementById('cfModeRoot'),
    bodyRoot: document.getElementById('cfBodyRoot')
};

function renderModeBar() {
    dom.modeRoot.innerHTML = `
        <div class="panel-title-row" style="margin-bottom:0;">
            <h2 id="cfModeHead" class="panel-title">Choose Your Live-Music Reality Check</h2>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;" role="group" aria-label="Auditor mode">
                <button type="button" class="chip-btn" data-mode="ticket" aria-pressed="${state.mode === 'ticket' ? 'true' : 'false'}">Mode 1: Ticket Fee Stripper</button>
                <button type="button" class="chip-btn" data-mode="festival" aria-pressed="${state.mode === 'festival' ? 'true' : 'false'}">Mode 2: Festival Value Check</button>
            </div>
        </div>
    `;
}

function renderBody() {
    if (state.mode === 'ticket') {
        const t = state.ticket;
        const baseTotal = t.face * t.qty;
        const perTicketExtras = t.service + t.facility + t.resale;
        const allExtras = perTicketExtras * t.qty + t.parking;
        const grandTotal = baseTotal + allExtras;
        const markupPct = baseTotal > 0 ? Math.round((allExtras / baseTotal) * 100) : 0;
        const tone = markupPct <= 25 ? 'good' : markupPct <= 55 ? 'warn' : 'bad';
        const verdict = markupPct <= 25
            ? `Fair Box-Office Pricing (+${markupPct}%): Fees stay reasonable — buying directly from the venue box office in person can often save even more.`
            : markupPct <= 55
                ? `Heavy Drip-Fee Inflation (+${markupPct}%): Extra fees and parking add $${allExtras.toLocaleString('en-US')} on top of face value. Check if the venue sells fee-free tickets at the window.`
                : `Severe Markup Alert (+${markupPct}%): You are paying $${allExtras.toLocaleString('en-US')} in fees, parking, and resale markups — nearly doubling the real ticket cost.`;

        dom.bodyRoot.innerHTML = `
            <div class="panel-title-row">
                <h2 id="cfBodyHead" class="panel-title">Ticket Fee Stripper &mdash; Face Value vs. Real Checkout Cost</h2>
                <button type="button" class="btn-primary" id="copyConcertBtn">Copy Concert Math Verdict</button>
            </div>

            <div class="preset-row" role="group" aria-label="Ticket presets">
                ${TICKET_PRESETS.map(p => `<button type="button" class="chip-btn" data-tpreset="${p.id}">${escapeHtml(p.label)}</button>`).join('')}
            </div>

            <div class="cf-grid">
                <div><label class="field-label" for="tkFace">Face Value / Ticket ($)</label><input id="tkFace" type="number" min="1" class="field-input" data-tk="face" value="${t.face}"></div>
                <div><label class="field-label" for="tkQty">Number of Tickets</label><input id="tkQty" type="number" min="1" max="10" class="field-input" data-tk="qty" value="${t.qty}"></div>
                <div><label class="field-label" for="tkServ">Service &amp; Order Fees / Ticket ($)</label><input id="tkServ" type="number" min="0" class="field-input" data-tk="service" value="${t.service}"></div>
                <div><label class="field-label" for="tkFac">Facility / Venue Charge / Ticket ($)</label><input id="tkFac" type="number" min="0" class="field-input" data-tk="facility" value="${t.facility}"></div>
                <div><label class="field-label" for="tkRes">Resale Markup Above Face / Ticket ($)</label><input id="tkRes" type="number" min="0" class="field-input" data-tk="resale" value="${t.resale}"></div>
                <div><label class="field-label" for="tkPark">Parking / Transit Total ($)</label><input id="tkPark" type="number" min="0" class="field-input" data-tk="parking" value="${t.parking}"></div>
            </div>

            <div class="hero-3-grid">
                <div>
                    <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Advertised Face Value (${t.qty}x)</div>
                    <div class="hero-num">$${baseTotal.toLocaleString('en-US')}</div>
                    <div style="font-size:0.74rem;color:#cbd5e1;">$${t.face} per ticket</div>
                </div>
                <div>
                    <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Hidden Fees, Resale &amp; Parking</div>
                    <div class="hero-num" style="color:#facc15;">+$${allExtras.toLocaleString('en-US')}</div>
                    <div style="font-size:0.74rem;color:#cbd5e1;">+${markupPct}% above face value</div>
                </div>
                <div>
                    <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">True All-In Night Out</div>
                    <div class="hero-num">$${grandTotal.toLocaleString('en-US')}</div>
                    <div style="font-size:0.74rem;color:#cbd5e1;">$${Math.round(grandTotal / t.qty)} real cost per person</div>
                </div>
            </div>

            <div class="verdict-box ${tone}">
                <strong>Reality Check:</strong> ${escapeHtml(verdict)}
            </div>
        `;
        return;
    }

    const f = state.fest;
    const foodTotal = f.days * f.foodPerDay;
    const totalFestCost = f.passPrice + f.passFees + f.hotelAndTravel + foodTotal;
    const costPerAct = Math.round(totalFestCost / Math.max(1, f.mustSeeActs));
    const standaloneTotal = f.mustSeeActs * f.avgClubShowCost;
    const diff = totalFestCost - standaloneTotal;
    const tone = costPerAct <= f.avgClubShowCost ? 'good' : costPerAct <= f.avgClubShowCost * 1.45 ? 'warn' : 'bad';
    const verdict = costPerAct <= f.avgClubShowCost
        ? `Festival Is a Genuine Deal! At $${costPerAct} per must-see artist (vs. ~$${f.avgClubShowCost} for standalone club shows), the wristband saves you ~$${Math.abs(diff).toLocaleString('en-US')} overall.`
        : `Skip the Wristband — See Them at Local Clubs! You are paying $${costPerAct} per must-see act for shorter 45-minute festival sets, vs. ~$${standaloneTotal.toLocaleString('en-US')} total ($${f.avgClubShowCost}/show) to catch full headlining sets locally (+$${diff.toLocaleString('en-US')} extra for the festival).`;

    dom.bodyRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="cfBodyHead" class="panel-title">Festival Pass Value Check &mdash; True Cost Per Must-See Act</h2>
            <button type="button" class="btn-primary" id="copyConcertBtn">Copy Concert Math Verdict</button>
        </div>

        <div class="cf-grid">
            <div><label class="field-label" for="fPass">Festival Wristband Price ($)</label><input id="fPass" type="number" min="1" class="field-input" data-fest="passPrice" value="${f.passPrice}"></div>
            <div><label class="field-label" for="fFees">Ticketing &amp; Shipping Fees ($)</label><input id="fFees" type="number" min="0" class="field-input" data-fest="passFees" value="${f.passFees}"></div>
            <div><label class="field-label" for="fHotel">Hotel + Flights / Travel Share ($)</label><input id="fHotel" type="number" min="0" class="field-input" data-fest="hotelAndTravel" value="${f.hotelAndTravel}"></div>
            <div><label class="field-label" for="fDays">Festival Days</label><input id="fDays" type="number" min="1" max="7" class="field-input" data-fest="days" value="${f.days}"></div>
            <div><label class="field-label" for="fFood">Venue Food &amp; Drinks / Day ($)</label><input id="fFood" type="number" min="0" class="field-input" data-fest="foodPerDay" value="${f.foodPerDay}"></div>
            <div><label class="field-label" for="fActs">Must-See Acts on Lineup</label><input id="fActs" type="number" min="1" max="35" class="field-input" data-fest="mustSeeActs" value="${f.mustSeeActs}"></div>
        </div>

        <div class="hero-3-grid">
            <div>
                <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">All-In Festival Spend</div>
                <div class="hero-num">$${totalFestCost.toLocaleString('en-US')}</div>
                <div style="font-size:0.74rem;color:#cbd5e1;">Pass + fees + travel + $${foodTotal} food</div>
            </div>
            <div>
                <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Real Cost Per Must-See Act</div>
                <div class="hero-num" style="color:#facc15;">$${costPerAct} / act</div>
                <div style="font-size:0.74rem;color:#cbd5e1;">Across ${f.mustSeeActs} bands you care about</div>
            </div>
            <div>
                <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Standalone Club Alternative</div>
                <div class="hero-num">$${standaloneTotal.toLocaleString('en-US')}</div>
                <div style="font-size:0.74rem;color:#cbd5e1;">${f.mustSeeActs} full headlining shows @ $${f.avgClubShowCost}</div>
            </div>
        </div>

        <div class="verdict-box ${tone}">
            <strong>Festival Verdict:</strong> ${escapeHtml(verdict)}
        </div>
    `;
}

function renderAll() {
    renderModeBar();
    renderBody();
}

dom.modeRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    state.mode = btn.dataset.mode;
    renderAll();
});

dom.bodyRoot.addEventListener('click', async (e) => {
    const pBtn = e.target.closest('[data-tpreset]');
    if (pBtn) {
        const hit = TICKET_PRESETS.find(p => p.id === pBtn.dataset.tpreset);
        if (hit) state.ticket = { ...hit };
        renderBody();
        return;
    }

    const copyBtn = e.target.closest('#copyConcertBtn');
    if (copyBtn) {
        let text;
        if (state.mode === 'ticket') {
            const t = state.ticket;
            const base = t.face * t.qty;
            const extras = (t.service + t.facility + t.resale) * t.qty + t.parking;
            text = `CONCERT TICKET FEE AUDIT: Face Value $${base} (${t.qty}x $${t.face}) + Fees/Resale/Parking $${extras} (+${Math.round((extras / Math.max(1, base)) * 100)}%) = $${base + extras} ALL-IN. (cgibsonlab.com/projects/concert-fee-auditor/)`;
        } else {
            const f = state.fest;
            const total = f.passPrice + f.passFees + f.hotelAndTravel + f.days * f.foodPerDay;
            text = `FESTIVAL PASS VALUE AUDIT: $${total} All-In / ${f.mustSeeActs} Must-See Acts = $${Math.round(total / Math.max(1, f.mustSeeActs))}/act vs. ~$${f.mustSeeActs * f.avgClubShowCost} for standalone club shows. (cgibsonlab.com/projects/concert-fee-auditor/)`;
        }
        try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = 'Copied Math Verdict ✓';
            setTimeout(() => { copyBtn.textContent = 'Copy Concert Math Verdict'; }, 2200);
        } catch {
            copyBtn.textContent = 'Copy unavailable';
        }
    }
});

dom.bodyRoot.addEventListener('change', (e) => {
    if (e.target.dataset?.tk) {
        state.ticket[e.target.dataset.tk] = Math.max(0, Number(e.target.value) || 0);
        if (state.ticket.qty < 1) state.ticket.qty = 1;
        renderBody();
        return;
    }
    if (e.target.dataset?.fest) {
        state.fest[e.target.dataset.fest] = Math.max(0, Number(e.target.value) || 0);
        if (state.fest.mustSeeActs < 1) state.fest.mustSeeActs = 1;
        renderBody();
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
