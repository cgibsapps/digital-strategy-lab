(function () {
    'use strict';
    const { mountContextStrip, loadContext, saveContext, onContextChange, fmtMoney, escapeHtml, renderHabitDrawer } = window.WPOS;

    const EXHIBITS = [
        {
            id: 'campaign-redesign',
            num: 'Exhibit 01',
            title: 'The Flagship Campaign Redesign',
            sub: 'Pitched proactively, praised externally, absorbed as furniture internally.',
            surface: '“Oh nice, the campaign site looks clean this year. Thanks!”',
            layers: [
                { threshold: 20, label: 'Proactive Pitch', text: 'Refused to recycle a tired legacy layout for the organization’s most important annual campaign—pitched and architected a full redesign unprompted.' },
                { threshold: 50, label: 'Constraint Navigation', text: 'Pulled off modern UX and visual hierarchy inside rigid CMS limits, tight bandwidth, and locked technical permissions.' },
                { threshold: 80, label: 'External Acclaim vs. Internal Silence', text: 'Drew genuine applause from outside partners and audiences—yet zero formal recognition, credit, or advancement inside the org.' }
            ],
            amnesia: {
                1: 'Launch Week: External partners rave about the redesign; internal leadership drops a quick “looks great!” in passing.',
                4: 'Month 4: The new design becomes the expected baseline. Nobody asks what it took or what you want to tackle next.',
                8: 'Month 8: Other teams borrow the visual patterns without attribution while leadership still says budget is tight.',
                12: 'Month 12: Institutional Amnesia complete—“Wait, didn’t our flagship campaign site always look like this?”'
            }
        },
        {
            id: 'quick-tech',
            num: 'Exhibit 02',
            title: 'The “Quick Tech Fix”',
            sub: 'Fast, wise execution written off as “just pushing buttons.”',
            surface: '“You knocked that out in two hours—must have been pretty simple tech work.”',
            layers: [
                { threshold: 20, label: 'The Competence Penalty', text: 'Speed came from years of hard-won pattern recognition—not because the problem was trivial.' },
                { threshold: 50, label: 'Judgment Under Restrictions', text: 'Weighed hardware, software, accessibility, and capacity limits in real time to avoid a brittle hack that would break next week.' },
                { threshold: 80, label: 'Thinking Outside the Box', text: 'Invented a clean workaround for something leadership assumed was “over the team’s head.”' }
            ],
            amnesia: {
                1: 'Launch Week: Problem quietly disappears without drama—so leadership barely notices a crisis was prevented.',
                4: 'Month 4: Fast turnaround sets an unrealistic expectation that complex builds are always “quick favors.”',
                8: 'Month 8: Role is casually minimized as “tech support” by managers who don’t understand the underlying architecture.',
                12: 'Month 12: Zero growth trajectory—efficiency was rewarded with invisibility.'
            }
        },
        {
            id: 'absent-builder',
            num: 'Exhibit 03',
            title: 'The Absent Builder',
            sub: 'Final product lands in someone else’s hands at the big event.',
            surface: '“Huge round of applause for [Director] for unveiling this incredible new platform!”',
            layers: [
                { threshold: 20, label: 'Last-Mile Credit Capture', text: 'Whoever holds the microphone or forwards the final link absorbs credit for weeks of strategic thinking.' },
                { threshold: 50, label: 'Missing From the Room', text: 'The actual builder wasn’t invited to the event or executive presentation to demo their own work.' },
                { threshold: 80, label: 'Broken Trust Signal', text: 'Seeing someone else accept applause for your thinking drains loyalty faster than a heavy sprint ever could.' }
            ],
            amnesia: {
                1: 'Launch Week: Executive room praises the presenter; the builder reads about the applause secondhand.',
                4: 'Month 4: Decision-makers associate strategic innovation with the middle layer—not the person who built it.',
                8: 'Month 8: Builder stops volunteering bold proactive pitches because the upside flows upward anyway.',
                12: 'Month 12: Leadership wonders why the team seems “less enthusiastic” this year.'
            }
        },
        {
            id: 'begging-tax',
            num: 'Exhibit 04',
            title: 'The Begging Tax',
            sub: 'Operating above superiors while raises only happen if you beg.',
            surface: '“We really appreciate everything you do—budgets are just tight right now.”',
            layers: [
                { threshold: 20, label: 'Hollow Currency', text: 'Verbal thank-yous paired with zero trust, zero expanded authority, and superiors who cannot explain what the role does.' },
                { threshold: 50, label: 'No Predictable Cadence', text: 'Unlike healthy peers with scheduled review cycles, every raise requires building an exhausting self-advocacy case.' },
                { threshold: 80, label: 'Nothing to Look Forward To', text: 'Even in cash-strapped orgs, offering zero professional development, zero trajectory, and zero authentic ownership kills hope.' }
            ],
            amnesia: {
                1: 'Month 1: You absorb extra scope hoping consistent excellence will naturally be noticed.',
                4: 'Month 4: Still only the quiet expectation that you will show up and deliver no matter what.',
                8: 'Month 8: Friends at peer orgs receive scheduled COLA/merit reviews while your org offers silence.',
                12: 'Month 12: Zero horizon left—the builder starts looking for an org that actually invests back.'
            }
        }
    ];

    const CURRENCIES = [
        { id: 'hollow-thanks', kind: 'hollow', cash: false, title: 'Vague “Thanks, Great Job!”', desc: 'From a leader who can’t describe what you actually solved.', hope: -2, trust: -3 },
        { id: 'pizza', kind: 'hollow', cash: false, title: 'Pizza / Birthday Card Only', desc: 'Nice gesture—insulting when paired with 0% trust or growth.', hope: 1, trust: -1 },
        { id: 'mic-access', kind: 'real', cash: false, title: 'Mic Access & Direct Attribution', desc: 'Builder presents their own work in the executive room ($0 cost).', hope: 22, trust: 24 },
        { id: 'before-after', kind: 'real', cash: false, title: 'Permanent Before/After Receipt', desc: 'Log baseline vs. rebuilt state in annual records so amnesia can’t erase it ($0 cost).', hope: 16, trust: 18 },
        { id: 'trust-scope', kind: 'real', cash: false, title: 'Real Trust & Decision Authority', desc: 'Stop micromanaging and let proven builders steer strategy & tooling ($0 cost).', hope: 24, trust: 26 },
        { id: 'dev-time', kind: 'real', cash: false, title: 'Protected Upskilling & Growth Path', desc: 'Carve out paid learning hours, conferences, or stretch portfolio lanes.', hope: 18, trust: 16 },
        { id: 'scheduled-comp', kind: 'real', cash: true, title: 'Scheduled Comp & COLA Cadence', desc: 'Predictable annual review calendar—ending the humiliating begging tax.', hope: 26, trust: 22 }
    ];

    let activeExhibitId = 'campaign-redesign';
    let xrayPct = 35;
    let monthNum = 12;
    let selected = { 'hollow-thanks': true, 'pizza': false, 'mic-access': false, 'before-after': false, 'trust-scope': false, 'dev-time': false, 'scheduled-comp': false };

    function getExhibit() { return EXHIBITS.find(e => e.id === activeExhibitId) || EXHIBITS[0]; }

    function renderAll() {
        const ex = getExhibit();
        const ctx = loadContext();
        const bMode = ctx.budgetMode;

        document.getElementById('iwCaseBar').innerHTML = EXHIBITS.map(item => `
            <button type="button" class="wp-case-btn" data-ex="${item.id}" aria-pressed="${item.id === activeExhibitId}">
                <span class="wp-case-num">${item.num}</span>
                <span class="wp-case-title">${escapeHtml(item.title)}</span>
                <span class="wp-case-sub">${escapeHtml(item.sub)}</span>
            </button>
        `).join('');

        document.querySelectorAll('#iwCaseBar [data-ex]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeExhibitId = btn.dataset.ex;
                renderAll();
            });
        });

        // X-Ray Iceberg
        document.getElementById('iwDepthBadge').textContent = `X-Ray: ${xrayPct}%`;
        document.getElementById('iwXrayVal').textContent = `${xrayPct}% Revealed`;
        document.getElementById('iwSurfaceQuote').textContent = ex.surface;

        const visibleLayers = ex.layers.filter(l => xrayPct >= l.threshold);
        document.getElementById('iwDepthBody').innerHTML = visibleLayers.length
            ? `<span class="wp-pill is-accent">Hidden Craft &amp; Judgment Exposed (${visibleLayers.length}/3)</span><div class="iw-depth-grid">${visibleLayers.map(l => `<div class="iw-layer-item"><strong>${escapeHtml(l.label)}:</strong> ${escapeHtml(l.text)}</div>`).join('')}</div>`
            : `<p class="wp-muted" style="margin:0;">Drag the Craft X-Ray slider above 20% to look beneath the surface perception.</p>`;

        // Amnesia Clock
        document.getElementById('iwMonthVal').textContent = `Month ${monthNum}`;
        const keyMonth = monthNum >= 10 ? 12 : (monthNum >= 7 ? 8 : (monthNum >= 3 ? 4 : 1));
        const hasReceipt = Boolean(selected['before-after']);
        const amBox = document.getElementById('iwAmnesiaCallout');
        if (hasReceipt) {
            amBox.className = 'wp-callout is-good';
            amBox.innerHTML = `<strong>Amnesia Blocked (Month ${monthNum}):</strong> Because a permanent <em>Before/After Impact Receipt</em> is archived in leadership records, nobody can pretend this win “was always like that.”`;
        } else {
            amBox.className = 'wp-callout ' + (monthNum >= 8 ? 'is-bad' : 'is-warn');
            amBox.innerHTML = `<strong>Org Memory Decay:</strong> ${escapeHtml(ex.amnesia[keyMonth])}`;
        }

        // Budget mode toggle sync
        document.querySelectorAll('#iwBudgetToggle [data-bmode]').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.bmode === bMode ? 'true' : 'false');
        });

        // Currency calculations
        let hope = 26 - Math.round((monthNum - 1) * 1.6);
        let trust = 30;
        let realCount = 0;
        let hollowOnly = true;

        CURRENCIES.forEach(c => {
            if (!selected[c.id]) return;
            if (c.cash && bMode === 'lean') return;
            hope += c.hope;
            trust += c.trust;
            if (c.kind === 'real') { realCount++; hollowOnly = false; }
        });

        hope = Math.max(8, Math.min(98, hope));
        trust = Math.max(10, Math.min(98, trust));
        const burnoutMult = hope < 45 ? '2.5×' : (hope < 70 ? '1.6×' : '1.0×');
        const replaceCost = Math.round(ctx.avgSalary * 0.72);

        document.getElementById('iwKpis').innerHTML = `
            <div class="wp-kpi ${hope >= 70 ? 'is-good' : (hope >= 45 ? 'is-warn' : 'is-bad')}">
                <span class="wp-kpi-label">Builder Hope Horizon</span>
                <span class="wp-kpi-val">${hope}/100</span>
                <span class="wp-kpi-sub">${hope >= 70 ? 'Something to look forward to' : 'Obligation-only grind'}</span>
            </div>
            <div class="wp-kpi ${hope >= 70 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Burnout Risk (Workhuman)</span>
                <span class="wp-kpi-val">${burnoutMult}</span>
                <span class="wp-kpi-sub">Unvalued staff burn out 2.5× faster</span>
            </div>
            <div class="wp-kpi ${hope >= 70 ? 'is-good' : 'is-warn'}">
                <span class="wp-kpi-label">Cost If Builder Walks</span>
                <span class="wp-kpi-val">${fmtMoney(replaceCost)}</span>
                <span class="wp-kpi-sub">Recruiting + lost craft memory</span>
            </div>
        `;

        document.getElementById('iwCurrencyGrid').innerHTML = CURRENCIES.map(c => {
            const disabled = c.cash && bMode === 'lean';
            const on = Boolean(selected[c.id]) && !disabled;
            const cls = on ? (c.kind === 'hollow' ? 'is-active-hollow' : 'is-active-real') : '';
            return `
                <button type="button" class="iw-cur-btn ${cls}" data-cur="${c.id}" ${disabled ? 'disabled style="opacity:0.48;cursor:not-allowed;"' : ''}>
                    <strong>${escapeHtml(c.title)} ${c.cash ? '<span class="wp-pill">Cash</span>' : '<span class="wp-pill is-good">$0 Cash</span>'}</strong>
                    <span>${disabled ? 'Locked in Lean ($0 Payroll) Mode—use real non-cash currencies above.' : escapeHtml(c.desc)}</span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('[data-cur]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.cur;
                selected[k] = !selected[k];
                renderAll();
            });
        });

        const vBox = document.getElementById('iwCurrencyVerdict');
        if (realCount >= 3) {
            vBox.className = 'wp-callout is-good';
            vBox.innerHTML = `<strong>Authentic Appreciation Active (${bMode === 'lean' ? '$0 Extra Payroll Spent' : 'Funded Org'}).</strong> Even when cash is genuinely tight, giving builders mic access, permanent credit, decision trust, and real growth paths completely changes retention.`;
        } else if (hollowOnly) {
            vBox.className = 'wp-callout is-bad';
            vBox.innerHTML = '<strong>Hollow Currency Trap:</strong> Saying “thanks!” while withholding mic access, trust, and growth makes strong contributors feel patronized—not valued. Turn on at least 3 structural currencies above.';
        } else {
            vBox.className = 'wp-callout is-warn';
            vBox.innerHTML = '<strong>Good start, incomplete loop:</strong> Add <em>Mic Access</em>, <em>Before/After Receipts</em>, or <em>Real Trust</em> so recognition actually translates into future trajectory.';
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);

        document.getElementById('iwXraySlider').addEventListener('input', (e) => {
            xrayPct = Number(e.target.value);
            renderAll();
        });
        document.getElementById('iwMonthSlider').addEventListener('input', (e) => {
            monthNum = Number(e.target.value);
            renderAll();
        });
        document.querySelectorAll('#iwBudgetToggle [data-bmode]').forEach(btn => {
            btn.addEventListener('click', () => {
                saveContext({ budgetMode: btn.dataset.bmode });
                renderAll();
            });
        });

        renderHabitDrawer('habitDrawerMount', 'Anti-Amnesia & Real Appreciation Playbook', [
            {
                title: 'Permanent Before/After Impact Receipt',
                note: 'Archive right after launch so nobody says “wasn’t it always like this?” a year later.',
                body: `IMPACT RECEIPT — [Project / Redesign Name] ([Month/Year])\n• Builder / Lead Architect: [Name]\n• Baseline ("Before") State: [Screenshot link + old metrics/friction]\n• Rebuilt ("After") State: [Live link + measurable improvements]\n• Constraints Navigated: [CMS limits, permissions, timeline, $0 budget]\n• External & Audience Response: [Quotes, engagement lift, partner praise]`
            },
            {
                title: 'Zero-Budget Recognition Menu (When Payroll Truly Is Frozen)',
                note: 'Honest non-cash currencies that actually prove respect.',
                body: `WHAT TO OFFER WHEN PAYROLL IS GENUINELY FROZEN:\n1. Put the builder on the mic in front of executives (never absorb credit).\n2. Expand real decision authority over strategy or underused tools.\n3. Protect 4 hours/week for paid upskilling or portfolio-grade R&D.\n4. Give written, scheduled comp review dates—never make staff beg.`
            }
        ]);

        renderAll();
    });
})();
