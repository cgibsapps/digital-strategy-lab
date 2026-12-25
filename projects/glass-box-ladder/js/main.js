(function () {
    'use strict';
    const { mountContextStrip, onContextChange, fmtMoney, escapeHtml, renderHabitDrawer } = window.WPOS;

    const PITCHES = [
        {
            id: 'redesign',
            title: 'Pitch a Flagship Campaign Redesign',
            desc: 'Propose modernizing the org’s highest-visibility web property instead of repeating last year’s template.',
            blackbox: 'Routed to “Ignored Bin” — “Stick to your core ticket queue.”',
            glassbox: 'Approved for 2-week Sandbox Pilot with clear success metrics & executive demo slot.'
        },
        {
            id: 'stack-owner',
            title: 'Offer to Own Unused Software Stack',
            desc: 'Volunteer to activate $100K of idle marketing/analytics tools already sitting on the budget.',
            blackbox: 'Pigeonholed — “That’s outside your developer title.”',
            glassbox: 'Formalized into Cross-Functional Milestone toward Senior / Director scope.'
        },
        {
            id: 'workflow-fix',
            title: 'Build a Self-Service Intake & QA Tool',
            desc: 'Use unconventional coding + ops skills to eliminate recurring cross-team delays.',
            blackbox: 'No response — idea dies in an unread email thread.',
            glassbox: 'Written 5-day response: Adopted org-wide and logged toward promotion rubric.'
        },
        {
            id: 'strategy-seat',
            title: 'Join Upstream Strategy Planning',
            desc: 'Contribute technical and UX foresight before leadership locks unrealistic campaign plans.',
            blackbox: 'Moving goalposts — “Let’s revisit next fiscal year.”',
            glassbox: 'Added to quarterly planning table with transparent written criteria for next title.'
        }
    ];

    const GLASS_RULES = [
        { id: 'cola', title: 'Annual COLA Floor + Scheduled Review Calendar', desc: 'Separates basic inflation protection from merit so loyalty stops shrinking paychecks.' },
        { id: 'rubric', title: 'Published Level Criteria (No Moving Goalposts)', desc: 'Observable milestones replace vague “executive presence” and favoritism.' },
        { id: 'sandbox', title: '15% Unconventional Sandbox + Mandatory Written Reply', desc: 'Bans the silent ignore: every staff pitch gets a clear “Pilot It” or “Not Now, Because X.”' },
        { id: 'honor', title: 'Honor Promotion & Upskilling Commitments', desc: 'When a builder hits agreed milestones, title/pay or funded skill growth actually follows.' }
    ];

    let salary = 78000;
    let years = 2.5;
    let inflation = 3.4;
    let mode = 'blackbox';
    let pitched = { redesign: true, 'stack-owner': true, 'workflow-fix': false, 'strategy-seat': false };
    let rules = { cola: false, rubric: false, sandbox: false, honor: false };

    function renderPayMath() {
        const realPower = salary / Math.pow(1 + inflation / 100, years);
        const annualLoss = salary - realPower;
        const marketReplace = Math.round(salary * (1 + (inflation / 100 + 0.045) * years));
        const replacePremium = marketReplace - salary;

        document.getElementById('gbSalaryVal').textContent = fmtMoney(salary);
        document.getElementById('gbYearsVal').textContent = `${years.toFixed(1)} Years`;
        document.getElementById('gbInflationVal').textContent = `${inflation.toFixed(1)}% / yr`;

        document.getElementById('gbPayKpis').innerHTML = `
            <div class="wp-kpi is-bad">
                <span class="wp-kpi-label">Real Purchasing Power</span>
                <span class="wp-kpi-val">${fmtMoney(realPower)}</span>
                <span class="wp-kpi-sub">Silent cut of ${fmtMoney(-annualLoss)}/yr</span>
            </div>
            <div class="wp-kpi is-warn">
                <span class="wp-kpi-label">Replacement Hire Market Rate</span>
                <span class="wp-kpi-val">${fmtMoney(marketReplace)}</span>
                <span class="wp-kpi-sub">+${fmtMoney(replacePremium)} more than keeping you</span>
            </div>
        `;

        // Simple crisp SVG 2-line chart
        const steps = 6;
        const ptsNominal = [];
        const ptsReal = [];
        const ptsMarket = [];
        const maxVal = marketReplace * 1.06;
        const minVal = realPower * 0.92;
        const mapY = (v) => 160 - ((v - minVal) / Math.max(1, maxVal - minVal)) * 125;

        for (let i = 0; i <= steps; i++) {
            const yr = (years / steps) * i;
            const x = 44 + (i / steps) * 440;
            ptsNominal.push(`${x.toFixed(1)},${mapY(salary).toFixed(1)}`);
            ptsReal.push(`${x.toFixed(1)},${mapY(salary / Math.pow(1 + inflation / 100, yr)).toFixed(1)}`);
            ptsMarket.push(`${x.toFixed(1)},${mapY(salary * (1 + (inflation / 100 + 0.045) * yr)).toFixed(1)}`);
        }

        document.getElementById('gbPayChart').innerHTML = `
            <svg viewBox="0 0 520 192" role="img" aria-label="Nominal salary vs real purchasing power and market replacement rate">
                <rect width="520" height="192" fill="#fcfaf6"/>
                <line x1="44" y1="164" x2="492" y2="164" stroke="#d4cbc0" stroke-width="1"/>
                <polyline fill="none" stroke="#1f5c43" stroke-width="2.5" stroke-dasharray="5 4" points="${ptsMarket.join(' ')}"/>
                <polyline fill="none" stroke="#57534e" stroke-width="2.5" points="${ptsNominal.join(' ')}"/>
                <polyline fill="none" stroke="#b91c1c" stroke-width="3" points="${ptsReal.join(' ')}"/>
                <text x="48" y="22" fill="#1f5c43" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">--- External Replacement Cost (${fmtMoney(marketReplace)})</text>
                <text x="48" y="37" fill="#57534e" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">─── Flat Paycheck (${fmtMoney(salary)})</text>
                <text x="48" y="52" fill="#b91c1c" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">─── Real Buying Power (${fmtMoney(realPower)})</text>
                <text x="44" y="182" fill="#57534e" font-family="IBM Plex Mono, monospace" font-size="10">Year 0</text>
                <text x="456" y="182" fill="#57534e" font-family="IBM Plex Mono, monospace" font-size="10">Yr ${years.toFixed(1)}</text>
            </svg>
        `;
    }

    function renderLadder() {
        const rulesOn = Object.values(rules).filter(Boolean).length;
        const isGlass = mode === 'glassbox' || rulesOn >= 3;

        document.querySelectorAll('#gbModeGroup [data-mode]').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.mode === mode ? 'true' : 'false');
        });

        document.getElementById('gbPitchGrid').innerHTML = PITCHES.map(p => {
            const active = Boolean(pitched[p.id]);
            const cls = !active ? '' : (isGlass ? 'is-backed' : 'is-ignored');
            return `
                <article class="gb-pitch-card ${cls}">
                    <div>
                        <strong>${escapeHtml(p.title)}</strong>
                        <p>${escapeHtml(p.desc)}</p>
                    </div>
                    <div>
                        ${active ? `<div class="gb-outcome-tag" style="color:${isGlass ? 'var(--wp-good)' : 'var(--wp-bad)'};margin-bottom:0.4rem;">${escapeHtml(isGlass ? p.glassbox : p.blackbox)}</div>` : ''}
                        <button type="button" class="wp-btn" style="width:100%;" data-pitch="${p.id}">${active ? 'Pitch Tested ✓' : 'Pitch This Idea →'}</button>
                    </div>
                </article>
            `;
        }).join('');

        document.querySelectorAll('[data-pitch]').forEach(btn => {
            btn.addEventListener('click', () => {
                pitched[btn.dataset.pitch] = !pitched[btn.dataset.pitch];
                renderLadder();
            });
        });

        document.getElementById('gbSwitches').innerHTML = GLASS_RULES.map(r => {
            const on = Boolean(rules[r.id]);
            return `
                <button type="button" class="wp-switch-card ${on ? 'is-on' : ''}" data-rule="${r.id}" aria-pressed="${on}">
                    <span class="wp-switch-copy">
                        <strong>${escapeHtml(r.title)}</strong>
                        <span>${escapeHtml(r.desc)}</span>
                    </span>
                    <span class="wp-toggle-pill" aria-hidden="true"></span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('[data-rule]').forEach(btn => {
            btn.addEventListener('click', () => {
                rules[btn.dataset.rule] = !rules[btn.dataset.rule];
                const cnt = Object.values(rules).filter(Boolean).length;
                mode = cnt >= 3 ? 'glassbox' : 'blackbox';
                renderLadder();
            });
        });

        const vBox = document.getElementById('gbVerdictCallout');
        if (isGlass) {
            vBox.className = 'wp-callout is-good';
            vBox.innerHTML = '<strong>Glass Box Active:</strong> Builders know exactly how milestones connect to pay and progression—and unconventional initiative gets a clear sandbox instead of dying in silence.';
        } else {
            vBox.className = 'wp-callout is-bad';
            vBox.innerHTML = '<strong>49% Active Job-Search Trigger (Gallup):</strong> Going 2.5+ years with flat pay while unconventional ideas are ignored guarantees your highest-leverage people will leave for an org that pays market rate.';
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(() => { renderPayMath(); renderLadder(); });

        document.getElementById('gbSalary').addEventListener('input', (e) => { salary = Number(e.target.value); renderPayMath(); });
        document.getElementById('gbYears').addEventListener('input', (e) => { years = Number(e.target.value); renderPayMath(); });
        document.getElementById('gbInflation').addEventListener('input', (e) => { inflation = Number(e.target.value); renderPayMath(); });

        document.querySelectorAll('#gbModeGroup [data-mode]').forEach(btn => {
            btn.addEventListener('click', () => {
                mode = btn.dataset.mode;
                const val = mode === 'glassbox';
                rules = { cola: val, rubric: val, sandbox: val, honor: val };
                renderLadder();
            });
        });

        renderHabitDrawer('habitDrawerMount', 'Transparent Career Milestone & Pitch Templates', [
            {
                title: '1:1 Career Milestone Charter',
                note: 'Replaces moving goalposts with observable, mutually signed criteria.',
                body: `CAREER MILESTONE CHARTER — [Employee Name]\nCurrent Role: [Title] → Target Next Step: [Title / Expanded Scope]\n\n3 Observable Milestones (No vague “vibe” criteria):\n1. [Concrete outcome / system owned]\n2. [Cross-team impact or leadership proof]\n3. [Skill/upskilling milestone supported by org]\n\nTarget Review Date: [Date — 6 months out]\nLeadership Commitment When Hit: [Exact title / comp band / authority upgrade]`
            },
            {
                title: 'Anti-Ignore Staff Pitch Response Rule',
                note: 'Every unconventional idea receives a real reply within 5 business days.',
                body: `STAFF IDEA RESPONSE (5-DAY SLA)\n• Idea Pitched: [Summary]\n• Decision: [Pilot in 15% Sandbox / Scheduled for Q_ / Not Now]\n• Plain-English Reasoning: [Why — real constraint, never silence]\n• Credit & Owner: [Pitcher leads the pilot & presents results]`
            }
        ]);

        renderPayMath();
        renderLadder();
    });
})();
