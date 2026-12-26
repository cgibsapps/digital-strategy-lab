(function initSleepXrayApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const DATA = window.SLEEP_XRAY_PRESETS;
    const MATH = window.SleepXrayMath;

    let profile = HB.loadProfile();
    let cfg = { ...DATA.scenarios.nightcap };
    let lastRes = null;

    const drinksSl = document.getElementById('sxDrinksSlider');
    const timingSl = document.getElementById('sxTimingSlider');
    const tempSl = document.getElementById('sxTempSlider');
    const showerToggle = document.getElementById('sxShowerToggle');
    const lateMealToggle = document.getElementById('sxLateMealToggle');

    const drinksVal = document.getElementById('sxDrinksVal');
    const timingVal = document.getElementById('sxTimingVal');
    const tempVal = document.getElementById('sxTempVal');
    const kpiGrid = document.getElementById('sxKpiGrid');
    const compBadge = document.getElementById('sxCompBadge');
    const stageBar = document.getElementById('sxStageBar');
    const hypnoSvg = document.getElementById('sxHypnoSvg');
    const verdictBox = document.getElementById('sxVerdictBox');

    function syncControls() {
        drinksSl.value = cfg.drinks;
        timingSl.value = cfg.drinkHrsPreBed;
        tempSl.value = cfg.roomTempF;
        showerToggle.checked = cfg.warmShower;
        lateMealToggle.checked = cfg.lateMeal;
        drinksVal.textContent = `${cfg.drinks} ${cfg.drinks === 1 ? 'drink' : 'drinks'}`;
        timingVal.textContent = `${Number(cfg.drinkHrsPreBed).toFixed(1)} hrs`;
        tempVal.textContent = `${cfg.roomTempF}°F`;
    }

    function renderHypnogram(res) {
        const W = 760, H = 270;
        const P = { left: 66, right: 20, top: 20, bottom: 38 };
        const pw = W - P.left - P.right;
        const ph = H - P.top - P.bottom;

        const stageY = {
            awake: P.top + 14,
            rem:   P.top + ph * 0.34,
            light: P.top + ph * 0.66,
            deep:  P.top + ph - 12
        };
        const stageColor = {
            awake: '#B84A39',
            rem:   '#C27D28',
            light: '#8DA2B5',
            deep:  '#334E68'
        };

        const yRows = [
            { key: 'awake', label: 'Awake' },
            { key: 'rem',   label: 'REM' },
            { key: 'light', label: 'Light' },
            { key: 'deep',  label: 'Deep N3' }
        ].map(r => `
            <line x1="${P.left}" y1="${stageY[r.key].toFixed(1)}" x2="${W - P.right}" y2="${stageY[r.key].toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${P.left - 8}" y="${(stageY[r.key] + 4).toFixed(1)}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600" fill="${stageColor[r.key]}">${r.label}</text>
        `).join('');

        // Shade second half of the night (Hours 4..8 — REM-critical rebound zone)
        const midX = P.left + pw * 0.5;
        const secondHalfShade = `
            <rect x="${midX.toFixed(1)}" y="${P.top}" width="${(pw * 0.5).toFixed(1)}" height="${ph}" fill="rgba(194,125,40,0.06)" />
            <text x="${(midX + pw * 0.25).toFixed(1)}" y="${P.top + 11}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#9A5F16">Second Half (REM &amp; Rebound Window)</text>
        `;

        // Clock labels anchored to user's shared Bedtime
        const xTicks = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(hr => {
            const x = P.left + (hr / 8) * pw;
            return `
                <line x1="${x.toFixed(1)}" y1="${P.top}" x2="${x.toFixed(1)}" y2="${P.top + ph}" stroke="#EFEAE0" stroke-width="1" />
                <text x="${x.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${HB.formatTime(profile.bedTimeMin + hr * 60).replace(':00 ', '')}</text>
            `;
        }).join('');

        // Stepped hypnogram path + color-coded epoch bars
        const epW = pw / res.epochs.length;
        let pathD = '';
        const epochBars = [];

        res.epochs.forEach((st, idx) => {
            const x1 = P.left + idx * epW;
            const x2 = x1 + epW;
            const y = stageY[st];
            if (idx === 0) pathD += `M${x1.toFixed(1)},${y.toFixed(1)} L${x2.toFixed(1)},${y.toFixed(1)}`;
            else pathD += ` L${x1.toFixed(1)},${y.toFixed(1)} L${x2.toFixed(1)},${y.toFixed(1)}`;

            epochBars.push(`<rect x="${x1.toFixed(1)}" y="${(y - 6).toFixed(1)}" width="${(epW + 0.5).toFixed(1)}" height="12" rx="2" fill="${stageColor[st]}" opacity="0.88" />`);
        });

        hypnoSvg.innerHTML = `
            ${secondHalfShade}
            ${yRows}
            ${xTicks}
            <path d="${pathD}" fill="none" stroke="#1C2228" stroke-width="1.6" opacity="0.55" />
            ${epochBars.join('')}
        `;
    }

    function renderAll() {
        syncControls();
        const res = MATH.simulateNight(cfg);
        lastRes = res;

        const qCls = res.tier === 'bad' ? 'is-bad' : (res.tier === 'warn' ? 'is-warn' : 'is-good');
        kpiGrid.innerHTML = `
            <div class="hb-kpi ${qCls}">
                <div class="hb-kpi-label">Restorative Score</div>
                <div class="hb-kpi-value">${res.qualityScore} / 100</div>
                <div class="hb-kpi-sub">${res.sleepHrs}h net sleep logged</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Time to Fall Asleep</div>
                <div class="hb-kpi-value">${res.onsetMin} min</div>
                <div class="hb-kpi-sub">${cfg.drinks > 0 ? 'Sedation illusion faster' : 'Natural sleep onset'}</div>
            </div>
            <div class="hb-kpi ${res.remPct < 16 ? 'is-bad' : 'is-good'}">
                <div class="hb-kpi-label">REM Sleep Share</div>
                <div class="hb-kpi-value">${res.remPct}%</div>
                <div class="hb-kpi-sub">Healthy target ~20&ndash;25%</div>
            </div>
            <div class="hb-kpi ${res.midNightWakes >= 3 ? 'is-bad' : (res.midNightWakes >= 1 ? 'is-warn' : 'is-good')}">
                <div class="hb-kpi-label">Mid-Night Wakes</div>
                <div class="hb-kpi-value">${res.midNightWakes}</div>
                <div class="hb-kpi-sub">Deep N3: ${res.deepPct}% of night</div>
            </div>
        `;

        compBadge.textContent = `Deep ${res.deepPct}% · REM ${res.remPct}% · Light ${res.lightPct}% · Awake ${res.awakePct}%`;
        stageBar.innerHTML = `
            <div style="width:${res.deepPct}%;background:#334E68;" title="Deep Slow-Wave N3"></div>
            <div style="width:${res.remPct}%;background:#C27D28;" title="REM Sleep"></div>
            <div style="width:${res.lightPct}%;background:#8DA2B5;" title="Light N1/N2"></div>
            <div style="width:${res.awakePct}%;background:#B84A39;" title="Awake / Micro-Wakes"></div>
        `;

        renderHypnogram(res);

        verdictBox.className = `hb-verdict ${res.tier === 'bad' ? 'is-bad' : (res.tier === 'warn' ? 'is-warn' : '')}`;
        verdictBox.innerHTML = `<strong>${res.verdictTitle}</strong><p>${res.verdictBody}</p>`;
    }

    document.getElementById('sxPresetBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        const sc = DATA.scenarios[btn.dataset.preset];
        if (!sc) return;
        cfg = { ...sc };
        document.querySelectorAll('#sxPresetBar [data-preset]').forEach(b => {
            b.classList.toggle('amber', b === btn);
            b.classList.toggle('subtle', b !== btn);
        });
        renderAll();
    });

    drinksSl.addEventListener('input', () => { cfg.drinks = Number(drinksSl.value); renderAll(); });
    timingSl.addEventListener('input', () => { cfg.drinkHrsPreBed = Number(timingSl.value); renderAll(); });
    tempSl.addEventListener('input', () => { cfg.roomTempF = Number(tempSl.value); renderAll(); });
    showerToggle.addEventListener('change', () => { cfg.warmShower = showerToggle.checked; renderAll(); });
    lateMealToggle.addEventListener('change', () => { cfg.lateMeal = lateMealToggle.checked; renderAll(); });

    document.getElementById('sxCopyBtn').addEventListener('click', (e) => {
        if (!lastRes) return;
        const txt = [
            'OUR HUMAN BATTERIES — SLEEP ARCHITECTURE SETUP',
            `Bedtime Anchor: ${HB.formatTime(profile.bedTimeMin)} | Room Temp: ${cfg.roomTempF}°F | Warm Shower 90m Pre-Bed: ${cfg.warmShower ? 'Yes' : 'No'}`,
            `Evening Drinks: ${cfg.drinks} (finished ${cfg.drinkHrsPreBed}h pre-bed) | Late Heavy Meal: ${cfg.lateMeal ? 'Yes' : 'No'}`,
            `Projected Architecture: Restorative Score ${lastRes.qualityScore}/100 | Deep ${lastRes.deepPct}% | REM ${lastRes.remPct}% | Mid-Night Wakes: ${lastRes.midNightWakes}`,
            `Verdict: ${lastRes.verdictTitle}`
        ].join('\n');
        HB.copyText(txt, e.currentTarget, 'Setup Copied ✓');
    });

    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
        renderAll();
    });

    renderAll();
})();
