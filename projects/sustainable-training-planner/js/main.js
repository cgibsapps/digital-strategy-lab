(function initTrainingApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const DATA = window.TRAINING_PRESETS;
    const MATH = window.TrainingLoadMath;

    let profile = HB.loadProfile();
    let week = DATA.scenarios.burnout.week.map(d => ({ ...d }));
    let baseLoad = DATA.scenarios.burnout.baseLoad;
    let rampPct = DATA.scenarios.burnout.rampPct;
    let lastRes = null;

    const weekGridEl = document.getElementById('trWeekGrid');
    const baseSlider = document.getElementById('trBaseSlider');
    const baseVal = document.getElementById('trBaseVal');
    const rampSlider = document.getElementById('trRampSlider');
    const rampVal = document.getElementById('trRampVal');
    const stressSeg = document.getElementById('trStressSeg');
    const mixBadge = document.getElementById('trMixBadge');
    const zoneBar = document.getElementById('trZoneBar');
    const kpiGrid = document.getElementById('trKpiGrid');
    const chartSvg = document.getElementById('trChartSvg');
    const verdictBox = document.getElementById('trVerdictBox');
    const rampBody = document.getElementById('trRampBody');

    function renderWeekBoard() {
        weekGridEl.innerHTML = week.map((d, idx) => {
            const spec = DATA.sessionTypes[d.type];
            const load = MATH.sessionLoad(d.type, d.mins, DATA.sessionTypes);
            return `
                <div class="tr-day-card">
                    <div class="tr-day-head">
                        <span>${DATA.days[idx]}</span>
                        <span>${load}u</span>
                    </div>
                    <button type="button" class="tr-type-btn" data-cycle-day="${idx}" style="background:${spec.color};color:${spec.text};" title="Click to change workout type">
                        ${spec.short}
                    </button>
                    <div class="tr-day-min">
                        <input type="number" min="0" max="150" step="5" value="${d.mins}" data-min-day="${idx}" aria-label="${DATA.days[idx]} minutes"${d.type === 'rest' ? ' disabled' : ''}>
                        <span>min</span>
                    </div>
                </div>
            `;
        }).join('');

        weekGridEl.querySelectorAll('[data-cycle-day]').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.cycleDay);
                const curPos = DATA.typeOrder.indexOf(week[idx].type);
                const nextType = DATA.typeOrder[(curPos + 1) % DATA.typeOrder.length];
                const spec = DATA.sessionTypes[nextType];
                week[idx] = { type: nextType, mins: spec.defaultMin };
                renderAll();
            });
        });

        weekGridEl.querySelectorAll('[data-min-day]').forEach(inp => {
            inp.addEventListener('change', () => {
                const idx = Number(inp.dataset.minDay);
                week[idx].mins = HB.clamp(Number(inp.value) || 0, 0, 150);
                renderAll();
            });
        });
    }

    function renderChart(res) {
        const W = 760, H = 285;
        const P = { left: 48, right: 24, top: 22, bottom: 38 };
        const pw = W - P.left - P.right;
        const ph = H - P.top - P.bottom;

        const maxVal = Math.max(450, ...res.weeks.map(w => Math.max(w.fitness, w.fatigue, w.plannedLoad)));
        const xAt = i => P.left + (i / 11) * pw;
        const yAt = v => P.top + ph - (v / maxVal) * ph;

        const yGrid = [0, 0.25, 0.5, 0.75, 1].map(f => {
            const v = Math.round(maxVal * f);
            const y = yAt(v);
            return `
                <line x1="${P.left}" y1="${y.toFixed(1)}" x2="${W - P.right}" y2="${y.toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
                <text x="${P.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${v}</text>
            `;
        }).join('');

        // Overload danger bands
        const dangerRects = res.weeks.map((w, i) => {
            if (!w.overloaded) return '';
            const bw = pw / 11;
            const x = Math.max(P.left, xAt(i) - bw / 2);
            return `<rect x="${x.toFixed(1)}" y="${P.top}" width="${bw.toFixed(1)}" height="${ph}" fill="rgba(184,74,57,0.13)" />`;
        }).join('');

        const fitPath = res.weeks.map((w, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(w.fitness).toFixed(1)}`).join(' ');
        const fatPath = res.weeks.map((w, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(w.fatigue).toFixed(1)}`).join(' ');

        const xLabels = res.weeks.map((w, i) => `
            <text x="${xAt(i).toFixed(1)}" y="${H - 15}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">W${w.week}</text>
            <circle cx="${xAt(i).toFixed(1)}" cy="${yAt(w.fitness).toFixed(1)}" r="3.6" fill="#2F6F5E" />
            <circle cx="${xAt(i).toFixed(1)}" cy="${yAt(w.fatigue).toFixed(1)}" r="3.6" fill="${w.overloaded ? '#B84A39' : '#C27D28'}" />
        `).join('');

        let crashFlag = '';
        if (res.burnoutWeek) {
            const cx = xAt(res.burnoutWeek - 1);
            crashFlag = `
                <line x1="${cx.toFixed(1)}" y1="${P.top}" x2="${cx.toFixed(1)}" y2="${P.top + ph}" stroke="#B84A39" stroke-width="1.6" stroke-dasharray="4,3" />
                <rect x="${Math.min(W - 135, Math.max(P.left + 4, cx - 55)).toFixed(1)}" y="${P.top + 3}" width="118" height="20" rx="5" fill="#B84A39" />
                <text x="${Math.min(W - 76, Math.max(P.left + 63, cx + 4)).toFixed(1)}" y="${P.top + 16}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="#FFFFFF">Overload Wk ${res.burnoutWeek}</text>
            `;
        }

        chartSvg.innerHTML = `
            ${dangerRects}
            ${yGrid}
            <path d="${fitPath}" fill="none" stroke="#2F6F5E" stroke-width="2.8" />
            <path d="${fatPath}" fill="none" stroke="#C27D28" stroke-width="2.4" stroke-dasharray="5,3" />
            ${xLabels}
            ${crashFlag}
        `;
    }

    function renderAll() {
        baseSlider.value = baseLoad;
        baseVal.textContent = `${baseLoad} units`;
        rampSlider.value = rampPct;
        rampVal.textContent = `+${rampPct}% / wk`;
        stressSeg.querySelectorAll('[data-stress]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.stress === profile.lifeStressLevel ? 'true' : 'false');
        });

        renderWeekBoard();
        const res = MATH.analyzeWeek(week, DATA.sessionTypes, baseLoad, rampPct, profile.lifeStressLevel);
        lastRes = res;

        mixBadge.textContent = `${res.easyPct}% Easy · ${res.grayPct}% Gray · ${res.hardPct}% Hard`;
        zoneBar.innerHTML = `
            <div style="width:${res.easyPct}%;background:#2F6F5E;" title="Zone 1–2 Easy"></div>
            <div style="width:${res.grayPct}%;background:#C27D28;" title="Gray-Zone Moderate-Hard"></div>
            <div style="width:${res.hardPct}%;background:#B84A39;" title="Threshold / HIIT"></div>
        `;

        const acwrClass = res.maxAcwr > 1.3 ? 'is-bad' : (res.maxAcwr > 1.22 ? 'is-warn' : 'is-good');
        kpiGrid.innerHTML = `
            <div class="hb-kpi ${acwrClass}">
                <div class="hb-kpi-label">Week 1 ACWR</div>
                <div class="hb-kpi-value">${res.w1Acwr}x</div>
                <div class="hb-kpi-sub">Target 0.80&ndash;1.25x sweet spot</div>
            </div>
            <div class="hb-kpi ${res.grayPct > 30 ? 'is-bad' : 'is-good'}">
                <div class="hb-kpi-label">Gray-Zone Share</div>
                <div class="hb-kpi-value">${res.grayPct}%</div>
                <div class="hb-kpi-sub">${res.grayPct > 30 ? 'Junk-mile trap active' : 'Clean 80/20 separation'}</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Weekly Load</div>
                <div class="hb-kpi-value">${res.weeklyLoad} u</div>
                <div class="hb-kpi-sub">${res.activeDays} active days / week</div>
            </div>
            <div class="hb-kpi ${res.burnoutWeek ? 'is-bad' : 'is-good'}">
                <div class="hb-kpi-label">12-Wk Trajectory</div>
                <div class="hb-kpi-value">${res.burnoutWeek ? `Crash Wk ${res.burnoutWeek}` : `${res.w12Fitness} Fit`}</div>
                <div class="hb-kpi-sub">${res.statusLabel}</div>
            </div>
        `;

        renderChart(res);

        verdictBox.className = `hb-verdict ${res.statusTier === 'bad' ? 'is-bad' : (res.statusTier === 'warn' ? 'is-warn' : '')}`;
        verdictBox.innerHTML = `<strong>${res.verdictTitle}</strong><p>${res.verdictBody}</p>`;

        const snaps = [res.weeks[0], res.weeks[1], res.weeks[2], res.weeks[3]];
        rampBody.innerHTML = snaps.map(w => {
            const tier = w.acwr > 1.3 ? 'bad' : (w.acwr > 1.22 ? 'warn' : 'good');
            const lbl = w.acwr > 1.3 ? 'Red Overload' : (w.acwr > 1.22 ? 'Amber Caution' : 'Green Sweet Spot');
            return `
                <tr>
                    <td><strong>Week ${w.week}</strong></td>
                    <td>${w.plannedLoad} u</td>
                    <td>${w.fitness} u</td>
                    <td><code>${w.acwr}x</code></td>
                    <td><span class="hb-pill ${tier}">${lbl}</span></td>
                </tr>
            `;
        }).join('');
    }

    document.getElementById('trPresetBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        const sc = DATA.scenarios[btn.dataset.preset];
        if (!sc) return;
        week = sc.week.map(d => ({ ...d }));
        baseLoad = sc.baseLoad;
        rampPct = sc.rampPct;
        renderAll();
    });

    document.getElementById('trDownshiftBtn').addEventListener('click', () => {
        week = MATH.autoDownshift(week);
        rampPct = Math.min(rampPct, 5);
        renderAll();
    });

    baseSlider.addEventListener('input', () => { baseLoad = Number(baseSlider.value); renderAll(); });
    rampSlider.addEventListener('input', () => { rampPct = Number(rampSlider.value); renderAll(); });

    stressSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-stress]');
        if (!btn) return;
        profile = HB.saveProfile({ lifeStressLevel: btn.dataset.stress });
        renderAll();
    });

    document.getElementById('trCopyPlanBtn').addEventListener('click', (e) => {
        if (!lastRes) return;
        const dayLines = week.map((d, i) => `- ${DATA.days[i]}: ${DATA.sessionTypes[d.type].label}${d.mins ? ` (${d.mins} min)` : ''}`).join('\n');
        const txt = [
            'OUR HUMAN BATTERIES — SUSTAINABLE TRAINING LOAD PLAN',
            `Weekly Load: ${lastRes.weeklyLoad} units | ACWR: ${lastRes.w1Acwr}x | Life Stress: ${profile.lifeStressLevel}`,
            `Cardio Mix: ${lastRes.easyPct}% Easy / ${lastRes.grayPct}% Gray Zone / ${lastRes.hardPct}% Hard`,
            `Verdict: ${lastRes.verdictTitle}`,
            '7-Day Template:',
            dayLines
        ].join('\n');
        HB.copyText(txt, e.currentTarget, 'Plan Copied ✓');
    });

    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
        renderAll();
    });

    renderAll();
})();
