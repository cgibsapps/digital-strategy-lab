(function initPostMealApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const DATA = window.MEAL_PRESETS;
    const MATH = window.PostMealMath;

    let profile = HB.loadProfile();
    let activeKey = 'pastry';
    let meal = { ...DATA.archetypes.pastry };
    let mealTimeMin = 750; // 12:30 PM
    let fiberFirst = false;
    let walkMin = 0;
    let lastRes = null;

    const presetRow = document.getElementById('pmPresetRow');
    const noteEl = document.getElementById('pmMealNote');
    const timeEl = document.getElementById('pmMealTime');
    const fiberToggle = document.getElementById('pmFiberToggle');
    const walkSlider = document.getElementById('pmWalkSlider');
    const walkVal = document.getElementById('pmWalkVal');
    const carbSl = document.getElementById('pmCarbSl');
    const fiberSl = document.getElementById('pmFiberSl');
    const protSl = document.getElementById('pmProtSl');
    const fatSl = document.getElementById('pmFatSl');
    const kpiGrid = document.getElementById('pmKpiGrid');
    const chartSvg = document.getElementById('pmChartSvg');
    const verdictBox = document.getElementById('pmVerdictBox');

    function syncInputs() {
        carbSl.value = meal.refinedCarb;
        fiberSl.value = meal.fiber;
        protSl.value = meal.protein;
        fatSl.value = meal.fat;
        document.getElementById('pmCarbVal').textContent = meal.refinedCarb;
        document.getElementById('pmFiberVal').textContent = meal.fiber;
        document.getElementById('pmProtVal').textContent = meal.protein;
        document.getElementById('pmFatVal').textContent = meal.fat;
        walkSlider.value = walkMin;
        walkVal.textContent = `${walkMin} min`;
        fiberToggle.checked = fiberFirst;
        noteEl.textContent = meal.note || 'Custom plate composition active.';
    }

    function renderChart(res) {
        const W = 760, H = 295;
        const P = { left: 48, right: 22, top: 22, bottom: 42 };
        const pw = W - P.left - P.right;
        const ph = H - P.top - P.bottom;
        const xAt = dt => P.left + (dt / 240) * pw;
        const yAt = v => P.top + ph - (v / 100) * ph;

        // Circadian trough band if overlapping this 4-hr window
        const tStart = Math.max(0, res.troughCenter - 55 - mealTimeMin);
        const tEnd = Math.min(240, res.troughCenter + 55 - mealTimeMin);
        const troughRect = tEnd > tStart
            ? `<rect x="${xAt(tStart).toFixed(1)}" y="${P.top}" width="${(xAt(tEnd) - xAt(tStart)).toFixed(1)}" height="${ph}" fill="rgba(51,78,104,0.10)" />
               <text x="${xAt((tStart + tEnd) / 2).toFixed(1)}" y="${P.top + 14}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#334E68">Circadian Dip</text>`
            : '';

        const yGrid = [0, 25, 50, 75, 100].map(v => `
            <line x1="${P.left}" y1="${yAt(v)}" x2="${W - P.right}" y2="${yAt(v)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${P.left - 8}" y="${yAt(v) + 4}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${v}</text>
        `).join('');

        const xTicks = [0, 60, 120, 180, 240].map(dt => `
            <line x1="${xAt(dt)}" y1="${P.top}" x2="${xAt(dt)}" y2="${P.top + ph}" stroke="#EFEAE0" stroke-width="1" />
            <text x="${xAt(dt)}" y="${P.top + ph + 16}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#1C2228">${HB.formatTime(mealTimeMin + dt)}</text>
            <text x="${xAt(dt)}" y="${P.top + ph + 30}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#586069">+${dt / 60}h</text>
        `).join('');

        const basePath = res.baseline.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xAt(pt.dt).toFixed(1)},${yAt(pt.energy).toFixed(1)}`).join(' ');
        const actPath = res.active.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xAt(pt.dt).toFixed(1)},${yAt(pt.energy).toFixed(1)}`).join(' ');
        const glucPath = res.active.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xAt(pt.dt).toFixed(1)},${yAt(pt.glucoseIdx).toFixed(1)}`).join(' ');

        const modified = fiberFirst || walkMin > 0;
        const crashPt = res.active.points.reduce((m, p) => p.energy < m.energy ? p : m, res.active.points[0]);

        chartSvg.innerHTML = `
            ${troughRect}
            ${yGrid}
            ${xTicks}
            <line x1="${P.left}" y1="${yAt(50)}" x2="${W - P.right}" y2="${yAt(50)}" stroke="#B84A39" stroke-width="1.2" stroke-dasharray="4,4" opacity="0.6" />
            <path d="${glucPath}" fill="none" stroke="#C27D28" stroke-width="1.8" stroke-dasharray="5,4" opacity="0.78" />
            ${modified ? `<path d="${basePath}" fill="none" stroke="#B84A39" stroke-width="2" stroke-dasharray="4,3" opacity="0.65" />` : ''}
            <path d="${actPath}" fill="none" stroke="${res.tier === 'bad' ? '#B84A39' : '#2F6F5E'}" stroke-width="3" stroke-linejoin="round" />
            <circle cx="${xAt(crashPt.dt).toFixed(1)}" cy="${yAt(crashPt.energy).toFixed(1)}" r="5" fill="${res.tier === 'bad' ? '#B84A39' : '#2F6F5E'}" stroke="#FFFDF9" stroke-width="1.8" />
        `;
    }

    function renderAll() {
        syncInputs();
        const res = MATH.simulateCurve(meal, mealTimeMin, fiberFirst, walkMin, profile.wakeTimeMin, profile.chronotype);
        lastRes = res;

        const floorCls = res.active.minEnergy < 48 ? 'is-bad' : (res.active.minEnergy < 64 ? 'is-warn' : 'is-good');
        kpiGrid.innerHTML = `
            <div class="hb-kpi ${floorCls}">
                <div class="hb-kpi-label">Afternoon Clarity Floor</div>
                <div class="hb-kpi-value">${res.active.minEnergy} / 100</div>
                <div class="hb-kpi-sub">${res.floorGain > 0 ? `+${res.floorGain} pts vs. baseline` : 'Lowest point in 4h window'}</div>
            </div>
            <div class="hb-kpi ${res.active.swing >= 45 ? 'is-bad' : (res.active.swing >= 26 ? 'is-warn' : 'is-good')}">
                <div class="hb-kpi-label">Glycemic Swing</div>
                <div class="hb-kpi-value">+${res.active.swing} pts</div>
                <div class="hb-kpi-sub">${res.peakReductionPct > 0 ? `${res.peakReductionPct}% smoother than unmodified` : 'Relative spike amplitude'}</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Dip Window</div>
                <div class="hb-kpi-value">${HB.formatTime(res.active.crashTimeMin)}</div>
                <div class="hb-kpi-sub">Lowest projected alertness</div>
            </div>
            <div class="hb-kpi is-good">
                <div class="hb-kpi-label">Active Buffers</div>
                <div class="hb-kpi-value">${(fiberFirst ? 1 : 0) + (walkMin >= 10 ? 1 : 0)} / 2</div>
                <div class="hb-kpi-sub">${fiberFirst ? 'Fiber-1st' : 'Mixed order'} &middot; ${walkMin}m walk</div>
            </div>
        `;

        renderChart(res);

        verdictBox.className = `hb-verdict ${res.tier === 'bad' ? 'is-bad' : (res.tier === 'warn' ? 'is-warn' : '')}`;
        verdictBox.innerHTML = `<strong>${res.verdictTitle}</strong><p>${res.verdictBody}</p>`;
    }

    presetRow.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-meal]');
        if (!btn) return;
        activeKey = btn.dataset.meal;
        meal = { ...DATA.archetypes[activeKey] };
        presetRow.querySelectorAll('[data-meal]').forEach(b => {
            b.classList.toggle('amber', b === btn);
            b.classList.toggle('subtle', b !== btn);
        });
        renderAll();
    });

    timeEl.addEventListener('change', () => {
        mealTimeMin = HB.parseTime24(timeEl.value, 750);
        renderAll();
    });

    fiberToggle.addEventListener('change', () => {
        fiberFirst = fiberToggle.checked;
        renderAll();
    });

    walkSlider.addEventListener('input', () => {
        walkMin = Number(walkSlider.value);
        renderAll();
    });

    document.getElementById('pmQuickWalkBtn').addEventListener('click', () => {
        walkMin = walkMin === 12 ? 0 : 12;
        renderAll();
    });

    [carbSl, fiberSl, protSl, fatSl].forEach(sl => {
        sl.addEventListener('input', () => {
            meal = {
                ...meal,
                label: 'Custom Plate',
                refinedCarb: Number(carbSl.value),
                fiber: Number(fiberSl.value),
                protein: Number(protSl.value),
                fat: Number(fatSl.value),
                note: 'Custom meal composition — watch how adding fiber/protein or a brief walk blunts the afternoon crash.'
            };
            renderAll();
        });
    });

    document.getElementById('pmExportIcsBtn').addEventListener('click', () => {
        const walkStart = mealTimeMin + 25;
        HB.downloadICS([{
            title: '12-Min Post-Lunch Walk (Flatten 3 PM Crash)',
            description: 'Light movement uses GLUT4 muscle uptake to clear post-meal glucose before your afternoon focus dip. Generated by Our Human Batteries.',
            startHour: Math.floor(walkStart / 60),
            startMin: walkStart % 60,
            durationMin: 15,
            rrule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'
        }], 'post-lunch-walk-reset.ics');
    });

    document.getElementById('pmCopyBtn').addEventListener('click', (e) => {
        if (!lastRes) return;
        const txt = [
            'OUR HUMAN BATTERIES — POST-MEAL ENERGY PROTOCOL',
            `Meal: ${meal.label} at ${HB.formatTime(mealTimeMin)}`,
            `Levers: ${fiberFirst ? 'Fiber & Protein First (ON)' : 'Standard Order'} | Post-Meal Walk: ${walkMin} min`,
            `Afternoon Clarity Floor: ${lastRes.active.minEnergy}/100 (${lastRes.floorGain > 0 ? `+${lastRes.floorGain} pts rescued` : 'baseline'})`,
            `Verdict: ${lastRes.verdictTitle}`
        ].join('\n');
        HB.copyText(txt, e.currentTarget, 'Protocol Copied ✓');
    });

    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
        renderAll();
    });

    renderAll();
})();
