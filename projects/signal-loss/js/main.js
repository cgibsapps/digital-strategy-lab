(function () {
    'use strict';
    const { mountContextStrip, loadContext, onContextChange, fmtMoney, escapeHtml, renderHabitDrawer } = window.WPOS;

    const SWITCHES = [
        { id: 'relay', title: 'Context Relay (Monday 5-Bullet Pulse)', desc: 'Leadership decisions and upcoming initiatives are shared in writing every Monday so context never dies in a middle layer.' },
        { id: 'ledger', title: 'Capability Ledger ("Past Lives & Hidden Skills")', desc: 'Visible team index documenting what every new and existing builder has shipped previously so leadership stops overlooking internal talent.' },
        { id: 'frontdoor', title: 'Visible Front Door (Zero-Friction Intake)', desc: 'One plain-English request lane shared across departments so coworkers stop lobbing ad-hoc side-channel favors.' },
        { id: 'receipt', title: '3-Line Decision Receipt', desc: 'Every meeting decision gets logged in 3 lines: What we decided, Who owns it, and When we revisit it—ending decision amnesia.' }
    ];

    const CASES = [
        {
            id: 'gatekeeper',
            num: 'Case 01',
            title: 'The Quiet Gatekeeper',
            sub: 'Manager withholds leadership context until work is outsourced.',
            primarySwitch: 'relay',
            secondarySwitch: 'ledger',
            brokenCostBase: 45000,
            brokenMoraleDelta: -38,
            brokenHoursLost: 18,
            brokenPath: [
                { floor: 'Executive Floor', status: 'warn', quote: '“We have three major digital initiatives coming up—flag who has capacity.”', heard: 'Assumes department managers are sharing upcoming priorities with their teams.', fix: 'Publish a 5-bullet Monday Leadership Pulse directly to all department channels.' },
                { floor: 'Team Manager', status: 'bad', quote: '“Not much work coming down the pipe this week, folks. Stay caught up.”', heard: 'Team senses they are being starved of real projects while leadership looks elsewhere.', fix: 'Relay real upstream priorities transparently—even when timelines are still forming.' },
                { floor: 'Core Team', status: 'bad', quote: '“Why did an outside agency just get hired to build something we can crush in two weeks?”', heard: 'Resentment builds; skilled builders conclude leadership has zero faith in them.', fix: 'Pair Context Relay with a visible Capability Ledger so internal capacity is obvious upstairs.' }
            ],
            fixedPath: [
                { floor: 'Executive Floor', status: 'good', quote: '“Monday Pulse posted: Q3 flagship build needs scoping by Thursday.”', heard: 'Entire team sees the priority at the same time—zero gatekeeping.', fix: 'Context flows cleanly across floors without waiting for verbal relay.' },
                { floor: 'Team Manager', status: 'good', quote: '“Our Capability Ledger shows two builders who have shipped this exact architecture.”', heard: 'Manager advocates upward with concrete proof instead of hoarding info.', fix: 'Work stays in-house, saving $45K in agency spend.' },
                { floor: 'Core Team', status: 'good', quote: '“We scoped the v1 sprint before Wednesday—ready to present directly.”', heard: 'High trust, visible ownership, zero outsourced resentment.', fix: 'Internal team executes faster than an outside vendor could onboard.' }
            ]
        },
        {
            id: 'invisible-bench',
            num: 'Case 02',
            title: 'The Invisible Bench',
            sub: 'Leadership never learns staff backgrounds & assumes they cannot innovate.',
            primarySwitch: 'ledger',
            secondarySwitch: 'relay',
            brokenCostBase: 32000,
            brokenMoraleDelta: -31,
            brokenHoursLost: 14,
            brokenPath: [
                { floor: 'Executive Floor', status: 'bad', quote: '“This interactive concept is probably over our staff’s heads—let’s simplify or hire out.”', heard: 'Leadership mistakes their own ignorance of staff history for a skill deficit.', fix: 'Review each hire’s past portfolio and maintain a shared Capability Ledger.' },
                { floor: 'Team Manager', status: 'warn', quote: '“Just stick to routine updates for now—that’s what your title says.”', heard: 'Pigeonholes a multidisciplinary builder into the narrowest slice of their skillset.', fix: 'Inventory unconventional skills during onboarding and quarterly reviews.' },
                { floor: 'Core Team', status: 'bad', quote: '“I literally built systems ten times harder than this at my last two jobs—nobody even asked.”', heard: 'Innovation dies on the vine; top talent starts interviewing where they are trusted.', fix: 'Publish a lightweight 1-page Team Capability Index leadership actually reads.' }
            ],
            fixedPath: [
                { floor: 'Executive Floor', status: 'good', quote: '“Checked the Capability Ledger—our developer built custom web apps and UX systems before joining.”', heard: 'Leadership stops guessing and starts deploying real talent already on payroll.', fix: 'Innovation stays internal at zero extra vendor cost.' },
                { floor: 'Team Manager', status: 'good', quote: '“Take point on the prototype pitch and walk leadership through it Friday.”', heard: 'Staff expertise is actively invited into strategic conversations.', fix: 'Builders feel seen for their judgment, not just their narrow job title.' },
                { floor: 'Core Team', status: 'good', quote: '“Shipped a working prototype in 48 hours using constraints we already know inside out.”', heard: 'Momentum and pride surge across the team.', fix: 'High-leverage craft replaces quiet disengagement.' }
            ]
        },
        {
            id: 'hallway-ambush',
            num: 'Case 03',
            title: 'The Hallway Ambush',
            sub: 'Coworkers send ad-hoc favors, then get mad when work slips.',
            primarySwitch: 'frontdoor',
            secondarySwitch: 'receipt',
            brokenCostBase: 14000,
            brokenMoraleDelta: -26,
            brokenHoursLost: 22,
            brokenPath: [
                { floor: 'Adjacent Coworkers', status: 'warn', quote: '“Hey quick favor—can you update this page by tomorrow? Just dropping it in your DM.”', heard: 'Coworker has no idea an intake process exists and treats it like a 5-minute tweak.', fix: 'Advertise one dead-simple Front Door link in email footers, Slack headers, and org intros.' },
                { floor: 'Core Team', status: 'bad', quote: '“I was buried in 4 planned launches and lost that DM—now they’re escalating to my boss.”', heard: 'Side-channel requests silently collide with prioritized work and get misplaced.', fix: 'Use a warm, non-bureaucratic 2-line redirect into the visible queue.' },
                { floor: 'Team Manager', status: 'bad', quote: '“Why are other departments saying our team drops the ball?”', heard: 'Unmarked intake turns an invisible workflow gap into a reputation hit.', fix: 'Make intake turnaround times public so every partner knows what to expect.' }
            ],
            fixedPath: [
                { floor: 'Adjacent Coworkers', status: 'good', quote: '“Submitted via the Team Front Door—saw my request land in Thursday’s slot immediately.”', heard: 'Coworkers get instant confirmation and a real delivery date instead of DM roulette.', fix: 'Transparency eliminates side-channel anxiety.' },
                { floor: 'Core Team', status: 'good', quote: '“Zero surprise ambushes—every ask has files, deadline, and owner in one place.”', heard: 'Deep work stays protected while urgent needs still have a clear fast lane.', fix: 'Predictable execution replaces firefighting.' },
                { floor: 'Team Manager', status: 'good', quote: '“On-time delivery hit 96% this month and partner complaints dropped to zero.”', heard: 'Other teams trust the process because it actually makes their lives easier.', fix: 'Intake feels like a concierge desk, not red tape.' }
            ]
        },
        {
            id: 'decision-amnesia',
            num: 'Case 04',
            title: 'Decision Amnesia',
            sub: 'Meeting calls go untracked until leadership forgets what they approved.',
            primarySwitch: 'receipt',
            secondarySwitch: 'relay',
            brokenCostBase: 21000,
            brokenMoraleDelta: -29,
            brokenHoursLost: 19,
            brokenPath: [
                { floor: 'Executive Floor', status: 'bad', quote: '“Wait—why did we build Option B? I don’t remember approving that two weeks ago.”', heard: 'Verbal approval evaporated the second the Zoom closed, triggering expensive rework.', fix: 'Post a 3-line Decision Receipt in the shared thread before leaving the room.' },
                { floor: 'Team Manager', status: 'bad', quote: '“Nobody wrote down who owned the follow-up, so it sat untouched for 10 days.”', heard: 'Important action items vanish until a deadline is already on fire.', fix: 'Every follow-up requires 1 named owner + 1 date before the meeting adjourns.' },
                { floor: 'Core Team', status: 'bad', quote: '“We spent 20 hours building what was agreed to—now we’re scrambling to undo it.”', heard: 'Team burns out redoing work caused by leadership memory lapses.', fix: 'A searchable Decision Log protects builders from moving goalposts.' }
            ],
            fixedPath: [
                { floor: 'Executive Floor', status: 'good', quote: '“Saw the Decision Receipt from Oct 12—yep, we approved Option B. Keep moving.”', heard: 'Zero revisionist history; everyone operates from one shared record.', fix: 'Written receipts end accidental whiplash.' },
                { floor: 'Team Manager', status: 'good', quote: '“All 3 action items have one owner and a Tuesday check-in—nothing slipped.”', heard: 'Follow-through happens automatically instead of at the 11th hour.', fix: 'Accountability feels calm, not punitive.' },
                { floor: 'Core Team', status: 'good', quote: '“Zero rework this sprint—we shipped clean on the first pass.”', heard: 'Protected craft time and higher confidence in leadership commitments.', fix: 'Meetings finally produce durable outcomes.' }
            ]
        }
    ];

    let activeCaseId = 'gatekeeper';
    let switches = { relay: false, ledger: false, frontdoor: false, receipt: false };
    let xrayOn = false;
    let pulseTick = 0;

    function getCase() { return CASES.find(c => c.id === activeCaseId) || CASES[0]; }

    function evaluateState() {
        const c = getCase();
        const hasPrimary = switches[c.primarySwitch];
        const hasSecondary = switches[c.secondarySwitch];
        const onCount = Object.values(switches).filter(Boolean).length;
        const ctx = loadContext();
        const scale = ctx.teamSize / 15;

        let status = 'broken'; // 'broken' | 'partial' | 'fixed'
        if (hasPrimary && hasSecondary) status = 'fixed';
        else if (hasPrimary || hasSecondary) status = 'partial';

        const cost = status === 'fixed' ? 0 : Math.round(c.brokenCostBase * scale * (status === 'partial' ? 0.42 : 1));
        const hours = status === 'fixed' ? 2 : Math.round(c.brokenHoursLost * (status === 'partial' ? 0.5 : 1));
        const morale = status === 'fixed' ? 18 : Math.round(c.brokenMoraleDelta * (status === 'partial' ? 0.45 : 1));
        return { status, cost, hours, morale, onCount, hasPrimary, hasSecondary };
    }

    function renderSvg(evalRes) {
        const c = getCase();
        const isFixed = evalRes.status === 'fixed';
        const isPartial = evalRes.status === 'partial';
        const lineColor = isFixed ? '#1f5c43' : (isPartial ? '#b45309' : '#b91c1c');
        const dash = isFixed ? '' : 'stroke-dasharray="7 5"';

        const floors = [
            { y: 18, label: 'FLOOR 04 · EXECUTIVE FLOOR', sub: isFixed ? 'Context visible & synced' : (c.id === 'invisible-bench' ? 'Unaware of staff history' : 'Priorities trapped upstairs') },
            { y: 102, label: 'FLOOR 03 · TEAM MANAGER', sub: isFixed ? 'Active relay & advocate' : (c.id === 'gatekeeper' ? 'SIGNAL BLOCKED (“Not much going on”)' : 'No tracking or intake lane') },
            { y: 186, label: 'FLOOR 02 · CORE BUILDERS', sub: isFixed ? 'Full context · shipping in-house' : 'Starved of context / rework spike' },
            { y: 270, label: 'FLOOR 01 · ADJACENT COWORKERS', sub: isFixed ? 'Uses clear Front Door queue' : (c.id === 'hallway-ambush' ? 'Side-channel DM ambushes' : 'Out-of-sync expectations') }
        ];

        const badgeText = isFixed ? 'SIGNAL INTACT (4/4 FLOORS SYNCED)' : (isPartial ? 'PARTIAL PATCH (STILL LEAKING)' : 'CRITICAL SIGNAL LOSS DETECTED');
        const badgeBg = isFixed ? '#e8f4ee' : (isPartial ? '#fef3c7' : '#fee2e2');

        const svg = `
        <svg viewBox="0 0 640 356" role="img" aria-label="Four-floor organizational communication diagram">
            <rect x="0" y="0" width="640" height="356" rx="10" fill="#fcfaf6"/>
            <line x1="88" y1="54" x2="88" y2="306" stroke="${lineColor}" stroke-width="4" ${dash}/>
            <circle cx="88" cy="${54 + ((pulseTick * 42) % 252)}" r="8" fill="${lineColor}" opacity="0.9">
                <animate attributeName="cy" values="54;306;54" dur="${isFixed ? '3.4s' : '1.9s'}" repeatCount="indefinite"/>
            </circle>
            ${floors.map((f, i) => `
                <g transform="translate(116, ${f.y})">
                    <rect width="504" height="66" rx="10" fill="#fffefb" stroke="${!isFixed && ((c.id === 'gatekeeper' && i === 1) || (c.id === 'invisible-bench' && i === 0) || (c.id === 'hallway-ambush' && i === 3) || (c.id === 'decision-amnesia' && i === 0)) ? '#b91c1c' : '#d8cfc2'}" stroke-width="${!isFixed && i === 1 ? '2' : '1.3'}"/>
                    <circle cx="-28" cy="33" r="10" fill="${isFixed ? '#1f5c43' : (i === 2 ? '#b91c1c' : '#374999')}"/>
                    <text x="-28" y="37" text-anchor="middle" fill="#fff" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">${4 - i}</text>
                    <text x="16" y="27" fill="#374999" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600">${escapeHtml(f.label)}</text>
                    <text x="16" y="48" fill="#181715" font-family="Plus Jakarta Sans, sans-serif" font-size="13.5" font-weight="700">${escapeHtml(f.sub)}</text>
                </g>
            `).join('')}
            <g transform="translate(116, 342)">
                <rect x="0" y="-12" width="504" height="22" rx="6" fill="${badgeBg}"/>
                <text x="252" y="3" text-anchor="middle" fill="${lineColor}" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600">${badgeText}</text>
            </g>
        </svg>`;
        document.getElementById('slSvgStage').innerHTML = svg;
    }

    function renderAll() {
        const c = getCase();
        const ev = evaluateState();

        // Case selector
        document.getElementById('slCaseBar').innerHTML = CASES.map(item => `
            <button type="button" class="wp-case-btn" data-case="${item.id}" aria-pressed="${item.id === activeCaseId}">
                <span class="wp-case-num">${item.num}</span>
                <span class="wp-case-title">${escapeHtml(item.title)}</span>
                <span class="wp-case-sub">${escapeHtml(item.sub)}</span>
            </button>
        `).join('');

        document.querySelectorAll('#slCaseBar [data-case]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeCaseId = btn.dataset.case;
                pulseTick++;
                renderAll();
            });
        });

        renderSvg(ev);

        // Bubbles
        const steps = ev.status === 'fixed' ? c.fixedPath : c.brokenPath;
        document.getElementById('slBubbleFeed').innerHTML = steps.map((s, idx) => `
            <article class="sl-bubble ${ev.status === 'fixed' ? 'is-fixed' : 'is-broken'}" data-toggle-xray="${idx}">
                <div class="sl-bubble-who">
                    <span>${escapeHtml(s.floor)}</span>
                    <span>${xrayOn ? 'X-Ray Active' : 'Click to X-Ray'}</span>
                </div>
                <p class="sl-bubble-quote">${escapeHtml(s.quote)}</p>
                ${xrayOn ? `
                    <div class="sl-xray-box">
                        <div>
                            <strong style="color:var(--wp-bad);">What Actually Happens</strong>
                            <span>${escapeHtml(s.heard)}</span>
                        </div>
                        <div>
                            <strong style="color:var(--wp-good);">The Structural Fix</strong>
                            <span>${escapeHtml(s.fix)}</span>
                        </div>
                    </div>
                ` : ''}
            </article>
        `).join('');

        document.querySelectorAll('[data-toggle-xray]').forEach(el => {
            el.addEventListener('click', () => {
                xrayOn = !xrayOn;
                renderAll();
            });
        });

        const xrayBtn = document.getElementById('slXrayToggle');
        xrayBtn.setAttribute('aria-pressed', xrayOn ? 'true' : 'false');
        xrayBtn.textContent = xrayOn ? 'X-Ray Lens: ON' : 'X-Ray Lens: Off';

        // Verdict pill + KPIs
        const pill = document.getElementById('slVerdictPill');
        pill.className = 'wp-pill ' + (ev.status === 'fixed' ? 'is-good' : (ev.status === 'partial' ? 'is-warn' : 'is-bad'));
        pill.textContent = ev.status === 'fixed' ? 'Circuit Closed' : (ev.status === 'partial' ? 'Partial Fix' : 'Signal Leaking');

        document.getElementById('slKpis').innerHTML = `
            <div class="wp-kpi ${ev.cost === 0 ? 'is-good' : (ev.status === 'partial' ? 'is-warn' : 'is-bad')}">
                <span class="wp-kpi-label">Avoidable Waste / Outsource</span>
                <span class="wp-kpi-val">${fmtMoney(ev.cost)}</span>
                <span class="wp-kpi-sub">Scaled to ${loadContext().teamSize}-person org</span>
            </div>
            <div class="wp-kpi ${ev.hours <= 3 ? 'is-good' : 'is-warn'}">
                <span class="wp-kpi-label">Weekly Rework / Lost Hrs</span>
                <span class="wp-kpi-val">${ev.hours} hrs</span>
                <span class="wp-kpi-sub">Across affected team</span>
            </div>
            <div class="wp-kpi ${ev.morale >= 0 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Team Trust Shift</span>
                <span class="wp-kpi-val">${ev.morale > 0 ? '+' : ''}${ev.morale}%</span>
                <span class="wp-kpi-sub">${ev.morale >= 0 ? 'Builders feel seen & trusted' : 'Quiet resentment compounding'}</span>
            </div>
        `;

        const vBox = document.getElementById('slVerdictBox');
        const primaryName = SWITCHES.find(s => s.id === c.primarySwitch).title;
        const secondaryName = SWITCHES.find(s => s.id === c.secondarySwitch).title;
        if (ev.status === 'fixed') {
            vBox.className = 'wp-callout is-good';
            vBox.innerHTML = `<strong>Leak sealed.</strong> Pairing <em>${escapeHtml(primaryName)}</em> with <em>${escapeHtml(secondaryName)}</em> removes structural guesswork so your team executes cleanly without politics or unnecessary outsourcing.`;
        } else if (ev.status === 'partial') {
            vBox.className = 'wp-callout is-warn';
            vBox.innerHTML = `<strong>Half-patched system.</strong> You closed one gap, but this breakdown needs both <em>${escapeHtml(primaryName)}</em> and <em>${escapeHtml(secondaryName)}</em> turned on to stop recurring leaks.`;
        } else {
            vBox.className = 'wp-callout is-bad';
            vBox.innerHTML = `<strong>Why it keeps happening:</strong> Nobody wakes up trying to miscommunicate—the org simply lacks <em>${escapeHtml(primaryName)}</em> and <em>${escapeHtml(secondaryName)}</em>. Flip them below and re-run the week.`;
        }

        // Switches
        document.getElementById('slSwitchList').innerHTML = SWITCHES.map(sw => {
            const on = Boolean(switches[sw.id]);
            const needed = sw.id === c.primarySwitch || sw.id === c.secondarySwitch;
            return `
                <button type="button" class="wp-switch-card ${on ? 'is-on' : ''}" data-sw="${sw.id}" aria-pressed="${on}">
                    <span class="wp-switch-copy">
                        <strong>${escapeHtml(sw.title)} ${needed ? '<span class="wp-pill is-accent" style="margin-left:4px;">Key for This Case</span>' : ''}</strong>
                        <span>${escapeHtml(sw.desc)}</span>
                    </span>
                    <span class="wp-toggle-pill" aria-hidden="true"></span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('#slSwitchList [data-sw]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.sw;
                switches[k] = !switches[k];
                pulseTick++;
                renderAll();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);

        document.getElementById('slRunBtn').addEventListener('click', () => {
            pulseTick++;
            const c = getCase();
            if (!switches[c.primarySwitch] && !switches[c.secondarySwitch]) {
                switches[c.primarySwitch] = true;
                switches[c.secondarySwitch] = true;
            } else {
                switches[c.primarySwitch] = !switches[c.primarySwitch];
                switches[c.secondarySwitch] = !switches[c.secondarySwitch];
            }
            renderAll();
        });

        document.getElementById('slXrayToggle').addEventListener('click', () => {
            xrayOn = !xrayOn;
            renderAll();
        });

        document.getElementById('slResetSwitches').addEventListener('click', () => {
            switches = { relay: false, ledger: false, frontdoor: false, receipt: false };
            renderAll();
        });

        renderHabitDrawer('habitDrawerMount', 'Four Zero-Drama Communication Habits', [
            {
                title: 'Monday 5-Bullet Context Relay',
                note: 'Send every Monday morning so leadership priorities never die in middle management.',
                body: `MONDAY CONTEXT PULSE — [Date]\n1. Top org priorities discussed upstairs this week:\n   - [Initiative A — Target date & owner]\n2. Upcoming work our team could own internally (speak up if interested):\n   - [Upcoming project / pitch window]\n3. Decisions locked last week (no surprises):\n   - [Decision + link]\n4. What we are explicitly pausing this week:\n   - [Paused item]\n5. Open questions / blockers leadership needs to hear:\n   - [Reply in thread by Wed 2pm]`
            },
            {
                title: 'Team Capability Ledger ("Past Lives")',
                note: 'Stops leadership from assuming staff lack innovative skills.',
                body: `TEAM CAPABILITY SNAPSHOT\nName & Current Title:\nCore Day-to-Day Craft:\nPast Lives (Systems, campaigns, or tools I built BEFORE this job):\n- [Example: Built full-stack web redesigns & custom analytics]\n- [Example: Led cross-channel strategy & vendor audits]\nStretch Problems I Want to Be Called Into:`
            },
            {
                title: 'Polite Front-Door Intake Redirect',
                note: 'Warm 2-line response that moves hallway/DM ambushes into the visible queue.',
                body: `Happy to help get this built cleanly! To make sure it doesn't get buried in DMs and gets a real delivery date, drop the quick details here: [Intake Link].\n\nOnce it's in, I'll confirm the exact turnaround slot by EOD.`
            },
            {
                title: '3-Line Decision Receipt',
                note: 'Post immediately after any meeting to kill Decision Amnesia forever.',
                body: `DECISION RECEIPT — [Project / Meeting Name] ([Date])\n• What we decided: [Plain-English call]\n• Single owner & next milestone: [Name] by [Date]\n• Revisit trigger (only changes if): [Specific condition]`
            }
        ]);

        renderAll();
    });
})();
