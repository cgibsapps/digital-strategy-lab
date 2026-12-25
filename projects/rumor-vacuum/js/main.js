(function () {
    'use strict';
    const { mountContextStrip, loadContext, onContextChange, copyText, escapeHtml, renderHabitDrawer } = window.WPOS;

    const SHIFTS = [
        {
            id: 'frozen-plan',
            num: 'Shift 01',
            title: 'The Quietly Frozen Plan',
            sub: 'A funded hiring & resource plan stops moving with zero explanation.',
            spin: '“We remain deeply committed to strategic alignment and are continuously evaluating optimal resource pacing for the fiscal year.”',
            rumors: [
                { hr: 4, text: '“Did you notice the two open requisitions vanished from the careers page? Nobody mentioned it.”' },
                { hr: 24, text: '“I heard the funding got pulled back to central admin—meaning our workload is doubling permanently.”' },
                { hr: 52, text: '“People are already updating resumes. Why stay for a plan that leadership quietly killed behind closed doors?”' }
            ],
            lanes: {
                what: 'We are pausing two of the four planned hires for the next 90 days while interim leadership completes a budget review.',
                why: 'The departing leader’s approval has to be re-signed under the new fiscal oversight threshold—this is an administrative hold, not a performance judgment on our team.',
                input: 'Fixed: the 90-day hiring pause. Open for your input: which two lower-impact projects we explicitly pause so nobody absorbs extra unpaid workload.',
                next: 'Next concrete update: Thursday at 2:00 PM in All-Staff (even if the sign-off is still in progress, you will see the exact status).'
            }
        },
        {
            id: 'sudden-contractor',
            num: 'Shift 02',
            title: 'The Sudden Outside Contractor',
            sub: 'An outside vendor appears doing work internal staff could handle.',
            spin: '“We are thrilled to leverage external strategic partners to accelerate cross-functional synergies across key deliverables.”',
            rumors: [
                { hr: 6, text: '“Who is this outside consultant on the calendar? They’re asking for files on a system I already built.”' },
                { hr: 28, text: '“They told us there’s no money for raises, yet they just hired an agency to replace our best work.”' },
                { hr: 60, text: '“Clearly leadership doesn’t trust our team’s skills. Don’t bother pitching new ideas anymore.”' }
            ],
            lanes: {
                what: 'We brought in a short-term contractor for 6 weeks strictly for overflow event production—not to replace internal digital or strategy roles.',
                why: 'This came from a one-time restricted event grant that legally cannot be moved into recurring staff salaries.',
                input: 'Fixed: the 6-week grant window. Open for your input: internal staff own the architectural sign-off and decide what work stays in-house.',
                next: 'Next concrete update: We will review contractor handoff and internal capability gaps together at Friday’s retrospective.'
            }
        },
        {
            id: 'cancelled-allstaff',
            num: 'Shift 03',
            title: 'The Cancelled All-Staff',
            sub: 'Recurring meetings vanish; only vague revenue targets remain.',
            spin: '“To give everyone time back, we are streamlining meetings. Please remain focused on hitting our annual fundraising target.”',
            rumors: [
                { hr: 3, text: '“All-staff cancelled 15 minutes before start again—that’s the third month in a row.”' },
                { hr: 20, text: '“Nobody upstairs actually has a plan beyond shouting a dollar target at us.”' },
                { hr: 48, text: '“If leadership won’t show up for a 45-minute room check-in, why are we busting our tails here?”' }
            ],
            lanes: {
                what: 'We dropped the ball on cancelling All-Staff late. Starting next month, it is locked on the first Tuesday with a published agenda 48 hours ahead.',
                why: 'Interim transition chaos left us reacting day-to-day, which made communication go dark right when you needed clarity most.',
                input: 'Fixed: our annual target. Open for your input: submit anonymous or named Q&A questions before Monday noon so we answer the real questions in the room.',
                next: 'Next concrete update: Draft Q2 roadmap hits your inbox Tuesday at 10:00 AM for team redlines.'
            }
        },
        {
            id: 'closed-reorg',
            num: 'Shift 04',
            title: 'The Closed-Door Reorg',
            sub: 'Reporting lines shift overnight without explaining why.',
            spin: '“These exciting organizational enhancements position us for next-generation excellence and streamlined agility.”',
            rumors: [
                { hr: 2, text: '“Wait—I report to a brand-new middle manager now? Nobody even told me before the org chart email.”' },
                { hr: 18, text: '“They brought in another manager layer instead of promoting anyone who actually knows how this place runs.”' },
                { hr: 44, text: '“Everyone is protecting their own turf now because nobody knows who is actually safe.”' }
            ],
            lanes: {
                what: 'We are moving Web and Content into one unified Digital Operations group effective the 1st, with no layoffs and no hidden title downgrades.',
                why: 'Handoffs between two separate reporting chains caused 3 weeks of avoidable launch delays last quarter.',
                input: 'Fixed: unified reporting. Open for your input: 1:1 role-scope conversations this week to clarify decision authority and career paths before anything locks.',
                next: 'Next concrete update: Individual 1:1 invites go out today by 3:00 PM; full operating charter published Friday.'
            }
        }
    ];

    const LANE_META = [
        { key: 'what', title: '1. What Changed (Plain English)', desc: 'State the concrete fact without buzzwords or euphemisms.' },
        { key: 'why', title: '2. Why Now (Real Constraint, Not Spin)', desc: 'Explain the actual reason or budget rule so people stop inventing worse ones.' },
        { key: 'input', title: '3. Fixed vs. Where You Have Real Input', desc: 'Be honest about what is already decided and genuinely invite input where it counts.' },
        { key: 'next', title: '4. Exact Next Update Date', desc: 'Commit to when the team hears next—even if the final answer is still in progress.' }
    ];

    let activeShiftId = 'frozen-plan';
    let hoursSilent = 48;
    let lanesOpen = { what: false, why: false, input: false, next: false };

    function getShift() { return SHIFTS.find(s => s.id === activeShiftId) || SHIFTS[0]; }

    function buildCandorMemo(shift) {
        const parts = [];
        if (lanesOpen.what) parts.push(`WHAT CHANGED:\n${shift.lanes.what}`);
        if (lanesOpen.why) parts.push(`WHY NOW:\n${shift.lanes.why}`);
        if (lanesOpen.input) parts.push(`FIXED VS. YOUR INPUT:\n${shift.lanes.input}`);
        if (lanesOpen.next) parts.push(`WHEN YOU WILL HEAR NEXT:\n${shift.lanes.next}`);
        if (!parts.length) return 'Toggle any of the 4 Decision Window lanes above to assemble a plain-English, trust-building update.';
        return parts.join('\n\n');
    }

    function renderAll() {
        const shift = getShift();
        const openCount = Object.values(lanesOpen).filter(Boolean).length;
        const ctx = loadContext();

        document.getElementById('rvCaseBar').innerHTML = SHIFTS.map(s => `
            <button type="button" class="wp-case-btn" data-shift="${s.id}" aria-pressed="${s.id === activeShiftId}">
                <span class="wp-case-num">${s.num}</span>
                <span class="wp-case-title">${escapeHtml(s.title)}</span>
                <span class="wp-case-sub">${escapeHtml(s.sub)}</span>
            </button>
        `).join('');

        document.querySelectorAll('#rvCaseBar [data-shift]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeShiftId = btn.dataset.shift;
                renderAll();
            });
        });

        document.getElementById('rvHourVal').textContent = `${hoursSilent} Hours`;

        const baseTrustDrop = Math.min(68, Math.round(hoursSilent * 0.92));
        const trustScore = Math.max(12, Math.min(96, 84 - Math.round(baseTrustDrop * (1 - openCount * 0.24)) + openCount * 3));
        const activeRumors = openCount >= 3 ? 0 : shift.rumors.filter(r => hoursSilent >= r.hr).length;
        const focusHoursLost = openCount === 4 ? 0 : Math.round((hoursSilent / 12) * (ctx.teamSize * 0.35) * (1 - openCount * 0.22));

        document.getElementById('rvKpis').innerHTML = `
            <div class="wp-kpi ${trustScore >= 72 ? 'is-good' : (trustScore >= 48 ? 'is-warn' : 'is-bad')}">
                <span class="wp-kpi-label">Team Trust Index</span>
                <span class="wp-kpi-val">${trustScore}/100</span>
                <span class="wp-kpi-sub">${openCount >= 3 ? 'Candor stabilizes the room' : 'Silence drains trust fast'}</span>
            </div>
            <div class="wp-kpi ${activeRumors === 0 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Active Hallway Rumors</span>
                <span class="wp-kpi-val">${activeRumors} / 3</span>
                <span class="wp-kpi-sub">${activeRumors === 0 ? 'Vacuum collapsed' : 'Worst-case assumptions spreading'}</span>
            </div>
            <div class="wp-kpi ${focusHoursLost <= 4 ? 'is-good' : 'is-warn'}">
                <span class="wp-kpi-label">Focus Hours Burned</span>
                <span class="wp-kpi-val">${focusHoursLost} hrs</span>
                <span class="wp-kpi-sub">Speculating across ${ctx.teamSize} staff</span>
            </div>
        `;

        document.getElementById('rvRumorGrid').innerHTML = shift.rumors.map(r => {
            const spawned = hoursSilent >= r.hr;
            const cleared = openCount >= 3;
            if (!spawned && !cleared) {
                return `<div class="rv-rumor-card" style="opacity:0.45;border-style:dashed;background:var(--wp-subtle);border-color:var(--wp-border);"><span class="rv-rumor-time" style="color:var(--wp-muted);">Hour ${r.hr} · Not yet triggered</span><div>Drag silence clock past ${r.hr} hours to see what fills this gap.</div></div>`;
            }
            return `
                <div class="rv-rumor-card ${cleared ? 'is-cleared' : ''}">
                    <span class="rv-rumor-time">${cleared ? 'NEUTRALIZED BY CANDOR' : `HOUR ${r.hr} · HALLWAY SPECULATION`}</span>
                    <div style="margin-top:0.2rem;${cleared ? 'text-decoration:line-through;opacity:0.75;' : 'font-weight:600;'}">${escapeHtml(r.text)}</div>
                </div>
            `;
        }).join('');

        const pill = document.getElementById('rvWindowPill');
        pill.className = 'wp-pill ' + (openCount === 4 ? 'is-good' : (openCount >= 2 ? 'is-warn' : 'is-bad'));
        pill.textContent = `${openCount}/4 Lanes Open`;

        document.getElementById('rvLaneSwitches').innerHTML = LANE_META.map(l => {
            const on = Boolean(lanesOpen[l.key]);
            return `
                <button type="button" class="wp-switch-card ${on ? 'is-on' : ''}" data-lane="${l.key}" aria-pressed="${on}">
                    <span class="wp-switch-copy">
                        <strong>${escapeHtml(l.title)}</strong>
                        <span>${escapeHtml(l.desc)}</span>
                    </span>
                    <span class="wp-toggle-pill" aria-hidden="true"></span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('#rvLaneSwitches [data-lane]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.lane;
                lanesOpen[k] = !lanesOpen[k];
                renderAll();
            });
        });

        document.getElementById('rvSpinPreview').textContent = shift.spin;
        document.getElementById('rvCandorPreview').textContent = buildCandorMemo(shift);
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);

        document.getElementById('rvHourSlider').addEventListener('input', (e) => {
            hoursSilent = Number(e.target.value);
            renderAll();
        });

        document.getElementById('rvOpenAllBtn').addEventListener('click', () => {
            const allOn = Object.values(lanesOpen).every(Boolean);
            lanesOpen = { what: !allOn, why: !allOn, input: !allOn, next: !allOn };
            renderAll();
        });

        document.getElementById('rvCopyMemoBtn').addEventListener('click', (e) => {
            copyText(buildCandorMemo(getShift()), e.currentTarget, 'Copied Memo ✓');
        });

        renderHabitDrawer('habitDrawerMount', 'Transparency & Open-Meeting Templates', [
            {
                title: '4-Lane Transparent Update Memo',
                note: 'Send within 24 hours of any org, budget, or leadership change.',
                body: `SUBJECT: Clear Update on [Topic] — What Changed & What Happens Next\n\n1. What changed (plain English):\n   [State the exact fact without jargon]\n\n2. Why now (the real constraint):\n   [Explain the real budget, timeline, or operational reason]\n\n3. What is fixed vs. where you have real input:\n   - Fixed: [Non-negotiable boundary]\n   - Open for your input: [What the team gets to shape + how]\n\n4. When you will hear next:\n   [Exact date/time — even if the update is "still in review"]`
            },
            {
                title: 'Human All-Staff Q&A Protocol',
                note: 'Turns defensive broadcasts into psychologically safe conversations.',
                body: `ALL-STAFF OPEN DISCUSSION RULES\n• Agenda & real numbers sent 48 hours ahead (no surprise ambushes)\n• 40% of meeting reserved for live & anonymous Q&A\n• Ban on condescending deflections ("just do your part")\n• If leadership doesn't know an answer, log it publicly with a 5-day follow-up owner`
            }
        ]);

        renderAll();
    });
})();
