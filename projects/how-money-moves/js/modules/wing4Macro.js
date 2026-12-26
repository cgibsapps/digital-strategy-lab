import { fmtMoney, fmtExactMoney, fmtPct, computeProgressiveTax, buildLineChartSvg, clamp, escapeHtml } from '../utils/financeMath.js';

// -----------------------------------------------------------------------------
// MODULE 10: THE TAX ENGINE & SOCIAL CONTRACT
// -----------------------------------------------------------------------------
export function mountTaxEngine(root, appState, onRegisterScenario) {
    const US_BRACKETS = [
        { label: '10% Bracket', cap: 11600, rate: 0.10 },
        { label: '12% Bracket', cap: 47150, rate: 0.12 },
        { label: '22% Bracket', cap: 100525, rate: 0.22 },
        { label: '24% Bracket', cap: 191950, rate: 0.24 },
        { label: '32% Bracket', cap: 243725, rate: 0.32 },
        { label: '35% Bracket', cap: 609350, rate: 0.35 },
        { label: '37% Top Bracket', cap: Infinity, rate: 0.37 }
    ];

    const COUNTRIES = {
        us: { name: 'United States', topIncome: 37, capGains: 20, corpTax: 21, vat: 7, taxToGdp: 27, oopHealth: 8500, oopCollege: 6500, oopChildcare: 9000, middleEffTax: 24, safetyNote: 'Lower broad taxes & VAT; families pay far more out-of-pocket for healthcare, college & childcare.' },
        denmark: { name: 'Denmark (Nordic Model)', topIncome: 55, capGains: 42, corpTax: 22, vat: 25, taxToGdp: 46, oopHealth: 600, oopCollege: 0, oopChildcare: 1800, middleEffTax: 41, safetyNote: 'High middle-class taxes + 25% VAT (not just billionaires!) fund universal healthcare, tuition-free college & subsidized childcare.' },
        germany: { name: 'Germany (Social Market)', topIncome: 45, capGains: 26, corpTax: 30, vat: 19, taxToGdp: 39, oopHealth: 1200, oopCollege: 400, oopChildcare: 2200, middleEffTax: 36, safetyNote: 'Strong social insurance payroll contributions + 19% VAT balance universal care with export manufacturing.' },
        singapore: { name: 'Singapore (Low-Tax Hub)', topIncome: 24, capGains: 0, corpTax: 17, vat: 9, taxToGdp: 13, oopHealth: 3200, oopCollege: 4200, oopChildcare: 4800, middleEffTax: 11, safetyNote: '0% capital gains & low corporate tax attract global capital; mandatory personal CPF savings replace big welfare budgets.' }
    };

    const local = {
        tab: 'xray', // 'xray' | 'nations'
        wageIncome: appState.profile.income,
        // Policy Reform Toggles for Billionaire X-Ray
        reformCapGainsAsWages: false,
        reformWealthTax2Pct: false,
        reformRepealStepUp: false,
        reformPayrollCap: false,
        // Country Builder
        countryKey: 'us',
        customTop: 37,
        customVat: 7,
        customCorp: 21
    };

    onRegisterScenario((key) => {
        if (key === 'billionaire-xray') {
            local.tab = 'xray';
            local.wageIncome = 350000;
            local.reformCapGainsAsWages = false;
            local.reformWealthTax2Pct = false;
            local.reformRepealStepUp = false;
        } else if (key === 'denmark-model') {
            local.tab = 'nations';
            local.countryKey = 'denmark';
            local.customTop = COUNTRIES.denmark.topIncome;
            local.customVat = COUNTRIES.denmark.vat;
            local.customCorp = COUNTRIES.denmark.corpTax;
        }
        render();
    });

    function calcWageTax(inc) {
        const taxable = Math.max(0, inc - 14600); // standard deduction
        const fed = computeProgressiveTax(taxable, US_BRACKETS);
        const ssCap = local.reformPayrollCap ? inc : Math.min(inc, 168600);
        const fica = ssCap * 0.062 + inc * 0.0145 + Math.max(0, inc - 200000) * 0.009;
        const state = inc * 0.05;
        const total = fed.totalTax + fica + state;
        return { fed, fica, state, total, effRate: total / Math.max(1, inc) };
    }

    function render() {
        const userTax = calcWageTax(local.wageIncome);
        const surgeonTax = calcWageTax(350000);

        // $10B Founder Profile: Net worth grows +$400M/yr unrealized; sells $2M stock, takes $150k salary, borrows $20M via securities-backed loan
        const bNetWorth = 10e9;
        const bUnrealizedGain = 400e6;
        const bRealizedStock = 2e6;
        const bLoanLifestyle = 20e6;
        const bSalary = 150000;
        const trueEconIncome = bUnrealizedGain + bSalary; // $400.15M economic enrichment

        const capRate = local.reformCapGainsAsWages ? 0.37 : 0.238; // 20% + 3.8% NIIT
        let bTax = calcWageTax(bSalary).total + bRealizedStock * capRate;
        if (local.reformWealthTax2Pct) bTax += bNetWorth * 0.02; // $200M/yr
        if (local.reformRepealStepUp) bTax += bUnrealizedGain * 0.20; // annualized accrued capital gains equivalent at death
        const bEffEconomicRate = bTax / trueEconIncome;

        // Country comparison
        const c = COUNTRIES[local.countryKey];
        const hhIncome = 95000;
        const estTaxPaid = hhIncome * ((local.customTop * 0.42 + local.customVat * 0.65) / 100);
        const serviceFactor = clamp((local.customVat / 25) * 0.55 + (local.customTop / 55) * 0.45, 0.2, 1.1);
        const estOop = Math.round((24000 * (1 - Math.min(0.92, serviceFactor * 0.88))));
        const netWelfare = hhIncome - estTaxPaid - estOop;
        const estTaxGdp = clamp(10 + local.customVat * 0.95 + local.customTop * 0.28 + local.customCorp * 0.18, 12, 52);

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>The Tax Engine &amp; Global Social Contract Simulator</h3>
                    <div class="ftm-preset-row">
                        <button type="button" class="ftm-preset-btn ${local.tab === 'xray' ? 'is-active' : ''}" data-tab="xray">1. Wage Earner vs. Billionaire X-Ray</button>
                        <button type="button" class="ftm-preset-btn ${local.tab === 'nations' ? 'is-active' : ''}" data-tab="nations">2. Nations &amp; Social Services Builder</button>
                    </div>
                </div>

                ${local.tab === 'xray' ? `
                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Your Test Wage Income</span><span class="ftm-slider-val">${fmtExactMoney(local.wageIncome)}/yr</span></div>
                            <input type="range" min="30000" max="600000" step="5000" value="${local.wageIncome}" data-bind="wageIncome">
                            <span class="ftm-slider-hint">Watch how marginal brackets fill stacked buckets — a raise NEVER shrinks take-home pay.</span>
                        </div>

                        <div style="border-top:1px solid var(--ftm-border);padding-top:0.7rem;">
                            <div class="ftm-slider-top" style="margin-bottom:0.45rem;"><span>Test Real Tax Policy Reforms</span></div>
                            <div style="display:flex;flex-direction:column;gap:0.5rem;">
                                <label class="ftm-check-row"><input type="checkbox" data-ref="reformCapGainsAsWages" ${local.reformCapGainsAsWages ? 'checked' : ''}><span>Tax Capital Gains like Wages (37%)</span></label>
                                <label class="ftm-check-row"><input type="checkbox" data-ref="reformRepealStepUp" ${local.reformRepealStepUp ? 'checked' : ''}><span>End Stepped-Up Basis at Death</span></label>
                                <label class="ftm-check-row"><input type="checkbox" data-ref="reformWealthTax2Pct" ${local.reformWealthTax2Pct ? 'checked' : ''}><span>Add 2% Annual Billionaire Wealth Tax</span></label>
                                <label class="ftm-check-row"><input type="checkbox" data-ref="reformPayrollCap" ${local.reformPayrollCap ? 'checked' : ''}><span>Lift Social Security Wage Cap ($168.6k)</span></label>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">Your Wage (${fmtMoney(local.wageIncome)})</div>
                                <div class="ftm-kpi-val">${fmtPct(userTax.effRate)}</div>
                                <div class="ftm-kpi-sub">Effective rate (Top marginal: ${fmtPct(userTax.fed.marginalRate, 0)})</div>
                            </div>
                            <div class="ftm-kpi is-warn">
                                <div class="ftm-kpi-label">W-2 Surgeon ($350k)</div>
                                <div class="ftm-kpi-val">${fmtPct(surgeonTax.effRate)}</div>
                                <div class="ftm-kpi-sub">Pays ${fmtMoney(surgeonTax.total)}/yr (Fed + FICA + State)</div>
                            </div>
                            <div class="ftm-kpi ${bEffEconomicRate < surgeonTax.effRate ? 'is-danger' : 'is-good'}">
                                <div class="ftm-kpi-label">$10B Founder (Buy-Borrow-Die)</div>
                                <div class="ftm-kpi-val">${fmtPct(bEffEconomicRate)}</div>
                                <div class="ftm-kpi-sub">On +$400M gain &amp; $20M loan (${fmtMoney(bTax)} paid)</div>
                            </div>
                        </div>

                        <div class="ftm-table-wrap">
                            <table class="ftm-table">
                                <thead>
                                    <tr>
                                        <th>Your Stacked Federal Brackets</th>
                                        <th class="is-num">Rate</th>
                                        <th class="is-num">Dollars Inside Bucket</th>
                                        <th class="is-num">Tax From Bucket</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${userTax.fed.breakdown.map(row => `
                                        <tr>
                                            <td>${row.label}</td>
                                            <td class="is-num">${fmtPct(row.rate, 0)}</td>
                                            <td class="is-num">${fmtExactMoney(row.taxableInBracket)}</td>
                                            <td class="is-num">${fmtExactMoney(row.tax)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>

                        <div class="ftm-verdict-box ${bEffEconomicRate < surgeonTax.effRate ? 'is-warn' : 'is-good'}">
                            <strong>Why the Gap Exists:</strong> The Surgeon earns W-2 wages taxed every two weeks (${fmtPct(surgeonTax.effRate)} total). The $10B Founder earns 99.9% of wealth through unrealized stock appreciation and borrows $20M tax-free against shares (<strong>Buy-Borrow-Die</strong>). Notice that simply raising the Capital Gains rate barely moves the needle unless you also close <strong>Stepped-Up Basis</strong> or tax unrealized wealth!
                        </div>
                    </div>
                </div>
                ` : `
                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div>
                            <div class="ftm-slider-top" style="margin-bottom:0.4rem;"><span>Load Real-World Nation Model</span></div>
                            <div class="ftm-seg-group">
                                ${Object.entries(COUNTRIES).map(([k, cn]) => `<button type="button" class="ftm-seg-btn ${local.countryKey === k ? 'is-active' : ''}" data-country="${k}">${cn.name.split(' ')[0]}</button>`).join('')}
                            </div>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Top Personal Income Tax</span><span class="ftm-slider-val">${local.customTop}%</span></div>
                            <input type="range" min="15" max="60" step="1" value="${local.customTop}" data-bind="customTop">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>National VAT / Sales Tax</span><span class="ftm-slider-val">${local.customVat}%</span></div>
                            <input type="range" min="0" max="27" step="1" value="${local.customVat}" data-bind="customVat">
                            <span class="ftm-slider-hint">European social services rely heavily on 19%–25% VAT paid by all shoppers.</span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Corporate Tax Rate</span><span class="ftm-slider-val">${local.customCorp}%</span></div>
                            <input type="range" min="10" max="38" step="1" value="${local.customCorp}" data-bind="customCorp">
                            <span class="ftm-slider-hint">Above ~30%, multinational profit shifting rises noticeably.</span>
                        </div>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi is-accent">
                                <div class="ftm-kpi-label">Est. Tax-to-GDP Ratio</div>
                                <div class="ftm-kpi-val">${estTaxGdp.toFixed(0)}%</div>
                                <div class="ftm-kpi-sub">US ~27% &middot; OECD avg ~34% &middot; Denmark ~46%</div>
                            </div>
                            <div class="ftm-kpi is-warn">
                                <div class="ftm-kpi-label">Family Taxes ($95k HH)</div>
                                <div class="ftm-kpi-val">-${fmtExactMoney(estTaxPaid)}</div>
                                <div class="ftm-kpi-sub">Income + VAT + payroll combined</div>
                            </div>
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">Private Health/Edu/Care</div>
                                <div class="ftm-kpi-val">-${fmtExactMoney(estOop)}</div>
                                <div class="ftm-kpi-sub">Out-of-pocket private bills</div>
                            </div>
                            <div class="ftm-kpi is-good">
                                <div class="ftm-kpi-label">Net Leftover Spending</div>
                                <div class="ftm-kpi-val">${fmtExactMoney(netWelfare)}</div>
                                <div class="ftm-kpi-sub">After taxes AND core life costs</div>
                            </div>
                        </div>

                        <div class="ftm-table-wrap">
                            <table class="ftm-table">
                                <thead>
                                    <tr>
                                        <th>Country Benchmark</th>
                                        <th class="is-num">Tax/GDP</th>
                                        <th class="is-num">VAT</th>
                                        <th class="is-num">Corp Tax</th>
                                        <th class="is-num">Family OOP Bills</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${Object.entries(COUNTRIES).map(([k, cn]) => `
                                        <tr class="${local.countryKey === k ? 'is-flash' : ''}">
                                            <td><strong>${cn.name}</strong></td>
                                            <td class="is-num">${cn.taxToGdp}%</td>
                                            <td class="is-num">${cn.vat}%</td>
                                            <td class="is-num">${cn.corpTax}%</td>
                                            <td class="is-num">${fmtExactMoney(cn.oopHealth + cn.oopCollege + cn.oopChildcare)}/yr</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>

                        <div class="ftm-verdict-box">
                            <strong>${c.name} Trade-Off:</strong> ${c.safetyNote} Notice why looking ONLY at paycheck tax rates—or ONLY at "free" public services—misses half the household math.
                        </div>
                    </div>
                </div>
                `}
            </div>
        `;

        root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { local.tab = b.dataset.tab; render(); }));
        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelectorAll('input[data-ref]').forEach(i => i.addEventListener('change', () => { local[i.dataset.ref] = i.checked; render(); }));
        root.querySelectorAll('[data-country]').forEach(b => b.addEventListener('click', () => {
            const k = b.dataset.country;
            local.countryKey = k;
            local.customTop = COUNTRIES[k].topIncome;
            local.customVat = COUNTRIES[k].vat;
            local.customCorp = COUNTRIES[k].corpTax;
            render();
        }));
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 11: THE CENTRAL BANK COCKPIT (8-Quarter Fed Chair Simulator)
// -----------------------------------------------------------------------------
export function mountCentralBank(root, appState, onRegisterScenario) {
    const MISSIONS = {
        inf2022: { name: '2022 Inflation Surge', inf: 7.8, unemp: 3.6, gdp: 2.6, rate: 0.75, qe: 0, note: 'Supply shocks + stimulus pushed inflation to 7.8%. Cool prices down toward 2% without triggering a 7%+ unemployment crash!' },
        crash2008: { name: '2008 Credit Freeze', inf: 1.2, unemp: 7.8, gdp: -3.2, rate: 4.0, qe: 0, note: 'Banks stopped lending and unemployment is surging! Slash rates and consider Quantitative Easing without igniting runaway inflation.' },
        stag1970: { name: '1970s Stagflation Trap', inf: 9.2, unemp: 7.1, gdp: 0.2, rate: 6.5, qe: 0, note: 'The Fed Chair nightmare: high inflation AND high unemployment at once! Cutting early revives inflation; hiking hurts jobs.' }
    };

    const local = {
        missionKey: 'inf2022',
        q: 0,
        rate: 0.75,
        qe: 0, // -1 QT, 0 Neutral, +1 QE
        inf: 7.8,
        unemp: 3.6,
        gdp: 2.6,
        lagRate: 0.75,
        history: [{ x: 0, inf: 7.8, unemp: 3.6, rate: 0.75 }],
        bulletin: MISSIONS.inf2022.note
    };

    function loadMission(key) {
        const m = MISSIONS[key] || MISSIONS.inf2022;
        local.missionKey = key;
        local.q = 0;
        local.rate = m.rate;
        local.qe = m.qe;
        local.inf = m.inf;
        local.unemp = m.unemp;
        local.gdp = m.gdp;
        local.lagRate = m.rate;
        local.history = [{ x: 0, inf: m.inf, unemp: m.unemp, rate: m.rate }];
        local.bulletin = m.note;
    }

    function stepQuarter() {
        if (local.q >= 8) return;
        // Policy works with a lag (blending previous quarter rate + current rate)
        const effectiveRate = local.lagRate * 0.55 + local.rate * 0.45;
        const realRate = effectiveRate - local.inf; // Positive real rate cools economy
        const qeImpulse = local.qe * 0.65;

        // GDP responds to real rate + QE
        const nextGdp = clamp(local.gdp - realRate * 0.32 + qeImpulse + (local.gdp < 0 ? 0.45 : -0.15), -5.0, 5.5);
        // Unemployment moves inversely to GDP (Okun's Law stylized)
        const nextUnemp = clamp(local.unemp - (nextGdp - 1.8) * 0.24, 3.0, 11.5);
        // Inflation responds to unemployment slack (Phillips Curve) + real rates + QE expectations
        const slackEffect = (4.3 - nextUnemp) * 0.35;
        const rateCool = -realRate * 0.28;
        const nextInf = clamp(local.inf + slackEffect + rateCool + qeImpulse * 0.45, -0.5, 13.5);

        local.lagRate = local.rate;
        local.gdp = Number(nextGdp.toFixed(1));
        local.unemp = Number(nextUnemp.toFixed(1));
        local.inf = Number(nextInf.toFixed(1));
        local.q++;
        local.history.push({ x: local.q, inf: local.inf, unemp: local.unemp, rate: local.rate });

        if (local.inf > 5.0 && realRate < 0) {
            local.bulletin = `Q${local.q}: Real Interest Rate is still NEGATIVE (${realRate.toFixed(1)}%) — borrowing stays cheap relative to inflation, keeping price pressures stubborn!`;
        } else if (local.unemp > 6.5) {
            local.bulletin = `Q${local.q}: Tight money cooled inflation to ${local.inf.toFixed(1)}%, but unemployment jumped to ${local.unemp.toFixed(1)}%. Congress and markets are demanding rate cuts!`;
        } else if (local.inf <= 2.8 && local.unemp <= 4.8) {
            local.bulletin = `Q${local.q}: Soft-landing territory! Inflation (${local.inf.toFixed(1)}%) and Unemployment (${local.unemp.toFixed(1)}%) are nearing the Fed's Dual Mandate sweet spot.`;
        } else {
            local.bulletin = `Q${local.q}: Policy rate at ${local.rate.toFixed(2)}% (Real rate ${realRate >= 0 ? '+' : ''}${realRate.toFixed(1)}%). Remember policy changes take 2–3 quarters to fully hit mortgages and hiring.`;
        }
    }

    onRegisterScenario((key) => {
        if (key === 'inflation-2022') loadMission('inf2022');
        else if (key === 'stagflation-70s') loadMission('stag1970');
        render();
    });

    function render() {
        const mortgage30 = clamp(2.8 + local.rate * 0.62 + local.inf * 0.24 - local.qe * 0.5, 2.8, 11.5);
        const yield10 = clamp(1.8 + local.inf * 0.42 + local.rate * 0.35 - local.qe * 0.4, 1.0, 10.5);
        const curveSpread = yield10 - local.rate;
        const inverted = curveSpread < 0;
        const finished = local.q >= 8;
        const softLanding = local.inf >= 1.4 && local.inf <= 3.0 && local.unemp <= 5.0;

        const chartSvg = buildLineChartSvg({
            seriesList: [
                { label: 'Inflation (%)', color: '#b91c1c', width: 2.8, values: local.history.map(h => ({ x: h.x, y: h.inf })) },
                { label: 'Unemployment (%)', color: '#1d4ed8', width: 2.5, values: local.history.map(h => ({ x: h.x, y: h.unemp })) },
                { label: 'Fed Policy Rate (%)', color: '#5b21b6', dashed: true, values: local.history.map(h => ({ x: h.x, y: h.rate })) }
            ],
            yFormatter: (v) => `${v.toFixed(1)}%`,
            xFormatter: (v) => `Q${v}`
        });

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>Federal Reserve Cockpit — Quarter ${local.q} of 8</h3>
                    <div class="ftm-preset-row">
                        ${Object.entries(MISSIONS).map(([k, m]) => `<button type="button" class="ftm-preset-btn ${local.missionKey === k ? 'is-active' : ''}" data-mission="${k}">${m.name}</button>`).join('')}
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Federal Funds Policy Rate</span><span class="ftm-slider-val">${local.rate.toFixed(2)}%</span></div>
                            <input type="range" min="0" max="12" step="0.25" value="${local.rate}" data-bind="rate" ${finished ? 'disabled' : ''}>
                            <span class="ftm-slider-hint">Real Rate right now: <strong>${(local.rate - local.inf >= 0 ? '+' : '')}${(local.rate - local.inf).toFixed(1)}%</strong> (Policy minus Inflation)</span>
                        </div>

                        <div>
                            <div class="ftm-slider-top" style="margin-bottom:0.35rem;"><span>Balance Sheet (QE / QT)</span></div>
                            <div class="ftm-seg-group">
                                <button type="button" class="ftm-seg-btn ${local.qe === -1 ? 'is-active' : ''}" data-qe="-1" ${finished ? 'disabled' : ''}>QT (Drain)</button>
                                <button type="button" class="ftm-seg-btn ${local.qe === 0 ? 'is-active' : ''}" data-qe="0" ${finished ? 'disabled' : ''}>Neutral</button>
                                <button type="button" class="ftm-seg-btn ${local.qe === 1 ? 'is-active' : ''}" data-qe="1" ${finished ? 'disabled' : ''}>QE (Inject)</button>
                            </div>
                        </div>

                        <button type="button" class="ftm-btn is-primary" id="m11StepBtn" ${finished ? 'disabled' : ''}>Advance 1 Quarter &rarr;</button>
                        <button type="button" class="ftm-btn is-ghost is-sm" id="m11ResetBtn">Restart Mission</button>

                        <div class="ftm-mini-card" style="margin-top:0.35rem;">
                            <h4>Transmission Readout</h4>
                            <p class="ftm-muted-sm" style="margin:0;">
                                30-Yr Mortgage Rate: <strong>${mortgage30.toFixed(2)}%</strong><br>
                                10-Yr Treasury Yield: <strong>${yield10.toFixed(2)}%</strong><br>
                                Yield Curve (10y−Fed): <strong style="color:${inverted ? '#b91c1c' : '#15803d'};">${curveSpread >= 0 ? '+' : ''}${curveSpread.toFixed(2)}% ${inverted ? '(INVERTED!)' : '(Normal)'}</strong>
                            </p>
                        </div>
                    </div>

                    <div>
                        <div class="ftm-verdict-box ${local.inf > 4.5 || local.unemp > 6.5 ? 'is-warn' : 'is-good'}" style="margin-top:0;margin-bottom:0.9rem;">
                            <strong>FOMC Briefing:</strong> ${escapeHtml(local.bulletin)}
                        </div>

                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi ${local.inf > 3.5 ? 'is-danger' : (local.inf >= 1.5 ? 'is-good' : 'is-warn')}">
                                <div class="ftm-kpi-label">Inflation (Target ~2%)</div>
                                <div class="ftm-kpi-val">${local.inf.toFixed(1)}%</div>
                            </div>
                            <div class="ftm-kpi ${local.unemp > 5.8 ? 'is-danger' : 'is-good'}">
                                <div class="ftm-kpi-label">Unemployment (Target ~4.2%)</div>
                                <div class="ftm-kpi-val">${local.unemp.toFixed(1)}%</div>
                            </div>
                            <div class="ftm-kpi ${local.gdp < 0 ? 'is-danger' : 'is-accent'}">
                                <div class="ftm-kpi-label">GDP Growth</div>
                                <div class="ftm-kpi-val">${local.gdp >= 0 ? '+' : ''}${local.gdp.toFixed(1)}%</div>
                            </div>
                            <div class="ftm-kpi ${inverted ? 'is-warn' : ''}">
                                <div class="ftm-kpi-label">30-Yr Mortgage</div>
                                <div class="ftm-kpi-val">${mortgage30.toFixed(2)}%</div>
                            </div>
                        </div>

                        <div class="ftm-chart-box">
                            <div class="ftm-chart-legend">
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#b91c1c;"></span>Inflation</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#1d4ed8;"></span>Unemployment</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#5b21b6;"></span>Fed Policy Rate</span>
                            </div>
                            ${chartSvg}
                        </div>

                        ${finished ? `
                        <div class="ftm-verdict-box ${softLanding ? 'is-good' : 'is-warn'}">
                            <strong>End-of-Term Chair Verdict:</strong>
                            ${softLanding
                                ? `Textbook Soft Landing! You brought inflation to <strong>${local.inf.toFixed(1)}%</strong> while keeping unemployment at <strong>${local.unemp.toFixed(1)}%</strong>. Economists will study your steady hand.`
                                : `You finished at <strong>${local.inf.toFixed(1)}% inflation</strong> and <strong>${local.unemp.toFixed(1)}% unemployment</strong>. Notice how brutal the 2-quarter transmission lag is—even small timing mistakes overshoot one side of the Dual Mandate!`}
                        </div>` : ''}
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelectorAll('[data-qe]').forEach(b => b.addEventListener('click', () => { local.qe = Number(b.dataset.qe); render(); }));
        root.querySelector('#m11StepBtn')?.addEventListener('click', () => { stepQuarter(); render(); });
        root.querySelector('#m11ResetBtn')?.addEventListener('click', () => { loadMission(local.missionKey); render(); });
        root.querySelectorAll('[data-mission]').forEach(b => b.addEventListener('click', () => { loadMission(b.dataset.mission); render(); }));
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 12: THE GLOBAL MONEY WEB (FX, Tariffs, Carry Trades & Reserve Currency)
// -----------------------------------------------------------------------------
export function mountGlobalMoneyWeb(root, appState, onRegisterScenario) {
    const local = {
        usRateDiff: 1.5,    // US rate minus Foreign avg (-2% to +5%)
        usTariffPct: 5,     // 0% to 45%
        bojHikeShock: 0,    // 0 to 2.5% (Japan surprise rate hike -> Carry Trade Unwind)
        riskOffPanic: 15    // 0 to 100 (Flight to US Dollar safety)
    };

    onRegisterScenario((key) => {
        if (key === 'tariff-shock') {
            local.usRateDiff = 1.5;
            local.usTariffPct = 25;
            local.bojHikeShock = 0;
            local.riskOffPanic = 35;
        } else if (key === 'em-squeeze') {
            local.usRateDiff = 4.25;
            local.usTariffPct = 10;
            local.bojHikeShock = 1.75;
            local.riskOffPanic = 75;
        }
        render();
    });

    function render() {
        // Stylized coherent global macro model
        const usdStrengthIndex = clamp(100 + local.usRateDiff * 4.2 + local.usTariffPct * 0.22 + local.riskOffPanic * 0.18 - local.bojHikeShock * 3.5, 80, 140);
        const usdChangePct = usdStrengthIndex - 100;

        // Exchange rates
        const eurUsd = clamp(1.10 / (usdStrengthIndex / 100), 0.85, 1.32);
        const usdJpy = clamp(145 * (1 + (local.usRateDiff - local.bojHikeShock * 2.2) * 0.055), 105, 175);
        const emFxDropPct = clamp(usdChangePct * 1.15 + local.riskOffPanic * 0.15, -10, 45);

        // US Household annual tariff cost + inflation impulse
        const hhTariffCost = Math.round(local.usTariffPct * 95);
        const cpiImpulse = (local.usTariffPct * 0.055) - Math.max(0, usdChangePct * 0.03);
        const emDebtBurdenIncrease = emFxDropPct > 0 ? ((1 / (1 - emFxDropPct / 100)) - 1) * 100 : emFxDropPct;

        // Carry trade unwind stress
        const carryUnwind = local.bojHikeShock >= 1.0 || (local.riskOffPanic >= 65 && local.bojHikeShock >= 0.5);

        // Trade Deficit & Capital Account mirror
        const tradeDeficitB = Math.round(clamp(780 + usdChangePct * 9 - local.usTariffPct * 8, 320, 1150));

        const regions = [
            {
                name: 'United States',
                tag: `DXY ${usdStrengthIndex.toFixed(0)}`,
                tone: local.usTariffPct > 20 ? 'is-warn' : 'is-accent',
                summary: `Stronger USD makes foreign travel & imports cheaper, but hurts US factory exports. ${local.usTariffPct}% tariffs add ~$${hhTariffCost.toLocaleString()}/yr to average household goods while recycling ~$${tradeDeficitB}B of foreign trade dollars back into US Treasuries & stocks.`
            },
            {
                name: 'Eurozone',
                tag: `1 EUR = $${eurUsd.toFixed(2)}`,
                tone: eurUsd < 0.98 ? 'is-warn' : '',
                summary: eurUsd < 1.02
                    ? 'Weaker Euro boosts German car & machinery exports, but raises the cost of dollar-priced oil and energy imports.'
                    : 'Balanced Euro eases energy inflation while keeping European exporters moderately competitive.'
            },
            {
                name: 'Japan (Carry Hub)',
                tag: `1 USD = ¥${usdJpy.toFixed(0)}`,
                tone: carryUnwind ? 'is-danger' : '',
                summary: carryUnwind
                    ? 'CARRY TRADE UNWIND! Rising Japanese rates + strengthening Yen force global hedge funds to dump US tech & global stocks to repay Yen loans.'
                    : 'Low Japanese rates keep global investors borrowing cheap Yen to buy higher-yielding US Treasuries & global assets.'
            },
            {
                name: 'China & Export Asia',
                tag: `Tariff Hit ${local.usTariffPct}%`,
                tone: local.usTariffPct >= 20 ? 'is-danger' : '',
                summary: local.usTariffPct >= 20
                    ? 'High US tariffs accelerate factory rerouting via Vietnam/Mexico and pressure Beijing to weaken its currency to offset border taxes.'
                    : 'Export surpluses generate huge USD reserves reinvested largely into global bonds and supply-chain infrastructure.'
            },
            {
                name: 'Emerging Markets',
                tag: `Debt Stress +${Math.max(0, emDebtBurdenIncrease).toFixed(0)}%`,
                tone: emDebtBurdenIncrease > 20 ? 'is-danger' : (emDebtBurdenIncrease > 10 ? 'is-warn' : 'is-good'),
                summary: emDebtBurdenIncrease > 20
                    ? 'DOLLAR SQUEEZE! Countries that borrowed in USD while earning local currency face soaring local repayment burdens and sovereign default risk.'
                    : 'Manageable dollar financing conditions allow capital inflows for emerging infrastructure growth.'
            }
        ];

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>5-Region Global Macro Ripple Simulator</h3>
                    <div class="ftm-preset-row">
                        <button type="button" class="ftm-preset-btn" data-g="calm">Calm Baseline</button>
                        <button type="button" class="ftm-preset-btn" data-g="tariff">25% Tariff Shock</button>
                        <button type="button" class="ftm-preset-btn" data-g="carry">Yen Carry Unwind</button>
                        <button type="button" class="ftm-preset-btn" data-g="em">EM Dollar Squeeze</button>
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>US Interest Rate Advantage vs. World</span><span class="ftm-slider-val">${local.usRateDiff >= 0 ? '+' : ''}${local.usRateDiff.toFixed(2)}%</span></div>
                            <input type="range" min="-2" max="5" step="0.25" value="${local.usRateDiff}" data-bind="usRateDiff">
                            <span class="ftm-slider-hint">Higher US yields pull global money into the Dollar.</span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Average US Import Tariff Rate</span><span class="ftm-slider-val">${local.usTariffPct}%</span></div>
                            <input type="range" min="0" max="45" step="2.5" value="${local.usTariffPct}" data-bind="usTariffPct">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Surprise Bank of Japan Rate Hike</span><span class="ftm-slider-val">+${local.bojHikeShock.toFixed(2)}%</span></div>
                            <input type="range" min="0" max="2.5" step="0.25" value="${local.bojHikeShock}" data-bind="bojHikeShock">
                            <span class="ftm-slider-hint">Push above +1.0% to trigger a Yen Carry Trade unwind!</span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Global Crisis / Flight-to-Safety Panic</span><span class="ftm-slider-val">${local.riskOffPanic}/100</span></div>
                            <input type="range" min="0" max="100" step="5" value="${local.riskOffPanic}" data-bind="riskOffPanic">
                        </div>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi is-accent">
                                <div class="ftm-kpi-label">US Dollar Index (DXY)</div>
                                <div class="ftm-kpi-val">${usdStrengthIndex.toFixed(1)}</div>
                                <div class="ftm-kpi-sub">${usdChangePct >= 0 ? '+' : ''}${usdChangePct.toFixed(1)}% vs. baseline</div>
                            </div>
                            <div class="ftm-kpi ${hhTariffCost > 1500 ? 'is-warn' : ''}">
                                <div class="ftm-kpi-label">US Family Tariff Burden</div>
                                <div class="ftm-kpi-val">~$${hhTariffCost.toLocaleString()}/yr</div>
                                <div class="ftm-kpi-sub">Price impulse: ${cpiImpulse >= 0 ? '+' : ''}${cpiImpulse.toFixed(1)}% CPI</div>
                            </div>
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">Trade Deficit ↔ Capital Inflow</div>
                                <div class="ftm-kpi-val">$${tradeDeficitB}B</div>
                                <div class="ftm-kpi-sub">Foreign dollars recycled into US assets</div>
                            </div>
                            <div class="ftm-kpi ${carryUnwind ? 'is-danger' : 'is-good'}">
                                <div class="ftm-kpi-label">Carry Trade Status</div>
                                <div class="ftm-kpi-val">${carryUnwind ? 'UNWINDING!' : 'Stable'}</div>
                                <div class="ftm-kpi-sub">USD/JPY: ¥${usdJpy.toFixed(0)}</div>
                            </div>
                        </div>

                        <div class="ftm-region-grid">
                            ${regions.map(r => `
                                <div class="ftm-region-card">
                                    <h4><span>${r.name}</span><span style="font-family:var(--font-mono);font-size:0.74rem;color:var(--wing-accent);">${r.tag}</span></h4>
                                    <p class="ftm-muted-sm" style="margin:0;">${r.summary}</p>
                                </div>
                            `).join('')}
                        </div>

                        <div class="ftm-verdict-box ${carryUnwind || emDebtBurdenIncrease > 20 ? 'is-danger' : 'is-good'}">
                            <strong>Global Web Takeaway:</strong> Nothing in international finance happens in isolation. Because the US Dollar acts as the world's <strong>Reserve Currency</strong>, US interest rates and tariffs instantly reprice European energy, Japanese carry loans, and Emerging Market debt across five continents at once.
                        </div>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
            const g = b.dataset.g;
            if (g === 'calm') { local.usRateDiff = 1.0; local.usTariffPct = 3; local.bojHikeShock = 0; local.riskOffPanic = 10; }
            else if (g === 'tariff') { local.usRateDiff = 1.5; local.usTariffPct = 25; local.bojHikeShock = 0; local.riskOffPanic = 35; }
            else if (g === 'carry') { local.usRateDiff = 0.5; local.usTariffPct = 5; local.bojHikeShock = 1.75; local.riskOffPanic = 65; }
            else if (g === 'em') { local.usRateDiff = 4.5; local.usTariffPct = 10; local.bojHikeShock = 0.5; local.riskOffPanic = 80; }
            render();
        }));
    }

    render();
}
