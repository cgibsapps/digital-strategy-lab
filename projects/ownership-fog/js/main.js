(function () {
    'use strict';
    const { mountContextStrip, onContextChange, escapeHtml, renderHabitDrawer } = window.WPOS;

    const SCENARIOS = [
        {
            id: 'adhoc-ambush',
            num: 'Relay 01',
            title: 'The Ad-Hoc Ambush',
            sub: 'Unmarked intake collides with planned launches, sparking unfair blame.',
            lanes: [
                { who: 'Adjacent Requestors', fog: 'Drops urgent campaign ask in a random DM—no idea an intake queue exists.', clear: 'Submits via 60-second Front Door form and sees confirmed Thursday slot.' },
                { who: 'Department Manager', fog: 'Assumes “everyone is collaborating” with zero named project lead.', clear: 'Assigns one single-threaded DRI with authority to sequence trade-offs.' },
                { who: 'Specialist Builder', fog: 'Pulled off flagship work mid-sprint; previous DM request gets misplaced.', clear: 'Protected daily focus blocks; every task has files, owner, and deadline.' },
                { who: 'Executive Sponsor', fog: 'Only hears about missed launch after partner complains.', clear: 'Sees green/yellow/red risk flags on Tuesday—zero client-facing surprises.' }
            ]
        },
        {
            id: 'spreadsheet-mirage',
            num: 'Relay 02',
            title: 'The Spreadsheet Mirage',
            sub: 'Complex cross-team work trapped in 3 competing Excel tabs.',
            lanes: [
                { who: 'Executive Sponsor', fog: 'Reads last Tuesday’s stale Excel copy and thinks launch is on track.', clear: 'Checks live single-source Weekly Milestone Board in 30 seconds.' },
                { who: 'Department Manager', fog: 'Verbal scope change in meeting never updates any tracker.', clear: 'Logs 3-line Decision Receipt linking straight to active tasks.' },
                { who: 'Specialist Builder', fog: 'Builds against outdated requirements for 14 hours before catching drift.', clear: 'Works from one live task queue with explicit definition of done.' },
                { who: 'Adjacent Requestors', fog: 'Blames builders when final asset misses a change nobody wrote down.', clear: 'Approvals and change dates are visible to every lane.' }
            ]
        },
        {
            id: 'contractor-collision',
            num: 'Relay 03',
            title: 'The Contractor Collision',
            sub: 'Outside vendor hired mid-project with zero role boundary.',
            lanes: [
                { who: 'Executive Sponsor', fog: 'Hires outside contractor mid-stream without mapping handoffs.', clear: 'Defines exact DRI boundary before any outside contract starts.' },
                { who: 'Department Manager', fog: 'Leaves internal staff and vendor duplicating the same deliverables.', clear: 'Maps RACI roles clearly: Internal leads architecture; vendor handles overflow.' },
                { who: 'Specialist Builder', fog: 'Spends Friday night untangling incompatible contractor files.', clear: 'Reviews vendor checkpoints early via Weekly Risk Board.' },
                { who: 'Adjacent Requestors', fog: 'Confused about who to email; escalates twice.', clear: 'One Front Door routes every question to the right owner cleanly.' }
            ]
        }
    ];

    const SWITCHES = [
        { id: 'dri', title: 'Single-Threaded Owner (DRI)', desc: 'One named person owns the final call—ending “everyone owns it so nobody does.”' },
        { id: 'intake', title: 'Visible Front-Door Intake', desc: 'One plain-English request lane so coworkers stop losing projects in side-channel DMs.' },
        { id: 'board', title: 'Weekly Milestone & Risk Board', desc: 'Replaces brittle Excel tabs with a bird’s-eye view flagging blockers before they hit clients.' },
        { id: 'receipt', title: 'Written Decision Receipt', desc: 'Locks verbal meeting calls into a 3-line log so scope never shifts behind builders’ backs.' }
    ];

    let activeId = 'adhoc-ambush';
    let sw = { dri: false, intake: false, board: false, receipt: false };

    function renderAll() {
        const sc = SCENARIOS.find(x => x.id === activeId) || SCENARIOS[0];
        const onCount = Object.values(sw).filter(Boolean).length;
        const clear = onCount >= 3;

        document.getElementById('ofCaseBar').innerHTML = SCENARIOS.map(item => `
            <button type="button" class="wp-case-btn" data-sc="${item.id}" aria-pressed="${item.id === activeId}">
                <span class="wp-case-num">${item.num}</span>
                <span class="wp-case-title">${escapeHtml(item.title)}</span>
                <span class="wp-case-sub">${escapeHtml(item.sub)}</span>
            </button>
        `).join('');

        document.querySelectorAll('#ofCaseBar [data-sc]').forEach(btn => {
            btn.addEventListener('click', () => { activeId = btn.dataset.sc; renderAll(); });
        });

        const strokeCol = clear ? '#1f5c43' : (onCount >= 1 ? '#b45309' : '#b91c1c');
        document.getElementById('ofRelaySvg').innerHTML = `
            <svg viewBox="0 0 640 165" role="img" aria-label="4-lane cross-functional project relay">
                <rect width="640" height="165" rx="8" fill="#fcfaf6"/>
                ${['Exec Sponsor', 'Dept Manager', 'Builder (DRI)', 'Requestors'].map((lbl, i) => {
                    const y = 24 + i * 36;
                    const brokeHere = !clear && i === 2;
                    return `
                        <text x="14" y="${y + 4}" fill="#57534e" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600">${lbl}</text>
                        <line x1="120" y1="${y}" x2="${brokeHere ? '390' : '610'}" y2="${y}" stroke="${brokeHere ? '#b91c1c' : strokeCol}" stroke-width="3" ${!clear ? 'stroke-dasharray="6 4"' : ''}/>
                        <circle cx="${160 + i * 110}" cy="${y}" r="7" fill="${brokeHere ? '#b91c1c' : strokeCol}"/>
                        ${brokeHere ? `<text x="404" y="${y + 4}" fill="#b91c1c" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700">✕ BATON DROPPED / BLAME SPIKE</text>` : ''}
                    `;
                }).join('')}
            </svg>
        `;

        document.getElementById('ofLaneList').innerHTML = sc.lanes.map(l => `
            <div class="of-lane-card ${clear ? 'is-clear' : 'is-fog'}">
                <strong style="font-family:var(--wp-mono);font-size:0.72rem;text-transform:uppercase;color:${clear ? 'var(--wp-good)' : 'var(--wp-bad)'};">${escapeHtml(l.who)}</strong>
                <div style="margin-top:0.15rem;">${escapeHtml(clear ? l.clear : l.fog)}</div>
            </div>
        `).join('');

        const reworkHrs = Math.max(2, 26 - onCount * 6);
        const delayDays = Math.max(0, 12 - onCount * 3);
        const blameRisk = Math.max(5, 92 - onCount * 22);

        const pill = document.getElementById('ofStatusPill');
        pill.className = 'wp-pill ' + (clear ? 'is-good' : (onCount >= 1 ? 'is-warn' : 'is-bad'));
        pill.textContent = clear ? 'Clean Relay' : (onCount >= 1 ? 'Clearing Fog' : 'Ownership Fog');

        document.getElementById('ofKpis').innerHTML = `
            <div class="wp-kpi ${reworkHrs <= 6 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Sprint Rework Hours</span>
                <span class="wp-kpi-val">${reworkHrs} hrs</span>
                <span class="wp-kpi-sub">${clear ? 'Built right on Pass 1' : 'Avoidable do-overs'}</span>
            </div>
            <div class="wp-kpi ${delayDays === 0 ? 'is-good' : 'is-warn'}">
                <span class="wp-kpi-label">Launch Slippage</span>
                <span class="wp-kpi-val">${delayDays} days</span>
                <span class="wp-kpi-sub">${delayDays === 0 ? 'On schedule' : 'Spilling toward clients'}</span>
            </div>
            <div class="wp-kpi ${blameRisk <= 20 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Unwarranted Blame</span>
                <span class="wp-kpi-val">${blameRisk}%</span>
                <span class="wp-kpi-sub">${blameRisk <= 20 ? 'Clear roles kill politics' : 'Finger-pointing high'}</span>
            </div>
        `;

        document.getElementById('ofSwitches').innerHTML = SWITCHES.map(item => {
            const on = Boolean(sw[item.id]);
            return `
                <button type="button" class="wp-switch-card ${on ? 'is-on' : ''}" data-sw="${item.id}" aria-pressed="${on}">
                    <span class="wp-switch-copy">
                        <strong>${escapeHtml(item.title)}</strong>
                        <span>${escapeHtml(item.desc)}</span>
                    </span>
                    <span class="wp-toggle-pill" aria-hidden="true"></span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('#ofSwitches [data-sw]').forEach(btn => {
            btn.addEventListener('click', () => { sw[btn.dataset.sw] = !sw[btn.dataset.sw]; renderAll(); });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);
        document.getElementById('ofToggleAllBtn').addEventListener('click', () => {
            const allOn = Object.values(sw).every(Boolean);
            sw = { dri: !allOn, intake: !allOn, board: !allOn, receipt: !allOn };
            renderAll();
        });

        renderHabitDrawer('habitDrawerMount', '1-Page Role, DRI & Risk Charter', [
            {
                title: '1-Page Initiative Charter (Kills Ownership Fog)',
                note: 'Complete in 5 minutes before any cross-functional project kicks off.',
                body: `INITIATIVE CHARTER — [Project Name]\n• Single-Threaded Owner (DRI): [One Name]\n• Executive Approver (Final Sign-Off): [One Name]\n• Front-Door Intake & Assets Link: [URL]\n• Weekly Milestone Gates: [Tue Risk Check / Thu Review / Launch Date]\n• Explicit Out-of-Scope Items: [Prevents surprise mid-sprint bloat]`
            }
        ]);

        renderAll();
    });
})();
