(function initCaffeineApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const PRESETS = window.CAFFEINE_PRESETS;
    const MATH = window.CaffeineMath;

    let profile = HB.loadProfile();
    let mode = 'curve48';
    let drinks = PRESETS.scenarios.tuesday.drinks.map(d => ({ ...d }));
    let uidCounter = 10;
    let dragUid = null;
    let lastSeries = null;

    const debtState = {
        need: 7.8,
        weekday: 6.2,
        weekend: 9.2
    };

    // DOM refs
    const view48 = document.getElementById('cafView48');
    const viewDebt = document.getElementById('cafViewDebt');
    const drinkListEl = document.getElementById('cafDrinkList');
    const addGridEl = document.getElementById('cafAddGrid');
    const totalMgEl = document.getElementById('cafTotalMgBadge');
    const kpiGridEl = document.getElementById('cafKpiGrid');
    const chartSvg = document.getElementById('cafChartSvg');
    const verdictBox = document.getElementById('cafVerdictBox');
    const metabSeg = document.getElementById('cafMetabSeg');

    const debtNeedSlider = document.getElementById('debtNeedSlider');
    const debtWeekdaySlider = document.getElementById('debtWeekdaySlider');
    const debtWeekendSlider = document.getElementById('debtWeekendSlider');
    const debtNeedVal = document.getElementById('debtNeedVal');
    const debtWeekdayVal = document.getElementById('debtWeekdayVal');
    const debtWeekendVal = document.getElementById('debtWeekendVal');
    const debtKpiGrid = document.getElementById('debtKpiGrid');
    const debtChartSvg = document.getElementById('debtChartSvg');
    const debtVerdictBox = document.getElementById('debtVerdictBox');

    function syncMetabButtons() {
        metabSeg.querySelectorAll('[data-hl]').forEach(btn => {
            btn.setAttribute('aria-pressed', Number(btn.dataset.hl) === Number(profile.caffeineHalfLifeHrs) ? 'true' : 'false');
        });
    }

    function renderAddButtons() {
        addGridEl.innerHTML = PRESETS.drinksCatalog.map(item => `
            <button type="button" class="caf-add-btn" data-add-type="${item.id}">
                <strong>+ ${item.short}</strong>
                <span>${item.mg} mg</span>
            </button>
        `).join('');
        addGridEl.querySelectorAll('[data-add-type]').forEach(btn => {
            btn.addEventListener('click', () => {
                const spec = PRESETS.drinksCatalog.find(c => c.id === btn.dataset.addType);
                if (!spec) return;
                const lastTime = drinks.length ? drinks[drinks.length - 1].timeMin : 480;
                const newTime = HB.clamp(lastTime + 120, 300, 1260);
                drinks.push({
                    uid: `d${++uidCounter}`,
                    type: spec.id,
                    short: spec.short,
                    mg: spec.mg,
                    timeMin: newTime
                });
                drinks.sort((a, b) => a.timeMin - b.timeMin);
                renderAll();
            });
        });
    }

    function renderDrinkList() {
        if (!drinks.length) {
            drinkListEl.innerHTML = `<p class="hb-help">Zero caffeine scheduled — add a drink below to model your curve.</p>`;
            return;
        }
        drinkListEl.innerHTML = drinks.map(d => `
            <div class="caf-drink-row">
                <div class="caf-drink-meta">
                    <strong>${d.short} (${d.mg} mg)</strong>
                    <span>${HB.formatTime(d.timeMin)}</span>
                </div>
                <div class="caf-drink-controls">
                    <button type="button" class="hb-btn sm subtle" data-nudge="${d.uid}" data-delta="-15" aria-label="Move 15 minutes earlier">&minus;15m</button>
                    <button type="button" class="hb-btn sm subtle" data-nudge="${d.uid}" data-delta="15" aria-label="Move 15 minutes later">+15m</button>
                    <button type="button" class="hb-btn sm subtle" data-remove="${d.uid}" aria-label="Remove drink">&times;</button>
                </div>
            </div>
        `).join('');

        drinkListEl.querySelectorAll('[data-nudge]').forEach(btn => {
            btn.addEventListener('click', () => {
                const dr = drinks.find(x => x.uid === btn.dataset.nudge);
                if (!dr) return;
                dr.timeMin = HB.clamp(dr.timeMin + Number(btn.dataset.delta), 240, 1380);
                renderAll();
            });
        });
        drinkListEl.querySelectorAll('[data-remove]').forEach(btn => {
            btn.addEventListener('click', () => {
                drinks = drinks.filter(x => x.uid !== btn.dataset.remove);
                renderAll();
            });
        });
    }

    // SVG Chart Coordinates
    const W = 760, H = 320;
    const PAD = { left: 50, right: 24, top: 24, bottom: 58 };
    const PW = W - PAD.left - PAD.right;
    const PH = H - PAD.top - PAD.bottom;

    function xForMin(tMin) {
        return PAD.left + (tMin / 2880) * PW;
    }

    function minForX(svgX) {
        return ((svgX - PAD.left) / PW) * 2880;
    }

    function yForCaf(mg, maxCaf) {
        return PAD.top + PH - (mg / maxCaf) * PH;
    }

    function yForAd(ad) {
        return PAD.top + PH - (ad / 100) * PH;
    }

    function render48Chart(res) {
        const { points, maxCaf, day1Bed, bedtimeCaf, peakCrashTime } = res;

        // Build sleep window shaded rectangles
        const sleepRects = [];
        let inSleep = false;
        let sStart = 0;
        points.forEach((p, idx) => {
            if (p.asleep && !inSleep) {
                inSleep = true;
                sStart = p.t;
            } else if ((!p.asleep || idx === points.length - 1) && inSleep) {
                inSleep = false;
                const x1 = xForMin(sStart);
                const x2 = xForMin(p.t);
                sleepRects.push(`<rect x="${x1.toFixed(1)}" y="${PAD.top}" width="${Math.max(2, x2 - x1).toFixed(1)}" height="${PH}" fill="rgba(51,78,104,0.10)" />`);
            }
        });

        // Gridlines & Y-axis labels
        const yTicks = [0, Math.round(maxCaf * 0.25), Math.round(maxCaf * 0.5), Math.round(maxCaf * 0.75), maxCaf];
        const yLines = yTicks.map(v => {
            const y = yForCaf(v, maxCaf);
            return `
                <line x1="${PAD.left}" y1="${y.toFixed(1)}" x2="${W - PAD.right}" y2="${y.toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
                <text x="${PAD.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${v}mg</text>
            `;
        }).join('');

        // X-axis labels every 6 hours
        const xHours = [0, 6, 12, 18, 24, 30, 36, 42, 48];
        const xLabels = xHours.map(h => {
            const x = xForMin(h * 60);
            const h24 = h % 24;
            const lbl = h24 === 0 ? (h === 0 ? '12A D1' : (h === 24 ? '12A D2' : '12A')) : (h24 === 12 ? '12P' : (h24 < 12 ? `${h24}A` : `${h24 - 12}P`));
            return `
                <line x1="${x.toFixed(1)}" y1="${PAD.top}" x2="${x.toFixed(1)}" y2="${PAD.top + PH}" stroke="${h === 24 ? '#C9BFA9' : '#EFEAE0'}" stroke-width="${h === 24 ? 1.5 : 1}" stroke-dasharray="${h === 24 ? '4,3' : ''}" />
                <text x="${x.toFixed(1)}" y="${PAD.top + PH + 16}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${lbl}</text>
            `;
        }).join('');

        // 35 mg clean-sleep ceiling band
        const y35 = yForCaf(35, maxCaf);
        const ceilingHtml = `
            <line x1="${PAD.left}" y1="${y35.toFixed(1)}" x2="${W - PAD.right}" y2="${y35.toFixed(1)}" stroke="#B84A39" stroke-width="1.3" stroke-dasharray="5,4" />
            <text x="${W - PAD.right - 4}" y="${(y35 - 5).toFixed(1)}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#B84A39">35 mg Clean-Sleep Ceiling</text>
        `;

        // Paths
        const cafPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xForMin(p.t).toFixed(1)},${yForCaf(p.caf, maxCaf).toFixed(1)}`).join(' ');
        const cafArea = `${cafPath} L${xForMin(2880).toFixed(1)},${(PAD.top + PH).toFixed(1)} L${PAD.left},${(PAD.top + PH).toFixed(1)} Z`;
        const adPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xForMin(p.t).toFixed(1)},${yForAd(p.adenosine).toFixed(1)}`).join(' ');

        // Bedtime marker
        const bx = xForMin(day1Bed);
        const by = yForCaf(bedtimeCaf, maxCaf);
        const bedColor = bedtimeCaf >= 65 ? '#B84A39' : (bedtimeCaf >= 35 ? '#C27D28' : '#2F6F5E');
        const bedMarker = `
            <line x1="${bx.toFixed(1)}" y1="${PAD.top}" x2="${bx.toFixed(1)}" y2="${PAD.top + PH}" stroke="${bedColor}" stroke-width="1.6" stroke-dasharray="3,3" />
            <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5.5" fill="${bedColor}" stroke="#FFFDF9" stroke-width="2" />
            <rect x="${Math.min(W - 140, Math.max(PAD.left + 4, bx - 52)).toFixed(1)}" y="${Math.max(PAD.top + 2, by - 28).toFixed(1)}" width="108" height="20" rx="5" fill="${bedColor}" />
            <text x="${Math.min(W - 86, Math.max(PAD.left + 58, bx + 2)).toFixed(1)}" y="${Math.max(PAD.top + 15, by - 15).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600" fill="#FFFFFF">Bed: ${Math.round(bedtimeCaf)} mg</text>
        `;

        // Afternoon crash tag
        let crashHtml = '';
        if (peakCrashTime) {
            const cx = xForMin(peakCrashTime);
            crashHtml = `
                <text x="${cx.toFixed(1)}" y="${PAD.top + 13}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#334E68">Rebound Dip ~${HB.formatTime(peakCrashTime)}</text>
            `;
        }

        // Draggable Day 1 drink handles on bottom rail
        const railY = PAD.top + PH + 38;
        const railHtml = `
            <line x1="${xForMin(0)}" y1="${railY}" x2="${xForMin(1440)}" y2="${railY}" stroke="#D9D0C1" stroke-width="4" stroke-linecap="round" />
            <text x="${xForMin(1440) + 12}" y="${railY + 3}" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#586069">Day 2 repeats same schedule</text>
            ${drinks.map(d => {
                const dx = xForMin(d.timeMin);
                return `
                    <g class="caf-chip-draggable" data-drag-uid="${d.uid}">
                        <line x1="${dx.toFixed(1)}" y1="${PAD.top + PH}" x2="${dx.toFixed(1)}" y2="${railY - 9}" stroke="#C27D28" stroke-width="1.3" stroke-dasharray="2,2" />
                        <rect x="${(dx - 38).toFixed(1)}" y="${railY - 12}" width="76" height="22" rx="11" fill="#C27D28" stroke="#FFFDF9" stroke-width="1.5" />
                        <text x="${dx.toFixed(1)}" y="${railY + 2.5}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="#FFFFFF">${HB.formatTime(d.timeMin).replace(':00 ', '')}</text>
                    </g>
                `;
            }).join('')}
        `;

        chartSvg.innerHTML = `
            ${sleepRects.join('')}
            ${yLines}
            ${xLabels}
            ${ceilingHtml}
            <path d="${cafArea}" fill="rgba(194, 125, 40, 0.14)" />
            <path d="${adPath}" fill="none" stroke="#334E68" stroke-width="2" stroke-dasharray="6,4" opacity="0.82" />
            <path d="${cafPath}" fill="none" stroke="#C27D28" stroke-width="2.6" stroke-linejoin="round" />
            ${crashHtml}
            ${bedMarker}
            ${railHtml}
        `;
    }

    function renderDebtView() {
        const res = MATH.build7DayDebt(debtState.need, debtState.weekday, debtState.weekend);
        debtNeedVal.textContent = `${debtState.need.toFixed(1)} hrs`;
        debtWeekdayVal.textContent = `${debtState.weekday.toFixed(1)} hrs`;
        debtWeekendVal.textContent = `${debtState.weekend.toFixed(1)} hrs`;

        const debtClass = res.sundayResidualDebt >= 3 ? 'is-bad' : (res.sundayResidualDebt >= 1.2 ? 'is-warn' : 'is-good');
        debtKpiGrid.innerHTML = `
            <div class="hb-kpi ${res.fridayDebt >= 5 ? 'is-bad' : 'is-warn'}">
                <div class="hb-kpi-label">Friday Night Debt</div>
                <div class="hb-kpi-value">${res.fridayDebt.toFixed(1)} hrs</div>
                <div class="hb-kpi-sub">Accumulated Mon&ndash;Fri</div>
            </div>
            <div class="hb-kpi ${debtClass}">
                <div class="hb-kpi-label">Sunday Leftover Debt</div>
                <div class="hb-kpi-value">${res.sundayResidualDebt.toFixed(1)} hrs</div>
                <div class="hb-kpi-sub">After weekend catch-up</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Blind-Spot Gap</div>
                <div class="hb-kpi-value">+${res.maxGap} pts</div>
                <div class="hb-kpi-sub">Objective lag vs. felt fatigue</div>
            </div>
            <div class="hb-kpi ${res.recoveryNights >= 3 ? 'is-warn' : 'is-good'}">
                <div class="hb-kpi-label">Full Reset Needed</div>
                <div class="hb-kpi-value">${res.recoveryNights} nights</div>
                <div class="hb-kpi-sub">Of full ${debtState.need.toFixed(1)}h sleep</div>
            </div>
        `;

        // Draw 7-day SVG chart
        const dw = 760, dh = 280;
        const p = { left: 48, right: 24, top: 24, bottom: 40 };
        const pw = dw - p.left - p.right;
        const ph = dh - p.top - p.bottom;
        const xAt = i => p.left + (i / 6) * pw;
        const yAt = v => p.top + ph - (v / 100) * ph;

        const grid = [0, 25, 50, 75, 100].map(v => `
            <line x1="${p.left}" y1="${yAt(v)}" x2="${dw - p.right}" y2="${yAt(v)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${p.left - 8}" y="${yAt(v) + 4}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${v}</text>
        `).join('');

        const objPts = res.rows.map((r, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(r.objectiveImpair).toFixed(1)}`).join(' ');
        const subPts = res.rows.map((r, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(r.subjectiveFelt).toFixed(1)}`).join(' ');

        const dots = res.rows.map((r, i) => `
            <text x="${xAt(i).toFixed(1)}" y="${dh - 16}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#1C2228">${r.day}</text>
            <text x="${xAt(i).toFixed(1)}" y="${dh - 3}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#586069">${r.actual.toFixed(1)}h</text>
            <circle cx="${xAt(i).toFixed(1)}" cy="${yAt(r.objectiveImpair).toFixed(1)}" r="4.5" fill="#B84A39" />
            <circle cx="${xAt(i).toFixed(1)}" cy="${yAt(r.subjectiveFelt).toFixed(1)}" r="4.5" fill="#334E68" />
        `).join('');

        debtChartSvg.innerHTML = `
            <rect x="${xAt(4.5).toFixed(1)}" y="${p.top}" width="${(xAt(6) - xAt(4.5) + 12).toFixed(1)}" height="${ph}" fill="rgba(47,111,94,0.08)" />
            ${grid}
            <path d="${objPts}" fill="none" stroke="#B84A39" stroke-width="2.8" />
            <path d="${subPts}" fill="none" stroke="#334E68" stroke-width="2.4" stroke-dasharray="6,4" />
            ${dots}
        `;

        debtVerdictBox.className = `hb-verdict ${res.sundayResidualDebt >= 3 ? 'is-bad' : (res.sundayResidualDebt >= 1.2 ? 'is-warn' : '')}`;
        debtVerdictBox.innerHTML = res.sundayResidualDebt >= 1.2
            ? `<strong>The Adaptation Illusion: Monday starts ${res.sundayResidualDebt.toFixed(1)} hours in the hole.</strong><p>By Wednesday your subjective fatigue levels off, convincing you that you've "gotten used to" ${debtState.weekday.toFixed(1)} hours—while objective focus lag peaks at ${res.rows[4].objectiveImpair}/100 on Friday. Adding just 45 minutes on weeknights beats sleeping in until noon on Sunday.</p>`
            : `<strong>Balanced Weekly Sleep Budget.</strong><p>Your weekday duration stays close enough to your ${debtState.need.toFixed(1)}h biological baseline that weekend sleep genuinely resets residual debt.</p>`;
    }

    function renderAll() {
        syncMetabButtons();
        renderDrinkList();

        const res = MATH.build48HourSeries(drinks, profile.wakeTimeMin, profile.bedTimeMin, profile.caffeineHalfLifeHrs);
        lastSeries = res;
        totalMgEl.textContent = `${res.totalMg} mg total`;

        const kpiBedClass = res.sleepTier === 'bad' ? 'is-bad' : (res.sleepTier === 'warn' ? 'is-warn' : 'is-good');
        kpiGridEl.innerHTML = `
            <div class="hb-kpi ${kpiBedClass}">
                <div class="hb-kpi-label">Active at Bedtime</div>
                <div class="hb-kpi-value">${Math.round(res.bedtimeCaf)} mg</div>
                <div class="hb-kpi-sub">${res.sleepLabel} (${HB.formatTime(profile.bedTimeMin)})</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Hard Caffeine Curfew</div>
                <div class="hb-kpi-value">${HB.formatTime(res.curfewMin)}</div>
                <div class="hb-kpi-sub">For 140 mg coffee (&lt;35 mg at bed)</div>
            </div>
            <div class="hb-kpi ${res.totalMg > 400 ? 'is-warn' : 'is-good'}">
                <div class="hb-kpi-label">Daily Intake</div>
                <div class="hb-kpi-value">${res.totalMg} mg</div>
                <div class="hb-kpi-sub">${res.totalMg > 400 ? 'Above 400 mg typical ceiling' : 'Within 400 mg everyday range'}</div>
            </div>
            <div class="hb-kpi">
                <div class="hb-kpi-label">Rebound Dip</div>
                <div class="hb-kpi-value">${res.peakCrashTime ? HB.formatTime(res.peakCrashTime) : 'Minimal'}</div>
                <div class="hb-kpi-sub">Steepest afternoon clearance</div>
            </div>
        `;

        render48Chart(res);

        verdictBox.className = `hb-verdict ${res.sleepTier === 'bad' ? 'is-bad' : (res.sleepTier === 'warn' ? 'is-warn' : '')}`;
        verdictBox.innerHTML = `<strong>${res.verdictTitle}</strong><p>${res.verdictBody}</p>`;

        if (mode === 'debt7') renderDebtView();
    }

    // Pointer Dragging on SVG Drink Handles
    function getSvgPointX(clientX) {
        const rect = chartSvg.getBoundingClientRect();
        return ((clientX - rect.left) / rect.width) * W;
    }

    chartSvg.addEventListener('pointerdown', (e) => {
        const handle = e.target.closest('[data-drag-uid]');
        if (!handle) return;
        dragUid = handle.dataset.dragUid;
        chartSvg.setPointerCapture(e.pointerId);
    });

    chartSvg.addEventListener('pointermove', (e) => {
        if (!dragUid) return;
        const dr = drinks.find(x => x.uid === dragUid);
        if (!dr) return;
        const rawMin = minForX(getSvgPointX(e.clientX));
        const snapped = Math.round(HB.clamp(rawMin, 240, 1380) / 15) * 15;
        if (snapped !== dr.timeMin) {
            dr.timeMin = snapped;
            renderAll();
        }
    });

    chartSvg.addEventListener('pointerup', () => { dragUid = null; });
    chartSvg.addEventListener('pointercancel', () => { dragUid = null; });

    // Mode Toggle
    document.getElementById('cafModeToggle').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mode]');
        if (!btn) return;
        mode = btn.dataset.mode;
        document.querySelectorAll('#cafModeToggle [data-mode]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
        });
        view48.hidden = mode !== 'curve48';
        viewDebt.hidden = mode !== 'debt7';
        if (mode === 'debt7') renderDebtView();
    });

    // Presets
    document.getElementById('cafPresetBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        const sc = PRESETS.scenarios[btn.dataset.preset];
        if (!sc) return;
        drinks = sc.drinks.map(d => ({ ...d, uid: `d${++uidCounter}` }));
        renderAll();
    });

    // Metabolism Toggle
    metabSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-hl]');
        if (!btn) return;
        profile = HB.saveProfile({ caffeineHalfLifeHrs: Number(btn.dataset.hl) });
        renderAll();
    });

    // Debt Sliders
    [debtNeedSlider, debtWeekdaySlider, debtWeekendSlider].forEach(sl => {
        sl.addEventListener('input', () => {
            debtState.need = Number(debtNeedSlider.value);
            debtState.weekday = Number(debtWeekdaySlider.value);
            debtState.weekend = Number(debtWeekendSlider.value);
            renderDebtView();
        });
    });

    // Export .ics Curfew
    document.getElementById('cafExportIcsBtn').addEventListener('click', () => {
        if (!lastSeries) return;
        const h = Math.floor(lastSeries.curfewMin / 60);
        const m = lastSeries.curfewMin % 60;
        HB.downloadICS([{
            title: 'Caffeine Curfew (Clean Sleep Window)',
            description: `Last cup cutoff for ${HB.formatTime(profile.bedTimeMin)} bedtime (${profile.caffeineHalfLifeHrs}h half-life). Generated by Our Human Batteries on cgibsonlab.com.`,
            startHour: h,
            startMin: m,
            durationMin: 15,
            rrule: 'FREQ=DAILY'
        }], 'caffeine-curfew-reminder.ics');
    });

    // Copy Protocol
    document.getElementById('cafCopyBriefBtn').addEventListener('click', (e) => {
        if (!lastSeries) return;
        const list = drinks.map(d => `- ${HB.formatTime(d.timeMin)}: ${d.short} (${d.mg} mg)`).join('\n');
        const txt = [
            'OUR HUMAN BATTERIES — CAFFEINE & SLEEP PROTOCOL',
            `Schedule: Wake ${HB.formatTime(profile.wakeTimeMin)} | Bed ${HB.formatTime(profile.bedTimeMin)} | Half-Life ${profile.caffeineHalfLifeHrs}h`,
            `Hard Curfew (140 mg coffee -> <35 mg at bed): ${HB.formatTime(lastSeries.curfewMin)}`,
            `Estimated Active Caffeine at Bedtime: ${Math.round(lastSeries.bedtimeCaf)} mg (${lastSeries.sleepLabel})`,
            'Scheduled Drinks:',
            list || '- None'
        ].join('\n');
        HB.copyText(txt, e.currentTarget, 'Protocol Copied ✓');
    });

    // Shared Energy Profile Bar
    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
        renderAll();
    });

    renderAddButtons();
    renderAll();
})();
