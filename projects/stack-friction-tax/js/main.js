(function () {
    'use strict';
    const { mountContextStrip, loadContext, onContextChange, fmtMoney, escapeHtml, renderHabitDrawer } = window.WPOS;

    const DEFAULT_ITEMS = [
        { id: 'crm-suite', name: 'Enterprise CRM & Analytics Suite', cost: 48000, util: 12, note: 'Bought without asking who knows how to run it; zero adoption plan.' },
        { id: 'mktg-auto', name: 'Marketing & Social Automation Pack', cost: 34000, util: 15, note: 'Sits largely idle while staff manually copy-paste updates.' },
        { id: 'cms-drupal', name: 'Enterprise CMS (Drupal) Platform', cost: 22000, util: 30, note: 'Admin keys locked in an external department; internal web dev capped.' },
        { id: 'design-ops', name: 'Workflow & Collaboration Licenses', cost: 12000, util: 55, note: 'Partially used, duplicated across two other tools.' },
        { id: 'contractor', name: 'Redundant Outside Contractor Retainer', cost: 36000, util: 20, note: 'Hired to do work the paid software & internal staff could already handle.' }
    ];

    const GOV_RULES = [
        { id: 'practitioner', title: 'Trust Practitioners to Buy OR Cancel Tools', desc: 'Listen when builders say “we need this”—and equally when they say “cancel this, we don’t.”' },
        { id: 'plan', title: 'No License Without an Owner & Adoption Plan', desc: 'Ban buying six-figure software until someone on staff is trained and assigned to own it.' },
        { id: 'audit', title: 'Kill Redundant Contractors Before Freezing Pay', desc: 'Audit internal stack capacity first before signing another outside retainer.' }
    ];

    let items = DEFAULT_ITEMS.map(x => ({ ...x }));
    let keysFork = 'stranded'; // 'stranded' | 'advocate' | 'pivot'
    let gov = { practitioner: false, plan: false, audit: false };

    function renderAll() {
        const ctx = loadContext();
        const totalSpend = items.reduce((s, it) => s + it.cost, 0);
        const wastedSpend = items.reduce((s, it) => s + Math.round(it.cost * (1 - it.util / 100)), 0);
        const teamRaisesCost = Math.round(ctx.teamSize * ctx.avgSalary * 0.04);
        const raiseMultiples = (wastedSpend / Math.max(1, teamRaisesCost)).toFixed(1);

        document.getElementById('sfLedgerRows').innerHTML = items.map(it => {
            const waste = Math.round(it.cost * (1 - it.util / 100));
            return `
                <div class="sf-row">
                    <div>
                        <strong>${escapeHtml(it.name)}</strong>
                        <span>${escapeHtml(it.note)}</span>
                    </div>
                    <div>
                        <div style="display:flex;justify-content:space-between;font-size:0.72rem;font-weight:700;">
                            <span>Active Use</span>
                            <span style="color:${it.util >= 70 ? 'var(--wp-good)' : 'var(--wp-bad)'};">${it.util}%</span>
                        </div>
                        <input type="range" class="wp-range" min="0" max="100" step="5" value="${it.util}" data-util="${it.id}" aria-label="${escapeHtml(it.name)} utilization">
                    </div>
                    <div class="sf-cost">
                        ${fmtMoney(it.cost)}/yr
                        <span style="color:${waste > 10000 ? 'var(--wp-bad)' : 'var(--wp-muted)'};font-size:0.7rem;">${fmtMoney(waste)} idle</span>
                    </div>
                </div>
            `;
        }).join('');

        document.querySelectorAll('[data-util]').forEach(inp => {
            inp.addEventListener('input', () => {
                const it = items.find(x => x.id === inp.dataset.util);
                if (it) { it.util = Number(inp.value); renderAll(); }
            });
        });

        // Locked Keys Fork
        const forks = [
            { id: 'stranded', title: 'Do Nothing (Stranded)', desc: 'Outside dept keeps keys; manager stays silent; dev stuck doing bare minimum.' },
            { id: 'advocate', title: 'Advocate for Tiered Keys', desc: 'Department leader goes to bat with central IT for staging & module permissions.' },
            { id: 'pivot', title: 'Pivot to Strategy & Stack Lead', desc: 'If central IT truly won’t budge, formally expand role into digital strategy & running the idle stack.' }
        ];
        document.getElementById('sfForkGrid').innerHTML = forks.map(f => {
            const cls = f.id === keysFork ? (f.id === 'stranded' ? 'is-bad-active' : 'is-active') : '';
            return `
                <button type="button" class="sf-fork-btn ${cls}" data-fork="${f.id}">
                    <strong style="display:block;margin-bottom:0.2rem;">${escapeHtml(f.title)}</strong>
                    <span style="color:var(--wp-muted);">${escapeHtml(f.desc)}</span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('[data-fork]').forEach(btn => {
            btn.addEventListener('click', () => {
                keysFork = btn.dataset.fork;
                const cms = items.find(x => x.id === 'cms-drupal');
                if (keysFork === 'advocate' && cms) cms.util = Math.max(cms.util, 85);
                if (keysFork === 'pivot') {
                    items.forEach(x => { if (x.id === 'crm-suite' || x.id === 'mktg-auto') x.util = Math.max(x.util, 80); });
                }
                renderAll();
            });
        });

        const fBox = document.getElementById('sfForkCallout');
        if (keysFork === 'stranded') {
            fBox.className = 'wp-callout is-bad';
            fBox.innerHTML = '<strong>Deployed Skill: 20%.</strong> Leaving an experienced web developer trapped behind another department’s locked Drupal keys without advocating OR pivoting their lane into strategy wastes both talent and payroll.';
        } else if (keysFork === 'advocate') {
            fBox.className = 'wp-callout is-good';
            fBox.innerHTML = '<strong>Deployed Skill: 92%.</strong> Leadership stepped up, negotiated tiered staging/admin permissions with central IT, and unlocked full modern CMS output in-house.';
        } else {
            fBox.className = 'wp-callout is-good';
            fBox.innerHTML = '<strong>Deployed Skill: 95% (Strategic Pivot).</strong> Even with rigid central IT rules, leadership formally expanded the builder’s purview into digital strategy and owning the underused software stack, turning a locked seat into high-leverage platform leadership.';
        }

        const pill = document.getElementById('sfVerdictPill');
        pill.className = 'wp-pill ' + (wastedSpend < 25000 ? 'is-good' : (wastedSpend < 60000 ? 'is-warn' : 'is-bad'));
        pill.textContent = wastedSpend < 25000 ? 'Lean & Owned' : (wastedSpend < 60000 ? 'Partial Drift' : 'Six-Figure Waste');

        document.getElementById('sfKpis').innerHTML = `
            <div class="wp-kpi ${wastedSpend < 25000 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Unused Stack + Vendor Burn</span>
                <span class="wp-kpi-val">${fmtMoney(wastedSpend)}</span>
                <span class="wp-kpi-sub">Out of ${fmtMoney(totalSpend)}/yr spend</span>
            </div>
            <div class="wp-kpi">
                <span class="wp-kpi-label">Cost of 4% Team Raises</span>
                <span class="wp-kpi-val">${fmtMoney(teamRaisesCost)}</span>
                <span class="wp-kpi-sub">Across ${ctx.teamSize} team members</span>
            </div>
        `;

        const rBox = document.getElementById('sfRaiseCompare');
        if (wastedSpend > teamRaisesCost) {
            rBox.className = 'wp-callout is-bad';
            rBox.innerHTML = `<strong>The “No Budget” Illusion:</strong> Idle software and redundant contractor burn (${fmtMoney(wastedSpend)}/yr) could fund 4% raises for the entire ${ctx.teamSize}-person team <strong>${raiseMultiples}× over</strong>.`;
        } else {
            rBox.className = 'wp-callout is-good';
            rBox.innerHTML = `<strong>Reclaimed Stewardship:</strong> By cutting shelfware and empowering internal practitioners, wasted spend dropped to ${fmtMoney(wastedSpend)}/yr, freeing real budget for people and tools the team actually asked for.`;
        }

        document.getElementById('sfGovSwitches').innerHTML = GOV_RULES.map(r => {
            const on = Boolean(gov[r.id]);
            return `
                <button type="button" class="wp-switch-card ${on ? 'is-on' : ''}" data-gov="${r.id}" aria-pressed="${on}">
                    <span class="wp-switch-copy">
                        <strong>${escapeHtml(r.title)}</strong>
                        <span>${escapeHtml(r.desc)}</span>
                    </span>
                    <span class="wp-toggle-pill" aria-hidden="true"></span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('[data-gov]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.gov;
                gov[k] = !gov[k];
                if (gov[k]) {
                    if (k === 'practitioner') items.forEach(x => { if (x.id === 'design-ops' || x.id === 'cms-drupal') x.util = Math.max(x.util, 85); });
                    if (k === 'plan') items.forEach(x => { if (x.id === 'crm-suite' || x.id === 'mktg-auto') x.util = Math.max(x.util, 85); });
                    if (k === 'audit') { const con = items.find(x => x.id === 'contractor'); if (con) con.util = 95; }
                }
                renderAll();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);
        document.getElementById('sfResetLedgerBtn').addEventListener('click', () => {
            items = DEFAULT_ITEMS.map(x => ({ ...x }));
            keysFork = 'stranded';
            gov = { practitioner: false, plan: false, audit: false };
            renderAll();
        });

        renderHabitDrawer('habitDrawerMount', 'Before-You-Buy Gate & Access Advocacy Brief', [
            {
                title: '5-Question Software Purchase Gate',
                note: 'Stops $100K shelfware before a contract is ever signed.',
                body: `BEFORE SIGNING ANY NEW TOOL OR RETAINER:\n1. Which frontline practitioner asked for this, and did they confirm we actually need it?\n2. Who is the single named internal owner responsible for operating it on Day 1?\n3. What existing tool or contractor retainer can we CANCEL to pay for this?\n4. Do our staff have the technical permissions required to actually use its core features?\n5. What measurable 90-day utilization check triggers cancellation if unused?`
            },
            {
                title: 'Locked-Keys Advocacy OR Scope-Pivot Memo',
                note: 'Unsticks senior technical staff boxed in by central IT permissions.',
                body: `SUBJECT: Unlocking Full Value From [Role / CMS]\nOption A (Recommended): Advocate with Central IT for tiered staging/module permissions so internal staff can execute modern builds without vendor spend.\nOption B (If Central IT Policy Is Immutable): Formally expand [Name]'s remit into Digital Strategy & ownership of our underused [CRM/Analytics] licenses so high-craft talent isn't capped at basic edits.`
            }
        ]);

        renderAll();
    });
})();
