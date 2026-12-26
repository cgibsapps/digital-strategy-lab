(function initCircadianApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const PRESETS = window.CIRCADIAN_PRESETS;
    const MATH = window.CircadianMath;

    let profile = HB.loadProfile();
    let morningLuxMin = PRESETS.scenarios.misaligned.morningLuxMin;
    let eveningLux = PRESETS.scenarios.misaligned.eveningLux;
    let starts = { ...PRESETS.scenarios.misaligned.starts };
    let dragBlockId = null;
    let lastWave = null;
    let lastScore = null;

    const chronoSeg = document.getElementById('circChronoSeg');
    const eveSeg = document.getElementById('circEveSeg');
    const morningSlider = document.getElementById('circMorningLux');
    const morningVal = document.getElementById('circMorningLuxVal');
    const blockListEl = document.getElementById('circBlockList');
    const kpiGrid = document.getElementById('circKpiGrid');
    const chartSvg = document.getElementById('circChartSvg');
    const verdictBox = document.getElementById('circVerdictBox');

    const W = 760, H = 340;
    const PAD = { left: 46, right: 22, top: 24, bottom: 132 };
    const PW = W - PAD.left - PAD.right;
    const PH = H - PAD.top - PAD.bottom;
    const MIN_T = 300, MAX_T = 1440; // 5 AM to Midnight

    const xAt = m => PAD.left + ((m - MIN_T) / (MAX_T - MIN_T)) * PW;
    const mForX = x => MIN_T + ((x - PAD.left) / PW) * (MAX_T - MIN_T);
    const yAt = a => PAD.top + PH - (a / 100) * PH;

    function syncControls() {
        chronoSeg.querySelectorAll('[data-chrono]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.chrono === profile.chronotype ? 'true' : 'false');
        });
        eveSeg.querySelectorAll('[data-eve]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.eve === eveningLux ? 'true' : 'false');
        });
        morningSlider.value = morningLuxMin;
        morningVal.textContent = `${morningLuxMin} min`;
    }

    function renderBlockList(scored) {
        blockListEl.innerHTML = scored.details.map(b => `
            <div class="circ-block-row" style="border-left: 3px solid ${b.color};">
                <div class="circ-block-info">
                    <strong>${b.label} <span class="hb-pill ${b.tier}" style="margin-left:4px;">${b.status}</span></strong>
                    <span>${HB.formatTime(b.startMin)} &ndash; ${HB.formatTime(b.startMin + b.durationMin)}</span>
                </div>
                <div class="hb-action-row" style="gap:0.25rem;">
                    <button type="button" class="hb-btn sm subtle" data-bstep="${b.id}" data-delta="-30">&minus;30m</button>
                    <button type="button" class="hb-btn sm subtle" data-bstep="${b.id}" data-delta="30">+30m</button>
                </div>
            </div>
        `).join('');

        blockListEl.querySelectorAll('[data-bstep]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.bstep;
                const def = PRESETS.blockDefs.find(x => x.id === id);
                starts[id] = HB.clamp(starts[id] + Number(btn.dataset.delta), 360, 1440 - def.durationMin);
                renderAll();
            });
        });
    }

    function renderSvg(wave, scored) {
        const zPeakX1 = xAt(wave.peakWindow.start), zPeakX2 = xAt(wave.peakWindow.end);
        const zTrX1 = xAt(wave.troughWindow.start), zTrX2 = xAt(wave.troughWindow.end);
        const zRebX1 = xAt(wave.reboundWindow.start), zRebX2 = xAt(wave.reboundWindow.end);
        const dlmoX = xAt(HB.clamp(wave.dlmoMin, MIN_T, MAX_T));

        const ticks = [6, 9, 12, 15, 18, 21, 24].map(h => {
            const x = xAt(h * 60);
            const lbl = h === 24 ? '12A' : (h === 12 ? '12P' : (h < 12 ? `${h}A` : `${h - 12}P`));
            return `
                <line x1="${x.toFixed(1)}" y1="${PAD.top}" x2="${x.toFixed(1)}" y2="${H - 18}" stroke="#EDE7DC" stroke-width="1" />
                <text x="${x.toFixed(1)}" y="${PAD.top + PH + 15}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${lbl}</text>
            `;
        }).join('');

        const wavePath = wave.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(p.m).toFixed(1)},${yAt(p.alertness).toFixed(1)}`).join(' ');
        const waveArea = `${wavePath} L${xAt(MAX_T).toFixed(1)},${(PAD.top + PH).toFixed(1)} L${xAt(MIN_T).toFixed(1)},${(PAD.top + PH).toFixed(1)} Z`;

        // Draggable block swimlanes below axis
        const laneStartY = PAD.top + PH + 26;
        const laneH = 24;
        const blocksHtml = scored.details.map((b, idx) => {
            const y = laneStartY + idx * (laneH + 4);
            const x1 = xAt(b.startMin);
            const w = Math.max(46, xAt(b.startMin + b.durationMin) - x1);
            return `
                <g class="circ-drag-block" data-drag-block="${b.id}">
                    <rect x="${PAD.left}" y="${y}" width="${PW}" height="${laneH}" rx="5" fill="#F6F2EA" />
                    <rect x="${x1.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${laneH}" rx="6" fill="${b.color}" stroke="#FFFDF9" stroke-width="1.4" />
                    <text x="${(x1 + 7).toFixed(1)}" y="${(y + 15.5).toFixed(1)}" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#FFFFFF">${b.label}</text>
                </g>
            `;
        }).join('');

        chartSvg.innerHTML = `
            <rect x="${zPeakX1.toFixed(1)}" y="${PAD.top}" width="${Math.max(4, zPeakX2 - zPeakX1).toFixed(1)}" height="${PH}" fill="rgba(47,111,94,0.14)" />
            <rect x="${zTrX1.toFixed(1)}" y="${PAD.top}" width="${Math.max(4, zTrX2 - zTrX1).toFixed(1)}" height="${PH}" fill="rgba(184,74,57,0.12)" />
            <rect x="${zRebX1.toFixed(1)}" y="${PAD.top}" width="${Math.max(4, zRebX2 - zRebX1).toFixed(1)}" height="${PH}" fill="rgba(194,125,40,0.13)" />
            ${ticks}
            <line x1="${PAD.left}" y1="${PAD.top + PH}" x2="${W - PAD.right}" y2="${PAD.top + PH}" stroke="#D9D0C1" stroke-width="1.2" />
            <path d="${waveArea}" fill="rgba(51,78,104,0.08)" />
            <path d="${wavePath}" fill="none" stroke="#1C2228" stroke-width="2.5" stroke-linejoin="round" />
            <line x1="${dlmoX.toFixed(1)}" y1="${PAD.top}" x2="${dlmoX.toFixed(1)}" y2="${PAD.top + PH}" stroke="#334E68" stroke-width="1.8" stroke-dasharray="4,3" />
            <rect x="${Math.min(W - 118, dlmoX - 48).toFixed(1)}" y="${PAD.top + 2}" width="112" height="19" rx="5" fill="#334E68" />
            <text x="${Math.min(W - 62, dlmoX + 8).toFixed(1)}" y="${PAD.top + 14.5}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="#FFFFFF">DLMO ${HB.formatTime(wave.dlmoMin)}</text>
            ${blocksHtml}
        `;
    }

    function renderAll() {
        syncControls();
        const wave = MATH.computeWave(profile.wakeTimeMin, profile.chronotype, morningLuxMin, eveningLux);
        const scored = MATH.scoreBlocks(wave, PRESETS.blockDefs, starts);
        lastWave = wave;
        lastScore = scored;

        const frClass = scored.frictionScore >= 45 ? 'is-bad' : (scored.frictionScore >= 22 ? 'is-warn' : 'is-good');
        kpiGrid.innerHTML = `
            <div class="hb-kpi ${frClass}">
                <div class="hb-kpi-label">Calendar Friction</div>
                <div class="hb-kpi-value">${scored.frictionScore} / 100</div>
                <div class="hb-kpi-sub">${scored.frictionScore < 22 ? 'Low biological drag' : 'Lower is smoother'}</div>
            </div>
            <div class="hb-kpi is-good">
                <div class="hb-kpi-label">Analytical Peak</div>
                <div class="hb-kpi-value">${HB.formatTime(wave.peakWindow.start)}</div>
                <div class="hb-kpi-sub">Until ${HB.formatTime(wave.peakWindow.end)}</div>
            </div>
            <div class="hb-kpi is-warn">
                <div class="hb-kpi-label">Post-Lunch Trough</div>
                <div class="hb-kpi-value">${HB.formatTime(wave.troughWindow.start)}</div>
                <div class="hb-kpi-sub">Best for routine admin</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Melatonin Onset</div>
                <div class="hb-kpi-value">${HB.formatTime(wave.dlmoMin)}</div>
                <div class="hb-kpi-sub">${wave.eveningDelay > 0 ? `+${wave.eveningDelay}m screen delay` : 'On-time wind-down'}</div>
            </div>
        `;

        renderBlockList(scored);
        renderSvg(wave, scored);

        verdictBox.className = `hb-verdict ${frClass === 'is-bad' ? 'is-bad' : (frClass === 'is-warn' ? 'is-warn' : '')}`;
        verdictBox.innerHTML = scored.frictionScore >= 45
            ? `<strong>High Biological Drag (${scored.frictionScore}/100): You're spending peak hours on inbox chores.</strong><p>Hit <em>Optimize My Day</em> or drag Deep Strategy into ${HB.formatTime(wave.peakWindow.start)}&ndash;${HB.formatTime(wave.peakWindow.end)} and slide Admin into your ${HB.formatTime(wave.troughWindow.start)} trough to reclaim effortless focus without working longer.</p>`
            : (scored.frictionScore >= 22
                ? `<strong>Moderate Alignment (${scored.frictionScore}/100): Close, with 1&ndash;2 easy wins left.</strong><p>Adding 15&ndash;20 minutes of outdoor morning light and dimming overhead LEDs after 9 PM sharpens your peak and pulls Melatonin onset earlier.</p>`
                : `<strong>Clean Circadian Alignment (${scored.frictionScore}/100): Your calendar works with your clock.</strong><p>High-cognitive strategy runs during your morning peak, low-stakes admin absorbs the afternoon dip, and physical training lands near your late-day core temperature crest.</p>`);
    }

    // Drag blocks on SVG
    function svgX(clientX) {
        const rect = chartSvg.getBoundingClientRect();
        return ((clientX - rect.left) / rect.width) * W;
    }

    chartSvg.addEventListener('pointerdown', (e) => {
        const g = e.target.closest('[data-drag-block]');
        if (!g) return;
        dragBlockId = g.dataset.dragBlock;
        chartSvg.setPointerCapture(e.pointerId);
    });

    chartSvg.addEventListener('pointermove', (e) => {
        if (!dragBlockId) return;
        const def = PRESETS.blockDefs.find(x => x.id === dragBlockId);
        if (!def) return;
        const targetMid = mForX(svgX(e.clientX));
        const snappedStart = Math.round(HB.clamp(targetMid - def.durationMin / 2, 360, 1440 - def.durationMin) / 15) * 15;
        if (snappedStart !== starts[dragBlockId]) {
            starts[dragBlockId] = snappedStart;
            renderAll();
        }
    });

    chartSvg.addEventListener('pointerup', () => { dragBlockId = null; });
    chartSvg.addEventListener('pointercancel', () => { dragBlockId = null; });

    chronoSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-chrono]');
        if (!btn) return;
        profile = HB.saveProfile({ chronotype: btn.dataset.chrono });
        renderAll();
    });

    eveSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-eve]');
        if (!btn) return;
        eveningLux = btn.dataset.eve;
        renderAll();
    });

    morningSlider.addEventListener('input', () => {
        morningLuxMin = Number(morningSlider.value);
        renderAll();
    });

    document.getElementById('circMisalignedBtn').addEventListener('click', () => {
        morningLuxMin = PRESETS.scenarios.misaligned.morningLuxMin;
        eveningLux = PRESETS.scenarios.misaligned.eveningLux;
        starts = { ...PRESETS.scenarios.misaligned.starts };
        renderAll();
    });

    document.getElementById('circOptimizeBtn').addEventListener('click', () => {
        morningLuxMin = 20;
        eveningLux = 'low';
        const wave = MATH.computeWave(profile.wakeTimeMin, profile.chronotype, morningLuxMin, eveningLux);
        starts = MATH.computeOptimalStarts(wave);
        renderAll();
    });

    document.getElementById('circExportIcsBtn').addEventListener('click', () => {
        if (!lastWave) return;
        const deepSt = starts.deep;
        const dlmo = lastWave.dlmoMin;
        HB.downloadICS([
            {
                title: 'Protected Deep Strategy Window',
                description: 'Biologically aligned analytical focus block. Generated by Our Human Batteries on cgibsonlab.com.',
                startHour: Math.floor(deepSt / 60),
                startMin: deepSt % 60,
                durationMin: 120,
                rrule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'
            },
            {
                title: 'Dim Lights / Wind-Down Cue (DLMO)',
                description: 'Dim overhead lights and screens to protect natural Melatonin onset.',
                startHour: Math.floor(dlmo / 60),
                startMin: dlmo % 60,
                durationMin: 30,
                rrule: 'FREQ=DAILY'
            }
        ], 'circadian-focus-windows.ics');
    });

    document.getElementById('circCopyBtn').addEventListener('click', (e) => {
        if (!lastWave || !lastScore) return;
        const lines = [
            'OUR HUMAN BATTERIES — CIRCADIAN FOCUS BLUEPRINT',
            `Wake: ${HB.formatTime(profile.wakeTimeMin)} | Chronotype: ${profile.chronotype} | Morning Outdoor Light: ${morningLuxMin}m | Evening Light: ${eveningLux}`,
            `Calendar Friction Score: ${lastScore.frictionScore}/100`,
            `Analytical Peak: ${HB.formatTime(lastWave.peakWindow.start)} – ${HB.formatTime(lastWave.peakWindow.end)}`,
            `Post-Lunch Trough: ${HB.formatTime(lastWave.troughWindow.start)} – ${HB.formatTime(lastWave.troughWindow.end)}`,
            `Melatonin Onset (DLMO): ${HB.formatTime(lastWave.dlmoMin)}`,
            'Scheduled Blocks:',
            ...lastScore.details.map(b => `- ${b.label}: ${HB.formatTime(b.startMin)} (${b.status})`)
        ].join('\n');
        HB.copyText(lines, e.currentTarget, 'Blueprint Copied ✓');
    });

    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
        renderAll();
    });

    renderAll();
})();
