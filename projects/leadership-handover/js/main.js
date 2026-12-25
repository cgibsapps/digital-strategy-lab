(function () {
    'use strict';
    const { mountContextStrip, loadContext, onContextChange, fmtMoney, escapeHtml, renderHabitDrawer } = window.WPOS;

    const CHECKPOINTS = [
        {
            id: 'funded-plan',
            day: 'Day 3 · Inherited Funded Plan',
            bad: 'Quietly freeze the funded hiring & resource plan with zero comment.',
            good: 'Publish a Keep / Pause / Evolve ledger honoring funded commitments transparently.',
            heardBad: 'Room Translation: “I literally took this job to build that plan—now it’s dead and nobody will admit it.”',
            heardGood: 'Room Translation: “Even with a new leader, commitments are honored and transitions make sense.”'
        },
        {
            id: 'rituals',
            day: 'Day 14 · All-Staff Cadence & Hospitality',
            bad: 'Cancel All-Staffs last minute and cut basic hospitality (no lunch, rushed agenda).',
            good: 'Keep the monthly cadence and basic hospitality locked as stability anchors.',
            heardBad: 'Room Translation: “They’re pinching pennies on lunch and cancelling our room—staff don’t matter.”',
            heardGood: 'Room Translation: “Steady hand on the wheel; our time and presence are still respected.”'
        },
        {
            id: 'middle-mgmt',
            day: 'Day 25 · The Middle-Management Layering Trap',
            bad: 'Hire outside middle managers to “fix things” instead of elevating proven internal veterans.',
            good: 'Audit internal readiness first—promote proven operators and protect pay/authority equity.',
            heardBad: 'Room Translation: “No raises for us, yet budget magically appears for new bosses we now have to train and manage up.”',
            heardGood: 'Room Translation: “Institutional knowledge is rewarded instead of layered over.”'
        },
        {
            id: 'goals',
            day: 'Day 35 · Direction & Goals',
            bad: 'Replace strategy with one blunt number (“Just raise $X”).',
            good: 'Connect the target to visible quarterly milestones, resourcing reality, and explicit trade-offs.',
            heardBad: 'Room Translation: “There is no actual plan—just pressure to hit a number with half the tools.”',
            heardGood: 'Room Translation: “I can see exactly how my craft drives the department’s goals.”'
        },
        {
            id: 'tone',
            day: 'Day 50 · Room Tone Under Pressure',
            bad: 'Talk down to staff in meetings when legitimate operational questions surface.',
            good: 'Hold peer-level open Q&A and treat hard questions as diagnostic signals.',
            heardBad: 'Room Translation: “Asking smart questions gets you scolded—everyone goes silent in meetings.”',
            heardGood: 'Room Translation: “Psychological safety held through turnover; real problems surface early.”'
        },
        {
            id: 'horizon',
            day: 'Day 75 · Permanent Horizon',
            bad: 'Leave the department in indefinite interim limbo with no search timeline.',
            good: 'Share permanent-search milestones and run real stay-conversations with core builders.',
            heardBad: 'Room Translation: “Months of drift with no end in sight—time to start taking recruiter calls.”',
            heardGood: 'Room Translation: “Clear timeline, steady leadership, and a real reason to stay.”'
        }
    ];

    const ROSTER = [
        { name: 'Recent Strategic Hire', role: 'Recruited for the funded plan', sensitivity: ['funded-plan', 'goals'] },
        { name: 'Senior Web & Ops Builder', role: '3-yr veteran · carries core systems', sensitivity: ['middle-mgmt', 'tone'] },
        { name: 'Campaign Lead', role: 'Runs flagship launches', sensitivity: ['goals', 'rituals'] },
        { name: 'Content Specialist', role: 'Cross-team coordinator', sensitivity: ['rituals', 'tone'] },
        { name: 'Data & CRM Analyst', role: 'Quiet institutional anchor', sensitivity: ['middle-mgmt', 'horizon'] },
        { name: 'Junior Coordinator', role: 'Needs steady onboarding & path', sensitivity: ['funded-plan', 'horizon'] }
    ];

    let choices = {
        'funded-plan': 'bad',
        'rituals': 'bad',
        'middle-mgmt': 'bad',
        'goals': 'bad',
        'tone': 'bad',
        'horizon': 'bad'
    };
    let activePreset = 'interim-drift';

    function applyPreset(preset) {
        activePreset = preset;
        if (preset === 'interim-drift') {
            choices = { 'funded-plan': 'bad', 'rituals': 'bad', 'middle-mgmt': 'bad', 'goals': 'bad', 'tone': 'bad', 'horizon': 'bad' };
        } else if (preset === 'bulldozer') {
            choices = { 'funded-plan': 'bad', 'rituals': 'good', 'middle-mgmt': 'bad', 'goals': 'bad', 'tone': 'bad', 'horizon': 'good' };
        } else {
            choices = { 'funded-plan': 'good', 'rituals': 'good', 'middle-mgmt': 'good', 'goals': 'good', 'tone': 'good', 'horizon': 'good' };
        }
        renderAll();
    }

    function renderAll() {
        const ctx = loadContext();
        const goodCount = Object.values(choices).filter(v => v === 'good').length;
        const momentum = Math.round(14 + (goodCount / 6) * 80);
        const managingUpTax = choices['middle-mgmt'] === 'bad' ? 9 : 1;

        document.querySelectorAll('#lhPresetGroup [data-preset]').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.preset === activePreset ? 'true' : 'false');
        });

        document.getElementById('lhCheckpoints').innerHTML = CHECKPOINTS.map(cp => {
            const val = choices[cp.id];
            return `
                <article class="lh-cp-card">
                    <div class="lh-cp-head">
                        <strong style="font-size:0.86rem;">${escapeHtml(cp.day)}</strong>
                        <span class="wp-pill ${val === 'good' ? 'is-good' : 'is-bad'}">${val === 'good' ? 'Steward Move' : 'Drift / Damage'}</span>
                    </div>
                    <div class="lh-cp-opts">
                        <button type="button" class="lh-opt-btn ${val === 'bad' ? 'is-picked-bad' : ''}" data-cp="${cp.id}" data-val="bad">${escapeHtml(cp.bad)}</button>
                        <button type="button" class="lh-opt-btn ${val === 'good' ? 'is-picked-good' : ''}" data-cp="${cp.id}" data-val="good">${escapeHtml(cp.good)}</button>
                    </div>
                    <div class="lh-heard">${escapeHtml(val === 'good' ? cp.heardGood : cp.heardBad)}</div>
                </article>
            `;
        }).join('');

        document.querySelectorAll('[data-cp]').forEach(btn => {
            btn.addEventListener('click', () => {
                choices[btn.dataset.cp] = btn.dataset.val;
                activePreset = '';
                renderAll();
            });
        });

        let flightCount = 0;
        const rosterHtml = ROSTER.map(p => {
            const hits = p.sensitivity.filter(k => choices[k] === 'bad').length;
            let cls = 'is-invested';
            let stateText = 'Invested & Building';
            if (hits === 2 || (hits === 1 && goodCount <= 2)) {
                cls = 'is-flight';
                stateText = hits === 2 ? 'Updating Resume / Exit Risk' : 'Quietly Checking Out';
                flightCount++;
            } else if (hits === 1 || goodCount <= 3) {
                cls = 'is-cautious';
                stateText = 'Cautious · Watching Closely';
            }
            return `
                <div class="lh-person ${cls}">
                    <strong>${escapeHtml(p.name)}</strong>
                    <span class="lh-role">${escapeHtml(p.role)}</span>
                    <span class="lh-state">${stateText}</span>
                </div>
            `;
        }).join('');
        document.getElementById('lhRoster').innerHTML = rosterHtml;

        const estAttritionCost = Math.round((flightCount / 6) * ctx.teamSize * 0.35 * (ctx.avgSalary * 0.55));
        const pill = document.getElementById('lhStatusPill');
        pill.className = 'wp-pill ' + (goodCount >= 5 ? 'is-good' : (goodCount >= 3 ? 'is-warn' : 'is-bad'));
        pill.textContent = goodCount >= 5 ? 'Momentum Protected' : (goodCount >= 3 ? 'Fragile Transition' : 'Attrition Spiral');

        document.getElementById('lhKpis').innerHTML = `
            <div class="wp-kpi ${momentum >= 75 ? 'is-good' : (momentum >= 45 ? 'is-warn' : 'is-bad')}">
                <span class="wp-kpi-label">Dept Momentum</span>
                <span class="wp-kpi-val">${momentum}/100</span>
                <span class="wp-kpi-sub">${goodCount}/6 steward anchors live</span>
            </div>
            <div class="wp-kpi ${managingUpTax <= 2 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Managing-Up Tax</span>
                <span class="wp-kpi-val">${managingUpTax} hrs/wk</span>
                <span class="wp-kpi-sub">${choices['middle-mgmt'] === 'bad' ? 'Veterans training new bosses' : 'Internal bench elevated'}</span>
            </div>
            <div class="wp-kpi ${estAttritionCost === 0 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Projected Turnover Cost</span>
                <span class="wp-kpi-val">${fmtMoney(estAttritionCost)}</span>
                <span class="wp-kpi-sub">Recruiting + ramp replacement</span>
            </div>
        `;

        const box = document.getElementById('lhSummaryCallout');
        if (goodCount >= 5) {
            box.className = 'wp-callout is-good';
            box.innerHTML = '<strong>Steward Handover locked.</strong> Protecting inherited momentum, basic hospitality, respectful tone, and internal career equity keeps seasoned builders engaged instead of driving them out the door.';
        } else if (choices['middle-mgmt'] === 'bad') {
            box.className = 'wp-callout is-bad';
            box.innerHTML = '<strong>Middle-Management Layering Alert:</strong> Hiring extra management layers while leaving veteran staff flat on pay and title breeds instant resentment and forces your strongest builders to burn hours managing up—or leave.';
        } else {
            box.className = 'wp-callout is-warn';
            box.innerHTML = '<strong>Transition wobbling.</strong> Staff can handle honest constraints during leadership turnover, but cancelled rituals, blunt dollar mandates, and condescension accelerate exits fast.';
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);
        document.querySelectorAll('#lhPresetGroup [data-preset]').forEach(btn => {
            btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
        });

        renderHabitDrawer('habitDrawerMount', 'First-90-Days Leadership Transition Kit', [
            {
                title: 'Day-7 Keep / Pause / Evolve Ledger',
                note: 'Replaces interim silence with immediate clarity on inherited plans.',
                body: `TRANSITION LEDGER — FIRST 90 DAYS\n• KEEP (Moving full speed, zero interruption):\n  - [Funded initiatives & working team rituals]\n• PAUSE (Temporarily held, with exact review date):\n  - [Item + real reason + date we revisit]\n• EVOLVE (Co-designed with staff over next 45 days):\n  - [Area needing adjustment + listening session dates]`
            },
            {
                title: 'Internal-First Promotion Audit (Before Hiring Middle Management)',
                note: 'Prevents layering outside managers over capable existing veterans.',
                body: `BEFORE OPENING AN EXTERNAL MANAGER REQ:\n1. Who on the existing team already owns these systems or coaches peers?\n2. What specific gap (if any) prevents elevating them today?\n3. If an external hire is genuinely required, what pay, title, or scope growth protects veteran equity so nobody is forced to train their own boss for flat pay?`
            }
        ]);

        renderAll();
    });
})();
