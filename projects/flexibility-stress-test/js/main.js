(function () {
    'use strict';
    const { mountContextStrip, onContextChange, escapeHtml, renderHabitDrawer } = window.WPOS;

    const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const TYPES = ['physical', 'craft', 'virtual'];
    const TYPE_META = {
        physical: { label: 'Physical Anchor', sub: 'Camps / Live Event', cls: 'is-physical' },
        craft:    { label: 'Deep Craft', sub: 'Code / Design / Strategy', cls: 'is-craft' },
        virtual:  { label: 'Virtual Syncs', sub: 'Zooms on Headphones', cls: 'is-virtual' }
    };

    const PRESETS = [
        {
            id: 'commute-zoom',
            num: 'Preset 01',
            title: 'The Commute-to-Zoom Trap',
            sub: 'Rigid 5-day mandate in a low-vision org where meetings are still virtual.',
            days: ['virtual', 'craft', 'virtual', 'craft', 'virtual'],
            clarity: 'fuzzy',
            policy: 'mandate',
            commute: 55,
            clockHold: true
        },
        {
            id: 'camp-code',
            num: 'Preset 02',
            title: 'The Camp & Code Split',
            sub: 'In-person for live kids workshops; anywhere for focused software dev.',
            days: ['physical', 'physical', 'craft', 'craft', 'virtual'],
            clarity: 'clear',
            policy: 'matched',
            commute: 45,
            clockHold: false
        },
        {
            id: 'heavy-sprint',
            num: 'Preset 03',
            title: 'High-Output Delivery Sprint',
            sub: 'Real deliverables where output is obvious regardless of zip code.',
            days: ['craft', 'craft', 'virtual', 'craft', 'craft'],
            clarity: 'clear',
            policy: 'matched',
            commute: 60,
            clockHold: false
        }
    ];

    let activePresetId = 'commute-zoom';
    let days = [...PRESETS[0].days];
    let clarity = 'fuzzy';
    let policy = 'mandate';
    let commute = 55;
    let clockHold = true;

    function renderAll() {
        document.getElementById('flPresetBar').innerHTML = PRESETS.map(p => `
            <button type="button" class="wp-case-btn" data-preset="${p.id}" aria-pressed="${p.id === activePresetId}">
                <span class="wp-case-num">${p.num}</span>
                <span class="wp-case-title">${escapeHtml(p.title)}</span>
                <span class="wp-case-sub">${escapeHtml(p.sub)}</span>
            </button>
        `).join('');

        document.querySelectorAll('#flPresetBar [data-preset]').forEach(btn => {
            btn.addEventListener('click', () => {
                const p = PRESETS.find(x => x.id === btn.dataset.preset);
                if (!p) return;
                activePresetId = p.id;
                days = [...p.days];
                clarity = p.clarity;
                policy = p.policy;
                commute = p.commute;
                clockHold = p.clockHold;
                document.getElementById('flCommuteSlider').value = String(commute);
                renderAll();
            });
        });

        // Workweek cards
        document.getElementById('flWeekGrid').innerHTML = days.map((t, idx) => {
            const m = TYPE_META[t];
            const where = policy === 'mandate' ? 'FORCED OFFICE' : (t === 'physical' ? 'IN-PERSON (LOGICAL)' : 'REMOTE / FOCUS');
            return `
                <button type="button" class="fl-day-card ${m.cls}" data-day-idx="${idx}">
                    <span class="fl-day-name">${DAY_NAMES[idx]}</span>
                    <span class="fl-day-type">${m.label}</span>
                    <span style="display:block;font-size:0.7rem;color:var(--wp-muted);margin-bottom:0.35rem;">${m.sub}</span>
                    <span class="fl-day-loc">${where}</span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('[data-day-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = Number(btn.dataset.dayIdx);
                const nextIdx = (TYPES.indexOf(days[i]) + 1) % TYPES.length;
                days[i] = TYPES[nextIdx];
                activePresetId = '';
                renderAll();
            });
        });

        document.querySelectorAll('#flClaritySeg [data-clarity]').forEach(b => b.setAttribute('aria-pressed', b.dataset.clarity === clarity ? 'true' : 'false'));
        document.querySelectorAll('#flPolicySeg [data-policy]').forEach(b => b.setAttribute('aria-pressed', b.dataset.policy === policy ? 'true' : 'false'));

        const sw = document.getElementById('flClockHoldSwitch');
        sw.classList.toggle('is-on', clockHold);
        sw.setAttribute('aria-pressed', clockHold ? 'true' : 'false');

        document.getElementById('flCommuteVal').textContent = `${commute} min each way`;

        // Calculations
        const physicalDays = days.filter(d => d === 'physical').length;
        const officeDays = policy === 'mandate' ? 5 : physicalDays;
        const arbitraryDays = Math.max(0, officeDays - physicalDays);
        const annualCommuteHrs = Math.round((officeDays * commute * 2 * 48) / 60);

        const theater = Math.min(96, Math.max(6,
            (clarity === 'fuzzy' ? 42 : 10) +
            (arbitraryDays * 9) +
            (clockHold && officeDays > 0 ? 18 : 0)
        ));

        const deepOutput = Math.min(96, Math.max(24,
            (clarity === 'clear' ? 78 : 42) +
            (policy === 'matched' ? 16 : -14) -
            (clockHold ? 6 : 0)
        ));

        const poachRisk = Math.min(96, Math.max(10,
            Math.round((annualCommuteHrs / 5.5) + (arbitraryDays * 7) + (clockHold ? 22 : 0) - (policy === 'matched' ? 18 : 0))
        ));

        const pill = document.getElementById('flVerdictPill');
        pill.className = 'wp-pill ' + (theater <= 25 && poachRisk <= 35 ? 'is-good' : (theater <= 55 ? 'is-warn' : 'is-bad'));
        pill.textContent = theater <= 25 && poachRisk <= 35 ? 'High-Trust Match' : (theater > 55 ? 'Performative Theater' : 'Avoidable Friction');

        document.getElementById('flKpis').innerHTML = `
            <div class="wp-kpi ${deepOutput >= 75 ? 'is-good' : 'is-warn'}">
                <span class="wp-kpi-label">Real Deep-Work Output</span>
                <span class="wp-kpi-val">${deepOutput}/100</span>
                <span class="wp-kpi-sub">${clarity === 'clear' ? 'Deliverables speak for themselves' : 'Blurred by low vision'}</span>
            </div>
            <div class="wp-kpi ${annualCommuteHrs <= 180 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Annual Commute Tax</span>
                <span class="wp-kpi-val">${annualCommuteHrs} hrs</span>
                <span class="wp-kpi-sub">${officeDays} in-office day${officeDays === 1 ? '' : 's'}/wk</span>
            </div>
            <div class="wp-kpi ${poachRisk <= 35 ? 'is-good' : (poachRisk <= 62 ? 'is-warn' : 'is-bad')}">
                <span class="wp-kpi-label">Closer-Job Flight Risk</span>
                <span class="wp-kpi-val">${poachRisk}%</span>
                <span class="wp-kpi-sub">${poachRisk >= 65 ? 'Crossed Proximity Poach Line' : 'Sustainable commute balance'}</span>
            </div>
        `;

        document.getElementById('flMeters').innerHTML = `
            <div class="wp-meter-row">
                <div class="wp-meter-top"><span>Performative Busywork Theater</span><span>${theater}%</span></div>
                <div class="wp-meter-track"><div class="wp-meter-fill ${theater <= 25 ? 'is-good' : (theater <= 55 ? 'is-warn' : 'is-bad')}" style="width:${theater}%"></div></div>
            </div>
            <div class="wp-meter-row">
                <div class="wp-meter-top"><span>Mutual Respect &amp; Retention Trust</span><span>${100 - poachRisk}%</span></div>
                <div class="wp-meter-track"><div class="wp-meter-fill ${poachRisk <= 35 ? 'is-good' : (poachRisk <= 62 ? 'is-warn' : 'is-bad')}" style="width:${100 - poachRisk}%"></div></div>
            </div>
        `;

        const box = document.getElementById('flVerdictCallout');
        if (policy === 'matched' && !clockHold) {
            box.className = 'wp-callout is-good';
            box.innerHTML = `<strong>Logical, Mutual Respect:</strong> Staff gladly show up in person for genuine physical anchors (${physicalDays} day${physicalDays === 1 ? '' : 's'}/wk) while protecting uninterrupted remote focus for deep technical work, building loyalty even in lean-budget orgs.`;
        } else if (clarity === 'fuzzy' && policy === 'mandate') {
            box.className = 'wp-callout is-bad';
            box.innerHTML = '<strong>The Empty-Vision Seat-Time Trap:</strong> Forcing commuters into an office when there isn’t a clear vision, just to take Zoom calls and pretend to look busy until 5:00 PM, destroys morale and sends reliable staff to closer employers.';
        } else {
            box.className = 'wp-callout is-warn';
            box.innerHTML = '<strong>Unnecessary Friction:</strong> Drop arbitrary seat-time or 5:00 PM clock-holding on days where work is fully digital, measure real shipped deliverables instead.';
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);

        document.querySelectorAll('#flClaritySeg [data-clarity]').forEach(btn => {
            btn.addEventListener('click', () => { clarity = btn.dataset.clarity; activePresetId = ''; renderAll(); });
        });
        document.querySelectorAll('#flPolicySeg [data-policy]').forEach(btn => {
            btn.addEventListener('click', () => { policy = btn.dataset.policy; activePresetId = ''; renderAll(); });
        });
        document.getElementById('flCommuteSlider').addEventListener('input', (e) => { commute = Number(e.target.value); activePresetId = ''; renderAll(); });
        document.getElementById('flClockHoldSwitch').addEventListener('click', () => { clockHold = !clockHold; activePresetId = ''; renderAll(); });

        renderHabitDrawer('habitDrawerMount', 'Task-Matched Hybrid & Commute-Aware Charter', [
            {
                title: 'Task-Matched Presence Agreement',
                note: 'Replaces arbitrary badge mandates with clear, adult logic.',
                body: `HOW WE MATCH PRESENCE TO THE WORK\n• In-Person Anchor Work (Worth the commute):\n  - Live workshops, physical events, hands-on onboarding, quarterly whiteboarding.\n• Deep-Focus & Digital Work (Work from anywhere):\n  - Software dev, design systems, writing, analysis, and all-virtual Zoom days.\n• Output Rule:\n  - We judge shipped deliverables and responsiveness, never who sat in a chair until 5:00 PM.`
            }
        ]);

        renderAll();
    });
})();
