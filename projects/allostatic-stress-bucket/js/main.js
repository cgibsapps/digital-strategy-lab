(function initStressBucketApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const DATA = window.STRESS_BUCKET_DATA;
    const MATH = window.StressBucketMath;

    let profile = HB.loadProfile();
    let selectedStressors = new Set(DATA.presets.crunch.stressors);
    let selectedDrains = new Set(DATA.presets.crunch.drains);
    let tinyEmail = false;
    let lastRes = null;

    const loadListEl = document.getElementById('sbLoadList');
    const drainListEl = document.getElementById('sbDrainList');
    const grossBadge = document.getElementById('sbGrossBadge');
    const drainBadge = document.getElementById('sbDrainBadge');
    const kpiGrid = document.getElementById('sbKpiGrid');
    const vesselSvg = document.getElementById('sbVesselSvg');
    const verdictBox = document.getElementById('sbVerdictBox');
    const tinyBtn = document.getElementById('sbTinyEmailBtn');

    function renderChips() {
        loadListEl.innerHTML = DATA.stressors.map(s => {
            const on = selectedStressors.has(s.id);
            return `
                <button type="button" class="sb-chip" data-load-id="${s.id}" aria-pressed="${on}">
                    <span><strong>${s.label}</strong><br><small style="color:var(--hb-muted);font-size:0.71rem;">${s.cat}</small></span>
                    <span class="sb-chip-pts">+${s.load}</span>
                </button>
            `;
        }).join('');

        drainListEl.innerHTML = DATA.drains.map(d => {
            const on = selectedDrains.has(d.id);
            return `
                <button type="button" class="sb-chip is-drain" data-drain-id="${d.id}" aria-pressed="${on}">
                    <span><strong>${d.label}</strong><br><small style="color:var(--hb-muted);font-size:0.71rem;">${d.hint}</small></span>
                    <span class="sb-chip-pts">&minus;${d.drain}</span>
                </button>
            `;
        }).join('');
    }

    function renderVessel(res) {
        // Bucket interior: x=42..218 (w=176), y=56..268 (h=212 -> 100% capacity line at y=56)
        const bx = 42, bw = 176, topY = 56, botY = 268, bh = botY - topY;
        const scaleRatio = res.grossLoad > 0 ? Math.max(0, res.netFill / res.grossLoad) : 0;

        // Build proportional stacked bands from bottom up
        let curY = botY;
        const layers = [];
        const items = [...res.activeLoads];
        if (tinyEmail) items.push({ label: '5:30 PM Email', load: 8, color: '#D9381E' });

        items.forEach(item => {
            const effPts = item.load * scaleRatio;
            if (effPts <= 0.4) return;
            const hPx = (effPts / 100) * bh;
            const drawTop = Math.max(24, curY - hPx);
            const drawH = Math.max(2, curY - drawTop);
            layers.push(`
                <rect x="${bx + 3}" y="${drawTop.toFixed(1)}" width="${bw - 6}" height="${drawH.toFixed(1)}" fill="${item.color}" opacity="0.86" />
                ${drawH >= 15 ? `<text x="${bx + bw / 2}" y="${(drawTop + drawH / 2 + 3.5).toFixed(1)}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700" fill="#FFFFFF">${item.label}</text>` : ''}
            `);
            curY = drawTop;
        });

        const overflowSpill = res.netFill >= 100
            ? `<path d="M42,56 Q22,74 26,120 Q28,150 20,175" fill="none" stroke="#B84A39" stroke-width="5" stroke-linecap="round" opacity="0.8" />
               <path d="M218,56 Q238,76 234,125 Q232,155 240,180" fill="none" stroke="#B84A39" stroke-width="5" stroke-linecap="round" opacity="0.8" />
               <rect x="64" y="10" width="132" height="22" rx="6" fill="#B84A39" />
               <text x="130" y="24.5" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600" fill="#FFFFFF">OVERFLOW (${res.netFill}%)</text>`
            : `<text x="130" y="34" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="${res.netFill >= 78 ? '#C27D28' : '#2F6F5E'}">${res.netFill}% FULL (${res.marginLeft} pts left)</text>`;

        const valveSpout = res.totalDrain > 0
            ? `<rect x="116" y="${botY}" width="28" height="10" rx="2" fill="#2F6F5E" />
               <line x1="130" y1="${botY + 10}" x2="130" y2="${botY + 32}" stroke="#2F6F5E" stroke-width="4" stroke-dasharray="4,3" />
               <text x="130" y="${botY + 41}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="#2F6F5E">Draining −${res.totalDrain} pts</text>`
            : `<rect x="116" y="${botY}" width="28" height="8" rx="2" fill="#9CA3AF" />
               <text x="130" y="${botY + 26}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#586069">Recovery Valve Closed</text>`;

        vesselSvg.innerHTML = `
            <defs>
                <clipPath id="sbClip">
                    <rect x="${bx + 2}" y="22" width="${bw - 4}" height="${botY - 22}" rx="6" />
                </clipPath>
            </defs>
            <g clip-path="url(#sbClip)">
                ${layers.join('')}
            </g>
            <!-- Overflow Line at 100% -->
            <line x1="28" y1="${topY}" x2="232" y2="${topY}" stroke="#B84A39" stroke-width="1.6" stroke-dasharray="5,3" />
            <text x="234" y="${topY + 3}" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#B84A39">100%</text>
            <!-- Bucket Outline -->
            <path d="M${bx},${topY} L${bx},${botY - 10} Q${bx},${botY} ${bx + 10},${botY} L${bx + bw - 10},${botY} Q${bx + bw},${botY} ${bx + bw},${botY - 10} L${bx + bw},${topY}" fill="none" stroke="#1C2228" stroke-width="3" stroke-linecap="round" />
            ${overflowSpill}
            ${valveSpout}
        `;
    }

    function renderAll() {
        renderChips();
        const res = MATH.evaluateBucket(selectedStressors, selectedDrains, tinyEmail, DATA);
        lastRes = res;

        grossBadge.textContent = `+${res.grossLoad} pts`;
        drainBadge.textContent = `−${res.totalDrain} pts drained`;
        tinyBtn.setAttribute('aria-pressed', tinyEmail ? 'true' : 'false');
        tinyBtn.textContent = tinyEmail ? 'Remove 5:30 PM Email (−8)' : 'Drop 5:30 PM Snarky Email (+8)';

        const fillCls = res.tier === 'bad' ? 'is-bad' : (res.tier === 'warn' ? 'is-warn' : 'is-good');
        kpiGrid.innerHTML = `
            <div class="hb-kpi ${fillCls}">
                <div class="hb-kpi-label">Net Bucket Fill</div>
                <div class="hb-kpi-value">${res.netFill}%</div>
                <div class="hb-kpi-sub">${res.statusLabel}</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Cushion Remaining</div>
                <div class="hb-kpi-value">${res.marginLeft} pts</div>
                <div class="hb-kpi-sub">Before overflow snap</div>
            </div>
            <div class="hb-kpi is-warn">
                <div class="hb-kpi-label">Gross Daily Load</div>
                <div class="hb-kpi-value">+${res.grossLoad}</div>
                <div class="hb-kpi-sub">${res.activeLoads.length + (tinyEmail ? 1 : 0)} active stressors</div>
            </div>
            <div class="hb-kpi is-good">
                <div class="hb-kpi-label">Active Recovery Drain</div>
                <div class="hb-kpi-value">&minus;${res.totalDrain}</div>
                <div class="hb-kpi-sub">${res.activeDrains.length} open valves</div>
            </div>
        `;

        renderVessel(res);

        verdictBox.className = `hb-verdict ${res.tier === 'bad' ? 'is-bad' : (res.tier === 'warn' ? 'is-warn' : '')}`;
        verdictBox.innerHTML = `<strong>${res.verdictTitle}</strong><p>${res.verdictBody}</p>`;
    }

    loadListEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-load-id]');
        if (!btn) return;
        const id = btn.dataset.loadId;
        if (selectedStressors.has(id)) selectedStressors.delete(id);
        else selectedStressors.add(id);
        renderAll();
    });

    drainListEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-drain-id]');
        if (!btn) return;
        const id = btn.dataset.drainId;
        if (selectedDrains.has(id)) selectedDrains.delete(id);
        else selectedDrains.add(id);
        renderAll();
    });

    tinyBtn.addEventListener('click', () => {
        tinyEmail = !tinyEmail;
        renderAll();
    });

    document.getElementById('sbPresetBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        const pr = DATA.presets[btn.dataset.preset];
        if (!pr) return;
        selectedStressors = new Set(pr.stressors);
        selectedDrains = new Set(pr.drains);
        tinyEmail = Boolean(pr.tinyEmail);
        document.querySelectorAll('#sbPresetBar [data-preset]').forEach(b => {
            b.classList.toggle('amber', b === btn);
            b.classList.toggle('subtle', b !== btn);
        });
        renderAll();
    });

    document.getElementById('sbSyncProfileBtn').addEventListener('click', (e) => {
        if (!lastRes) return;
        profile = HB.saveProfile({ lifeStressLevel: lastRes.suggestedStress });
        const orig = e.currentTarget.textContent;
        e.currentTarget.textContent = `Synced "${lastRes.suggestedStress}" to Energy Profile ✓`;
        setTimeout(() => { e.currentTarget.textContent = orig; }, 2000);
    });

    document.getElementById('sbCopyBtn').addEventListener('click', (e) => {
        if (!lastRes) return;
        const loads = lastRes.activeLoads.map(s => `+${s.load} ${s.label}`).join(', ');
        const drains = lastRes.activeDrains.map(d => `-${d.drain} ${d.label}`).join(', ');
        const txt = [
            'OUR HUMAN BATTERIES — ALLOSTATIC STRESS BUCKET AUDIT',
            `Net Bucket Fill: ${lastRes.netFill}% (${lastRes.statusLabel}) | Margin Before Overflow: ${lastRes.marginLeft} pts`,
            `Loads (+${lastRes.grossLoad}): ${loads || 'None'}${tinyEmail ? ', +8 5:30 PM Email' : ''}`,
            `Recovery Valves (-${lastRes.totalDrain}): ${drains || 'None open'}`,
            `Verdict: ${lastRes.verdictTitle}`
        ].join('\n');
        HB.copyText(txt, e.currentTarget, 'Audit Copied ✓');
    });

    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
    });

    renderAll();
})();
