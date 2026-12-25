(function () {
    'use strict';
    const { mountContextStrip, loadContext, onContextChange, fmtMoney, escapeHtml, renderHabitDrawer } = window.WPOS;

    const CASES = [
        {
            id: 'exec-clique',
            num: 'Case 01',
            title: 'Entrenched Leadership Clique',
            sub: 'Talking down to staff, shaming degrees, and petty power plays.',
            convenience: 'Avoids an uncomfortable executive confrontation with a long-tenured leader.',
            monthlyDrag: 14500,
            exitsAt12: 3
        },
        {
            id: 'blame-shame',
            num: 'Case 02',
            title: 'Blame-and-Shame Deflector',
            sub: 'Publicly blaming staff without facts & scolding valid concerns.',
            convenience: 'Lets a loud manager deflect accountability for missed targets.',
            monthlyDrag: 11200,
            exitsAt12: 2
        },
        {
            id: 'gatekeeper',
            num: 'Case 03',
            title: 'Opportunity Isolator',
            sub: 'Quietly shutting a strong worker out of events, credit, or growth.',
            convenience: 'Keeps a quiet workhorse trapped in a narrow lane without pushback.',
            monthlyDrag: 9800,
            exitsAt12: 2
        },
        {
            id: 'brilliant-jerk',
            num: 'Case 04',
            title: 'Protected High-Producer',
            sub: 'Hits solo quotas while gossiping, bullying, and silencing peers.',
            convenience: 'Protects one person’s short-term solo output (~$9,000/mo value).',
            monthlyDrag: 16200,
            exitsAt12: 3
        }
    ];

    let activeId = 'exec-clique';
    let months = 9;
    let gov = 'performative';

    function renderAll() {
        const c = CASES.find(x => x.id === activeId) || CASES[0];
        const ctx = loadContext();
        const scale = ctx.teamSize / 15;

        document.getElementById('ttCaseBar').innerHTML = CASES.map(item => `
            <button type="button" class="wp-case-btn" data-case="${item.id}" aria-pressed="${item.id === activeId}">
                <span class="wp-case-num">${item.num}</span>
                <span class="wp-case-title">${escapeHtml(item.title)}</span>
                <span class="wp-case-sub">${escapeHtml(item.sub)}</span>
            </button>
        `).join('');

        document.querySelectorAll('#ttCaseBar [data-case]').forEach(btn => {
            btn.addEventListener('click', () => { activeId = btn.dataset.case; renderAll(); });
        });

        document.getElementById('ttMonthsVal').textContent = `${months} Month${months === 1 ? '' : 's'}`;

        const effectiveMonths = gov === 'zero' ? 1 : months;
        const hiddenTax = Math.round(c.monthlyDrag * effectiveMonths * scale * (1 + effectiveMonths * 0.04));
        const exits = gov === 'zero' ? 0 : Math.min(c.exitsAt12, Math.floor((months / 12) * c.exitsAt12 + 0.35));
        const replaceCost = Math.round(exits * ctx.avgSalary * 0.65);
        const totalCost = hiddenTax + replaceCost;

        document.getElementById('ttScaleGrid').innerHTML = `
            <div class="tt-scale-box is-avoid">
                <span class="wp-pill">Perceived Convenience</span>
                <p style="margin:0.4rem 0 0;font-size:0.84rem;font-weight:600;">${escapeHtml(c.convenience)}</p>
            </div>
            <div class="tt-scale-box is-tax">
                <span class="wp-pill is-bad">Real Tolerance Tax (${effectiveMonths} mo)</span>
                <p style="margin:0.4rem 0 0;font-size:1.15rem;font-weight:800;color:var(--wp-bad);font-family:var(--wp-display);">${fmtMoney(totalCost)}</p>
                <span class="wp-muted" style="font-size:0.75rem;">Silenced ideas + defensive CYA work + ${exits} veteran exit${exits === 1 ? '' : 's'}</span>
            </div>
        `;

        document.getElementById('ttKpis').innerHTML = `
            <div class="wp-kpi ${exits === 0 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Avoidable Veteran Exits</span>
                <span class="wp-kpi-val">${exits}</span>
                <span class="wp-kpi-sub">${exits === 0 ? 'Team protected early' : 'Strongest builders leave first'}</span>
            </div>
            <div class="wp-kpi ${gov === 'zero' ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Psychological Safety</span>
                <span class="wp-kpi-val">${gov === 'zero' ? '90/100' : Math.max(14, 72 - months * 5) + '/100'}</span>
                <span class="wp-kpi-sub">${gov === 'zero' ? 'Standards enforced fairly' : 'Room goes quiet in meetings'}</span>
            </div>
        `;

        const tBox = document.getElementById('ttTaxCallout');
        tBox.className = 'wp-callout ' + (gov === 'zero' ? 'is-good' : 'is-bad');
        tBox.innerHTML = gov === 'zero'
            ? '<strong>Zero-Tolerance Enforced in Month 1:</strong> Swift, documented intervention protects the entire department and proves standards apply to everyone—regardless of title or tenure.'
            : `<strong>The Hidden Compound Cost:</strong> Tolerating mistreatment for ${months} months quietly drains ${fmtMoney(totalCost)} in defensive work, lost innovation, and turnover—dwarfing any short-term convenience.`;

        document.querySelectorAll('#ttGovSeg [data-gov]').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.gov === gov ? 'true' : 'false');
        });

        const steps = gov === 'zero' ? [
            { title: '1. Independent Intake Channel', body: 'Complaints bypass the offender’s reporting chain completely—no one has to report their boss to their boss’s best friend.' },
            { title: '2. Documented Fact-Finding (7-Day SLA)', body: 'HR and impartial leadership investigate patterns, interview witnesses confidentially, and record objective facts.' },
            { title: '3. Stern Formal Warning or Immediate Removal', body: 'Clear behavioral accountability with zero double standards for senior titles or “top producers.”' },
            { title: '4. Active Anti-Retaliation Shield', body: 'Check-ins at 30, 60, and 90 days verify the whistleblower faces zero exclusion, demotion, or quiet punishment.' }
        ] : [
            { title: '1. Compromised Reporting Path', body: 'Staff hesitate to speak up because complaints loop straight back to the same leadership clique.' },
            { title: '2. Minimization & Gaslighting', body: 'Report gets brushed off as “personality conflict” or “just how she communicates when stressed.”' },
            { title: '3. Subtle Retaliation Against the Reporter', body: 'Whistleblower gets frozen out of visible work, labeled “difficult,” or denied growth.' },
            { title: '4. Silent Exodus', body: 'Everyone watches what happened to the person who spoke up—and quietly updates their resumes.' }
        ];

        document.getElementById('ttSpeakUpFlow').innerHTML = steps.map(s => `
            <div class="tt-path-step ${gov === 'zero' ? 'is-good' : 'is-bad'}">
                <strong style="display:block;margin-bottom:0.15rem;">${escapeHtml(s.title)}</strong>
                <span>${escapeHtml(s.body)}</span>
            </div>
        `).join('');
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);
        document.getElementById('ttMonthsSlider').addEventListener('input', (e) => { months = Number(e.target.value); renderAll(); });
        document.querySelectorAll('#ttGovSeg [data-gov]').forEach(btn => {
            btn.addEventListener('click', () => { gov = btn.dataset.gov; renderAll(); });
        });

        renderHabitDrawer('habitDrawerMount', 'Zero-Tolerance & Whistleblower Protection Protocol', [
            {
                title: 'Non-Negotiable Conduct & Anti-Retaliation Charter',
                note: 'Applies equally to executives, managers, and peers.',
                body: `ZERO-TOLERANCE & SPEAK-UP PROTOCOL\n• Unacceptable Behaviors (Zero Exceptions by Title):\n  - Discrimination, public blaming/shaming without facts, isolating staff from growth, gossip, or retaliatory scheduling.\n• Safe Escalation:\n  - Always provide an independent reporting channel outside the direct chain of command.\n• Anti-Retaliation Guarantee:\n  - Any subtle freeze-out or penalty against someone reporting in good faith is itself a terminable offense.`
            }
        ]);

        renderAll();
    });
})();
