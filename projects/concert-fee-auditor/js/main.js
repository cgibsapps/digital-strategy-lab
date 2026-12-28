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
    { id: 'club930', label: 'Peak Intimate Night (9:30 Club / Olympia Theatre)', face: 42, service: 9, facility: 3, resale: 0, parking: 6, qty: 2 },
    { id: 'halseyHfk', label: 'The Halsey HFK Tour Fee Regret ($85 + Wild Fees)', face: 85, service: 34, facility: 14, resale: 35, parking: 30, qty: 2 },
    { id: 'indie', label: 'Indie Club Direct ($32)', face: 32, service: 7, facility: 3, resale: 0, parking: 10, qty: 2 },
    { id: 'resale', label: 'Resale Markup Trap ($110)', face: 110, service: 44, facility: 14, resale: 85, parking: 45, qty: 2 }
];

const SAMPLE_POSTER_TEXT = `Shaboozey, Jon Bellion, Halsey, Mariah the Scientist, Col3trane, Sabrina Carpenter, The xx, Turnstile, Disclosure, Dijon, Blood Orange, Ethel Cain, The Strokes, David Byrne, Alex G, PinkPantheress, Jack White, Laufey, Clipse, Wet Leg, FKA twigs, Little Simz`;

function parsePosterArtists(rawText) {
    const cleanedLines = String(rawText || '')
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(Boolean)
        .filter(l => !/^(?:friday|saturday|sunday|thursday|day\s+\d+)/i.test(l));

    const names = [];
    const seen = new Set();

    cleanedLines.forEach(line => {
        // Strip "(9:05, Stage Name)" suffixes first
        const stripped = line.replace(/\s*\([^()]+,\s*[^()]+\)\s*$/, '').trim();
        const chunks = stripped.includes(',') && cleanedLines.length <= 4
            ? stripped.split(',')
            : stripped.includes('•')
                ? stripped.split('•')
                : [stripped];

        chunks.forEach(raw => {
            const name = raw.replace(/^[-•*]\s*/, '').trim();
            if (name && name.length <= 60 && !seen.has(name.toLowerCase())) {
                seen.add(name.toLowerCase());
                names.push({ name, picked: false });
            }
        });
    });

    return names.slice(0, 180);
}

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
        avgClubShowCost: 58,
        posterDraft: '',
        posterArtists: []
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
                <button type="button" class="chip-btn" data-mode="festival" aria-pressed="${state.mode === 'festival' ? 'true' : 'false'}">Mode 2: Festival Value Check (Paste Lineup)</button>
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
                <strong>Reality Check:</strong> ${escapeHtml(verdict)} <span style="display:block;margin-top:0.35rem;font-size:0.8rem;opacity:0.86;">Field note: Skipping Halsey on her HFK tour because the fees looked crazy was a genuine mistake (made up for by seeing her three times since), whereas peak intimate rooms like Shaboozey at 9:30 Club or Jon Bellion at The Olympia Theatre in Dublin stay priceless. Just please stop talking during the artist's set instead of downtime.</span>
            </div>
        `;
        return;
    }

    const f = state.fest;
    const pickedFromPoster = f.posterArtists.filter(a => a.picked);
    const activeMustSee = f.posterArtists.length > 0 ? Math.max(1, pickedFromPoster.length) : f.mustSeeActs;

    const foodTotal = f.days * f.foodPerDay;
    const totalFestCost = f.passPrice + f.passFees + f.hotelAndTravel + foodTotal;
    const costPerAct = Math.round(totalFestCost / Math.max(1, activeMustSee));
    const standaloneTotal = activeMustSee * f.avgClubShowCost;
    const diff = totalFestCost - standaloneTotal;
    const tone = costPerAct <= f.avgClubShowCost ? 'good' : costPerAct <= f.avgClubShowCost * 1.45 ? 'warn' : 'bad';
    const verdict = f.posterArtists.length > 0 && pickedFromPoster.length === 0
        ? 'Click the artists you actually want to see from your pasted lineup above to calculate your real Cost Per Must-See Act!'
        : costPerAct <= f.avgClubShowCost
            ? `Festival Is a Genuine Deal! At $${costPerAct} per must-see artist (vs. ~$${f.avgClubShowCost} for standalone club shows), the wristband saves you ~$${Math.abs(diff).toLocaleString('en-US')} overall.`
            : `Skip the Wristband — See Them at Local Clubs! You are paying $${costPerAct} per must-see act for shorter 45-minute festival sets, vs. ~$${standaloneTotal.toLocaleString('en-US')} total ($${f.avgClubShowCost}/show) to catch full headlining sets locally (+$${diff.toLocaleString('en-US')} extra for the festival).`;

    dom.bodyRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="cfBodyHead" class="panel-title">Festival Pass Value Check &mdash; True Cost Per Must-See Act</h2>
            <button type="button" class="btn-primary" id="copyConcertBtn">Copy Concert Math Verdict</button>
        </div>

        <div class="lineup-paste-box">
            <div class="panel-title-row" style="margin-bottom:0.4rem;">
                <label class="field-label" for="posterPasteArea" style="margin:0;">Paste a Real Festival Lineup Poster (Comma List, One Per Line, or <code>Artist (Time, Stage)</code>)</label>
                <button type="button" class="btn-ghost" data-action="load-sample-poster">Load Sample Poster</button>
            </div>
            <textarea id="posterPasteArea" rows="3" class="field-textarea" placeholder="Paste any real festival poster or lineup here, then click Load Lineup Chips to check off only the bands you care about...">${escapeHtml(f.posterDraft)}</textarea>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;margin-top:0.5rem;">
                <button type="button" class="btn-primary" data-action="parse-poster">Load Lineup Chips</button>
                ${f.posterArtists.length ? `<button type="button" class="btn-ghost" data-action="clear-poster">Clear Pasted Lineup</button><span style="font-size:0.78rem;font-weight:700;color:#1e3a8a;">Checked: ${pickedFromPoster.length} of ${f.posterArtists.length} acts</span>` : ''}
            </div>
            ${f.posterArtists.length ? `
                <div class="lineup-chips-wrap" role="group" aria-label="Check off your must-see festival acts">
                    ${f.posterArtists.map((a, idx) => `
                        <button type="button" class="chip-btn" data-toggle-act="${idx}" aria-pressed="${a.picked ? 'true' : 'false'}" style="padding:0.28rem 0.65rem;font-size:0.76rem;">
                            ${a.picked ? '✓ ' : ''}${escapeHtml(a.name)}
                        </button>
                    `).join('')}
                </div>
            ` : ''}
        </div>

        <div class="cf-grid">
            <div><label class="field-label" for="fPass">Festival Wristband Price ($)</label><input id="fPass" type="number" min="1" class="field-input" data-fest="passPrice" value="${f.passPrice}"></div>
            <div><label class="field-label" for="fFees">Ticketing &amp; Shipping Fees ($)</label><input id="fFees" type="number" min="0" class="field-input" data-fest="passFees" value="${f.passFees}"></div>
            <div><label class="field-label" for="fHotel">Hotel + Flights / Travel Share ($)</label><input id="fHotel" type="number" min="0" class="field-input" data-fest="hotelAndTravel" value="${f.hotelAndTravel}"></div>
            <div><label class="field-label" for="fDays">Festival Days</label><input id="fDays" type="number" min="1" max="7" class="field-input" data-fest="days" value="${f.days}"></div>
            <div><label class="field-label" for="fFood">Venue Food &amp; Drinks / Day ($)</label><input id="fFood" type="number" min="0" class="field-input" data-fest="foodPerDay" value="${f.foodPerDay}"></div>
            <div>
                <label class="field-label" for="fActs">Must-See Acts ${f.posterArtists.length ? '(Auto from Poster)' : ''}</label>
                <input id="fActs" type="number" min="1" max="50" class="field-input" data-fest="mustSeeActs" value="${activeMustSee}" ${f.posterArtists.length ? 'disabled' : ''}>
            </div>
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
                <div style="font-size:0.74rem;color:#cbd5e1;">Across ${activeMustSee} act${activeMustSee === 1 ? '' : 's'} you care about</div>
            </div>
            <div>
                <div style="font-size:0.72rem;text-transform:uppercase;color:#93c5fd;font-weight:700;">Standalone Club Alternative</div>
                <div class="hero-num">$${standaloneTotal.toLocaleString('en-US')}</div>
                <div style="font-size:0.74rem;color:#cbd5e1;">${activeMustSee} full headlining shows @ $${f.avgClubShowCost}</div>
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

dom.bodyRoot.addEventListener('input', (e) => {
    if (e.target.id === 'posterPasteArea') {
        state.fest.posterDraft = e.target.value;
    }
});

dom.bodyRoot.addEventListener('click', async (e) => {
    const pBtn = e.target.closest('[data-tpreset]');
    if (pBtn) {
        const hit = TICKET_PRESETS.find(p => p.id === pBtn.dataset.tpreset);
        if (hit) state.ticket = { ...hit };
        renderBody();
        return;
    }

    if (e.target.closest('[data-action="load-sample-poster"]')) {
        state.fest.posterDraft = SAMPLE_POSTER_TEXT;
        state.fest.posterArtists = parsePosterArtists(SAMPLE_POSTER_TEXT).map((a, i) => ({ ...a, picked: i < 6 }));
        renderBody();
        return;
    }

    if (e.target.closest('[data-action="parse-poster"]')) {
        const raw = dom.bodyRoot.querySelector('#posterPasteArea')?.value || state.fest.posterDraft;
        state.fest.posterDraft = raw;
        state.fest.posterArtists = parsePosterArtists(raw);
        renderBody();
        return;
    }

    if (e.target.closest('[data-action="clear-poster"]')) {
        state.fest.posterDraft = '';
        state.fest.posterArtists = [];
        renderBody();
        return;
    }

    const actBtn = e.target.closest('[data-toggle-act]');
    if (actBtn) {
        const idx = Number(actBtn.dataset.toggleAct);
        if (state.fest.posterArtists[idx]) {
            state.fest.posterArtists[idx].picked = !state.fest.posterArtists[idx].picked;
            renderBody();
        }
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
            const picked = f.posterArtists.filter(a => a.picked);
            const cnt = f.posterArtists.length ? Math.max(1, picked.length) : f.mustSeeActs;
            const total = f.passPrice + f.passFees + f.hotelAndTravel + f.days * f.foodPerDay;
            text = [
                `FESTIVAL PASS VALUE AUDIT: $${total} All-In / ${cnt} Must-See Acts = $${Math.round(total / cnt)}/act vs. ~$${cnt * f.avgClubShowCost} for standalone club shows.`,
                ...(picked.length ? [`Checked Acts: ${picked.map(a => a.name).join(', ')}`] : []),
                '(cgibsonlab.com/projects/concert-fee-auditor/)'
            ].join('\n');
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
