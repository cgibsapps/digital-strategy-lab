import {
    fmtMoney, fmtExactMoney, fmtPct, simulateGrowthPath, simulateDebtPayoff, buildLineChartSvg, escapeHtml
} from '../utils/financeMath.js';

// -----------------------------------------------------------------------------
// MODULE 01: THE IDLE CASH LEAK (Checking vs HYSA vs Index vs Hedge Fund)
// -----------------------------------------------------------------------------
export function mountCashVsInvesting(root, appState, onRegisterScenario) {
    const local = {
        principal: appState.profile.cash,
        monthly: appState.profile.monthly,
        years: appState.profile.horizon,
        inflation: 3.0,
        wrapper: 'roth', // 'taxable' | 'traditional' | 'roth'
        viewReal: true,
        shock: false
    };

    onRegisterScenario((key) => {
        if (key === 'long-horizon') {
            local.principal = 10000;
            local.monthly = 500;
            local.years = 30;
            local.inflation = 3.0;
            local.wrapper = 'roth';
            local.viewReal = true;
            local.shock = false;
        } else if (key === 'inflation-shock') {
            local.principal = 25000;
            local.monthly = 400;
            local.years = 25;
            local.inflation = 4.8;
            local.wrapper = 'taxable';
            local.viewReal = true;
            local.shock = true;
        }
        render();
    });

    function render() {
        const inf = local.inflation / 100;
        const taxSettings = {
            taxable: { taxDrag: 0.004, endCap: 0.15, label: 'Taxable Brokerage (15% cap gains + dividend drag)' },
            traditional: { taxDrag: 0, endCap: 0.22, label: 'Traditional 401(k) (Tax-deferred, ~22% withdrawal tax)' },
            roth: { taxDrag: 0, endCap: 0, label: 'Roth IRA / Roth 401(k) (0% tax on future growth)' }
        }[local.wrapper];

        const shockAmt = local.shock ? 6000 : 0;

        const checking = simulateGrowthPath({
            principal: local.principal, monthly: local.monthly, years: local.years,
            nominalRate: 0.0005, expenseRatio: 0, inflation: inf, shockAmount: shockAmt
        });
        const hysa = simulateGrowthPath({
            principal: local.principal, monthly: local.monthly, years: local.years,
            nominalRate: 0.042, expenseRatio: 0, inflation: inf, taxDragAnnual: 0.009, shockAmount: shockAmt
        });
        const indexFund = simulateGrowthPath({
            principal: local.principal, monthly: local.monthly, years: local.years,
            nominalRate: 0.088, expenseRatio: 0.0003, inflation: inf,
            taxDragAnnual: taxSettings.taxDrag, endCapGainsRate: taxSettings.endCap,
            shockAmount: shockAmt, shockPenaltyRate: shockAmt > 0 ? 0.28 : 0 // Forced sale in downturn penalty
        });
        const hedgeFund = simulateGrowthPath({
            principal: local.principal, monthly: local.monthly, years: local.years,
            nominalRate: 0.112, expenseRatio: 0.02, perfFee: 0.20, inflation: inf,
            taxDragAnnual: 0.012, endCapGainsRate: taxSettings.endCap,
            shockAmount: shockAmt, shockPenaltyRate: shockAmt > 0 ? 0.15 : 0
        });

        const pickVal = (sim) => local.viewReal ? sim.afterTaxReal : sim.afterTaxNominal;
        const valChk = pickVal(checking);
        const valHysa = pickVal(hysa);
        const valIdx = pickVal(indexFund);
        const valHf = pickVal(hedgeFund);
        const totalIn = checking.totalContrib;
        const maxBar = Math.max(valChk, valHysa, valIdx, valHf, totalIn, 1);

        const chartSvg = buildLineChartSvg({
            seriesList: [
                { label: 'Checking (0.05%)', color: '#9ca3af', dashed: true, values: checking.series.map(p => ({ x: p.year, y: local.viewReal ? p.real : p.nominal })) },
                { label: 'HYSA (4.2%)', color: '#0369a1', values: hysa.series.map(p => ({ x: p.year, y: local.viewReal ? p.real : p.nominal })) },
                { label: 'S&P 500 Index (0.03% fee)', color: '#0f6b4f', width: 3, values: indexFund.series.map(p => ({ x: p.year, y: local.viewReal ? p.real : p.nominal })) },
                { label: 'Hedge Fund (11.2% gross, 2-and-20)', color: '#b45309', values: hedgeFund.series.map(p => ({ x: p.year, y: local.viewReal ? p.real : p.nominal })) }
            ],
            highlightX: local.shock ? 3 : null
        });

        const purchasingPowerLoss = totalIn > 0 ? ((valChk - totalIn) / totalIn) : 0;
        const indexVsChecking = valIdx - valChk;
        const depth = appState.depth;

        const boardroomTable = depth === 'boardroom' ? `
            <div class="ftm-table-wrap" style="margin-top:0.9rem;">
                <table class="ftm-table">
                    <thead>
                        <tr>
                            <th>Vehicle</th>
                            <th class="is-num">Gross Return</th>
                            <th class="is-num">Fees Paid</th>
                            <th class="is-num">End Tax</th>
                            <th class="is-num">After-Tax Real</th>
                            <th class="is-num">Real Multiple</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr><td>Checking Account</td><td class="is-num">0.05%</td><td class="is-num">$0</td><td class="is-num">$0</td><td class="is-num">${fmtMoney(checking.afterTaxReal)}</td><td class="is-num">${(checking.afterTaxReal / Math.max(1, totalIn)).toFixed(2)}x</td></tr>
                        <tr><td>High-Yield Savings (HYSA)</td><td class="is-num">4.20%</td><td class="is-num">$0</td><td class="is-num">Annual</td><td class="is-num">${fmtMoney(hysa.afterTaxReal)}</td><td class="is-num">${(hysa.afterTaxReal / Math.max(1, totalIn)).toFixed(2)}x</td></tr>
                        <tr><td>Broad Index Fund (0.03%)</td><td class="is-num">8.80%</td><td class="is-num">${fmtMoney(indexFund.totalFees)}</td><td class="is-num">${fmtMoney(indexFund.endTax)}</td><td class="is-num"><strong>${fmtMoney(indexFund.afterTaxReal)}</strong></td><td class="is-num"><strong>${(indexFund.afterTaxReal / Math.max(1, totalIn)).toFixed(2)}x</strong></td></tr>
                        <tr><td>Hedge Fund (2-and-20)</td><td class="is-num">11.20%</td><td class="is-num">${fmtMoney(hedgeFund.totalFees)}</td><td class="is-num">${fmtMoney(hedgeFund.endTax)}</td><td class="is-num">${fmtMoney(hedgeFund.afterTaxReal)}</td><td class="is-num">${(hedgeFund.afterTaxReal / Math.max(1, totalIn)).toFixed(2)}x</td></tr>
                    </tbody>
                </table>
            </div>` : '';

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>Follow ${fmtExactMoney(local.principal)} + ${fmtExactMoney(local.monthly)}/mo Across ${local.years} Years</h3>
                    <div class="ftm-preset-row">
                        <button type="button" class="ftm-preset-btn ${local.viewReal ? 'is-active' : ''}" data-act="real-on">Today's Dollars (Inflation X-Ray)</button>
                        <button type="button" class="ftm-preset-btn ${!local.viewReal ? 'is-active' : ''}" data-act="real-off">Sticker Dollars (Nominal)</button>
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Starting Cash</span><span class="ftm-slider-val">${fmtExactMoney(local.principal)}</span></div>
                            <input type="range" min="1000" max="100000" step="1000" value="${local.principal}" data-bind="principal">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Monthly Contribution</span><span class="ftm-slider-val">${fmtExactMoney(local.monthly)}/mo</span></div>
                            <input type="range" min="0" max="3000" step="50" value="${local.monthly}" data-bind="monthly">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Time Horizon</span><span class="ftm-slider-val">${local.years} Years</span></div>
                            <input type="range" min="3" max="40" step="1" value="${local.years}" data-bind="years">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Annual Inflation</span><span class="ftm-slider-val">${local.inflation.toFixed(1)}%</span></div>
                            <input type="range" min="1" max="7" step="0.2" value="${local.inflation}" data-bind="inflation">
                            <span class="ftm-slider-hint">US long-run average is ~3.0%. At 4.5%, prices double in 16 years.</span>
                        </div>

                        <div>
                            <div class="ftm-slider-top" style="margin-bottom:0.35rem;"><span>Tax Wrapper (for Investments)</span></div>
                            <div class="ftm-seg-group">
                                <button type="button" class="ftm-seg-btn ${local.wrapper === 'roth' ? 'is-active' : ''}" data-wrapper="roth">Roth IRA</button>
                                <button type="button" class="ftm-seg-btn ${local.wrapper === 'traditional' ? 'is-active' : ''}" data-wrapper="traditional">401(k)</button>
                                <button type="button" class="ftm-seg-btn ${local.wrapper === 'taxable' ? 'is-active' : ''}" data-wrapper="taxable">Taxable</button>
                            </div>
                            <div class="ftm-slider-hint" style="margin-top:0.3rem;">${taxSettings.label}</div>
                        </div>

                        <label class="ftm-check-row">
                            <input type="checkbox" id="m01ShockToggle" ${local.shock ? 'checked' : ''}>
                            <span>Inject Year-3 $6,000 Emergency Shock (no buffer)</span>
                        </label>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi is-danger">
                                <div class="ftm-kpi-label">Checking (0.05%)</div>
                                <div class="ftm-kpi-val">${fmtMoney(valChk)}</div>
                                <div class="ftm-kpi-sub">${local.viewReal ? `${fmtPct(purchasingPowerLoss)} vs. cash put in` : 'Looks safe, shrinks in silence'}</div>
                            </div>
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">HYSA (4.2%)</div>
                                <div class="ftm-kpi-val">${fmtMoney(valHysa)}</div>
                                <div class="ftm-kpi-sub">Ideal for 3–6 mo emergency fund</div>
                            </div>
                            <div class="ftm-kpi is-good">
                                <div class="ftm-kpi-label">Index Fund (0.03% fee)</div>
                                <div class="ftm-kpi-val">${fmtMoney(valIdx)}</div>
                                <div class="ftm-kpi-sub">+${fmtMoney(indexVsChecking)} ahead of checking</div>
                            </div>
                            <div class="ftm-kpi is-warn">
                                <div class="ftm-kpi-label">Hedge Fund (2-and-20)</div>
                                <div class="ftm-kpi-val">${fmtMoney(valHf)}</div>
                                <div class="ftm-kpi-sub">Fees eaten: ${fmtMoney(hedgeFund.totalFees)}</div>
                            </div>
                        </div>

                        <div class="ftm-chart-box">
                            <div class="ftm-chart-legend">
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#0f6b4f;"></span>Index Fund (8.8% / 0.03% fee)</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#b45309;"></span>Hedge Fund (11.2% gross / 2-and-20)</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#0369a1;"></span>HYSA (4.2%)</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#9ca3af;"></span>Checking (0.05%)</span>
                            </div>
                            ${chartSvg}
                        </div>

                        <div style="margin-top:0.9rem;">
                            <div class="ftm-bar-row"><span>Total Cash Put In</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(totalIn / maxBar * 100).toFixed(1)}%;background:#6c6960;"></div></div><span class="ftm-bar-num">${fmtMoney(totalIn)}</span></div>
                            <div class="ftm-bar-row"><span>Checking After ${local.years}y</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(valChk / maxBar * 100).toFixed(1)}%;background:#b91c1c;"></div></div><span class="ftm-bar-num">${fmtMoney(valChk)}</span></div>
                            <div class="ftm-bar-row"><span>HYSA After ${local.years}y</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(valHysa / maxBar * 100).toFixed(1)}%;background:#0369a1;"></div></div><span class="ftm-bar-num">${fmtMoney(valHysa)}</span></div>
                            <div class="ftm-bar-row"><span>Index Fund (Net)</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(valIdx / maxBar * 100).toFixed(1)}%;background:#0f6b4f;"></div></div><span class="ftm-bar-num">${fmtMoney(valIdx)}</span></div>
                            <div class="ftm-bar-row"><span>Hedge Fund (Net)</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(valHf / maxBar * 100).toFixed(1)}%;background:#b45309;"></div></div><span class="ftm-bar-num">${fmtMoney(valHf)}</span></div>
                        </div>

                        ${boardroomTable}

                        <div class="ftm-verdict-box ${local.shock ? 'is-warn' : 'is-good'}">
                            <strong>${local.shock ? 'Shock Lesson Active:' : 'The Core Takeaway:'}</strong>
                            ${local.shock
                                ? `With no emergency fund in Year 3, pulling $6,000 out of stocks mid-downturn triggers a forced-sale penalty (~28% loss/tax hit) that costs tens of thousands in lost future compounding. That's why pros keep 3–6 months in a HYSA first—and invest everything beyond that.`
                                : `You contributed <strong>${fmtMoney(totalIn)}</strong> out of pocket. In checking, inflation left you with <strong>${fmtMoney(checking.afterTaxReal)}</strong> of real buying power. Even though the Hedge Fund earned 2.4%/yr MORE before fees than the Index Fund, its <strong>2-and-20 fees (${fmtMoney(hedgeFund.totalFees)})</strong> dragged it right back toward (or below) the humble 0.03% Index Fund!`}
                        </div>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(inp => {
            inp.addEventListener('input', () => {
                local[inp.dataset.bind] = Number(inp.value);
                render();
            });
        });
        root.querySelectorAll('[data-wrapper]').forEach(btn => {
            btn.addEventListener('click', () => { local.wrapper = btn.dataset.wrapper; render(); });
        });
        root.querySelector('[data-act="real-on"]')?.addEventListener('click', () => { local.viewReal = true; render(); });
        root.querySelector('[data-act="real-off"]')?.addEventListener('click', () => { local.viewReal = false; render(); });
        root.querySelector('#m01ShockToggle')?.addEventListener('change', (e) => { local.shock = e.target.checked; render(); });
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 02: DEBT & CREDIT GRAVITY
// -----------------------------------------------------------------------------
export function mountDebtGravity(root, appState, onRegisterScenario) {
    const local = {
        preset: 'cc',
        balance: 12000,
        apr: 24.9,
        basePayment: 310,
        extraMonthly: 200,
        investReturn: 8.0,
        creditLimit: 18000
    };

    const PRESETS = {
        cc: { label: 'Credit Card (24.9%)', balance: 12000, apr: 24.9, basePayment: 310, extraMonthly: 200, creditLimit: 18000 },
        auto: { label: 'Auto Loan (8.2%)', balance: 24000, apr: 8.2, basePayment: 490, extraMonthly: 150, creditLimit: 30000 },
        student: { label: 'Student Loan (6.5%)', balance: 35000, apr: 6.5, basePayment: 400, extraMonthly: 200, creditLimit: 40000 },
        mortgage: { label: 'Fixed Mortgage (4.5%)', balance: 250000, apr: 4.5, basePayment: 1267, extraMonthly: 300, creditLimit: 300000 }
    };

    onRegisterScenario((key) => {
        if (key === 'cc-trap') { Object.assign(local, PRESETS.cc, { preset: 'cc' }); }
        else if (key === 'low-rate-spread') { Object.assign(local, PRESETS.mortgage, { preset: 'mortgage', investReturn: 8.5 }); }
        render();
    });

    function render() {
        const aprDec = local.apr / 100;
        const baseSim = simulateDebtPayoff({ balance: local.balance, apr: aprDec, monthlyPayment: local.basePayment });
        const accelSim = simulateDebtPayoff({ balance: local.balance, apr: aprDec, monthlyPayment: local.basePayment + local.extraMonthly });

        // Compare: Strategy A (put extraMonthly toward Debt, then invest full payment once debt-free)
        // vs Strategy B (pay only basePayment on Debt, invest extraMonthly at investReturn)
        const horizonYears = Math.min(30, Math.max(5, Math.ceil(baseSim.neverPaysOff ? 15 : baseSim.years)));
        const rInv = (local.investReturn / 100) / 12;

        let invB = 0;
        for (let m = 0; m < horizonYears * 12; m++) {
            invB = invB * (1 + rInv) + local.extraMonthly;
        }
        const netB = invB - (baseSim.neverPaysOff ? local.balance : 0);

        // Strategy A: after accelSim.months, invest (basePayment + extraMonthly) until horizonYears * 12,
        // subtracting basePayment that Strategy B paid during remaining months -> fair apples-to-apples is:
        // Both spend exact same monthly cashflow (basePayment + extraMonthly) for horizonYears!
        let wealthA = 0;
        let debtA = local.balance;
        let wealthB = 0;
        let debtB = local.balance;
        const rDebt = aprDec / 12;
        const seriesA = [{ x: 0, y: -local.balance }];
        const seriesB = [{ x: 0, y: -local.balance }];

        for (let m = 1; m <= horizonYears * 12; m++) {
            // Strategy A: all extra goes to debt first, then once debt=0 all cashflow goes to investments
            let availA = local.basePayment + local.extraMonthly;
            if (debtA > 0) {
                debtA = debtA * (1 + rDebt);
                const pay = Math.min(debtA, availA);
                debtA -= pay;
                availA -= pay;
            }
            wealthA = wealthA * (1 + rInv) + availA;

            // Strategy B: pay basePayment to debt (while >0), invest extraMonthly (+ basePayment once debt=0)
            let availB = local.basePayment + local.extraMonthly;
            let payB = 0;
            if (debtB > 0) {
                debtB = debtB * (1 + rDebt);
                payB = Math.min(debtB, local.basePayment);
                debtB -= payB;
            }
            wealthB = wealthB * (1 + rInv) + (availB - payB);

            if (m % 12 === 0) {
                seriesA.push({ x: m / 12, y: wealthA - debtA });
                seriesB.push({ x: m / 12, y: wealthB - debtB });
            }
        }

        const finalNetA = wealthA - debtA;
        const finalNetB = wealthB - debtB;
        const payDebtWins = finalNetA >= finalNetB;
        const interestSaved = Math.max(0, baseSim.totalInterest - accelSim.totalInterest);
        const monthsSaved = Math.max(0, baseSim.months - accelSim.months);
        const utilization = local.preset === 'cc' ? Math.min(1, local.balance / Math.max(1, local.creditLimit)) : null;

        const chartSvg = buildLineChartSvg({
            seriesList: [
                { label: 'Strategy A: Crush Debt First', color: '#0f6b4f', width: 2.8, values: seriesA },
                { label: 'Strategy B: Pay Minimum + Invest Extra', color: '#1d4ed8', dashed: true, width: 2.5, values: seriesB }
            ]
        });

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>Debt Amortization &amp; Payoff-vs.-Invest Arbitrage Lab</h3>
                    <div class="ftm-preset-row">
                        ${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="ftm-preset-btn ${local.preset === k ? 'is-active' : ''}" data-preset="${k}">${p.label}</button>`).join('')}
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Loan Balance</span><span class="ftm-slider-val">${fmtExactMoney(local.balance)}</span></div>
                            <input type="range" min="1000" max="400000" step="1000" value="${local.balance}" data-bind="balance">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Interest Rate (APR)</span><span class="ftm-slider-val">${local.apr.toFixed(1)}%</span></div>
                            <input type="range" min="2" max="30" step="0.1" value="${local.apr}" data-bind="apr">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Required Monthly Payment</span><span class="ftm-slider-val">${fmtExactMoney(local.basePayment)}/mo</span></div>
                            <input type="range" min="50" max="3500" step="20" value="${local.basePayment}" data-bind="basePayment">
                            <span class="ftm-slider-hint">Monthly interest alone right now: <strong>${fmtExactMoney(local.balance * aprDec / 12)}/mo</strong></span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Extra Monthly Cash Available</span><span class="ftm-slider-val">+${fmtExactMoney(local.extraMonthly)}/mo</span></div>
                            <input type="range" min="0" max="1500" step="25" value="${local.extraMonthly}" data-bind="extraMonthly">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Alternative Investment Return</span><span class="ftm-slider-val">${local.investReturn.toFixed(1)}%/yr</span></div>
                            <input type="range" min="3" max="12" step="0.5" value="${local.investReturn}" data-bind="investReturn">
                        </div>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi ${baseSim.neverPaysOff ? 'is-danger' : 'is-warn'}">
                                <div class="ftm-kpi-label">Base Payoff Time</div>
                                <div class="ftm-kpi-val">${baseSim.neverPaysOff ? 'NEVER' : `${baseSim.years.toFixed(1)} yrs`}</div>
                                <div class="ftm-kpi-sub">Total interest: ${fmtMoney(baseSim.totalInterest)}</div>
                            </div>
                            <div class="ftm-kpi is-good">
                                <div class="ftm-kpi-label">With +${fmtExactMoney(local.extraMonthly)}/mo</div>
                                <div class="ftm-kpi-val">${accelSim.neverPaysOff ? 'STILL STUCK' : `${accelSim.years.toFixed(1)} yrs`}</div>
                                <div class="ftm-kpi-sub">Saves ${fmtMoney(interestSaved)} &amp; ${(monthsSaved / 12).toFixed(1)} yrs</div>
                            </div>
                            <div class="ftm-kpi ${payDebtWins ? 'is-good' : 'is-accent'}">
                                <div class="ftm-kpi-label">${horizonYears}-Yr Net Worth Winner</div>
                                <div class="ftm-kpi-val">${payDebtWins ? 'Crush Debt' : 'Invest Extra'}</div>
                                <div class="ftm-kpi-sub">Ahead by ${fmtMoney(Math.abs(finalNetA - finalNetB))}</div>
                            </div>
                            ${utilization !== null ? `
                            <div class="ftm-kpi ${utilization > 0.30 ? 'is-danger' : 'is-good'}">
                                <div class="ftm-kpi-label">Credit Utilization</div>
                                <div class="ftm-kpi-val">${fmtPct(utilization, 0)}</div>
                                <div class="ftm-kpi-sub">${utilization > 0.30 ? 'Above 30% — hurting score' : 'Under 30% healthy zone'}</div>
                            </div>` : `
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">Arbitrage Spread</div>
                                <div class="ftm-kpi-val">${(local.investReturn - local.apr >= 0 ? '+' : '')}${(local.investReturn - local.apr).toFixed(1)}%</div>
                                <div class="ftm-kpi-sub">Invest return minus Debt APR</div>
                            </div>`}
                        </div>

                        <div class="ftm-chart-box">
                            <div class="ftm-chart-legend">
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#0f6b4f;"></span>Strategy A: Pay Debt First, Then Invest (${fmtMoney(finalNetA)})</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#1d4ed8;"></span>Strategy B: Pay Base + Invest Extra (${fmtMoney(finalNetB)})</span>
                            </div>
                            ${chartSvg}
                        </div>

                        <div class="ftm-verdict-box ${baseSim.neverPaysOff ? 'is-danger' : (payDebtWins ? 'is-good' : 'is-warn')}">
                            <strong>${baseSim.neverPaysOff ? 'Reverse-Compounding Warning:' : (payDebtWins ? 'Pay Down Debt First Wins:' : 'Low-Rate Spread Wins:')}</strong>
                            ${baseSim.neverPaysOff
                                ? `Your monthly payment (${fmtExactMoney(local.basePayment)}) is smaller than the monthly interest accruing (${fmtExactMoney(baseSim.minNeeded)}). Your balance is mathematically growing forever!`
                                : (payDebtWins
                                    ? `Because your ${local.apr.toFixed(1)}% APR exceeds (or closely rivals) your ${local.investReturn.toFixed(1)}% expected investment return, crushing the debt first builds <strong>${fmtMoney(finalNetA - finalNetB)} more net worth</strong> with zero market risk.`
                                    : `Because your debt is locked at a low ${local.apr.toFixed(1)}% APR while investments compound at ${local.investReturn.toFixed(1)}%, keeping the low-rate loan and investing the extra cash leads by <strong>${fmtMoney(finalNetB - finalNetA)}</strong> over ${horizonYears} years—just remember investments fluctuate while debt payments are guaranteed.`)}
                        </div>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(inp => {
            inp.addEventListener('input', () => { local[inp.dataset.bind] = Number(inp.value); render(); });
        });
        root.querySelectorAll('[data-preset]').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.dataset.preset;
                Object.assign(local, PRESETS[k], { preset: k });
                render();
            });
        });
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 03: THE PANIC SIMULATOR (20-Year Interactive Crash Replay)
// -----------------------------------------------------------------------------
export function mountPanicSimulator(root, appState, onRegisterScenario) {
    const SCENARIOS = {
        twin: {
            label: 'Twin Crashes (2000–2020 Style)',
            years: [
                { y: 1, s: -0.10, b: 0.08, h: 'Tech bubble wobbles — pundits warn "new era is over."' },
                { y: 2, s: -0.13, b: 0.07, h: 'Corporate scandals rock headlines; stocks sink again.' },
                { y: 3, s: -0.22, b: 0.10, h: 'PANIC: Third straight losing year! Friends flee to cash.' },
                { y: 4, s: 0.28, b: 0.04, h: 'Surprise rebound! Stocks surge while news still sounds gloomy.' },
                { y: 5, s: 0.11, b: 0.04, h: 'Steady economic expansion; confidence slowly returns.' },
                { y: 6, s: 0.05, b: 0.03, h: 'Quiet sideways year; housing market looks unstoppable.' },
                { y: 7, s: 0.15, b: 0.04, h: 'Everyone at dinner brags about effortless real estate gains.' },
                { y: 8, s: 0.05, b: 0.06, h: 'Subprime mortgage cracks appear; banks deny big trouble.' },
                { y: 9, s: -0.37, b: 0.09, h: 'GLOBAL FINANCIAL CRISIS: Major banks collapse; TV screams "SELL EVERYTHING!"' },
                { y: 10, s: 0.26, b: 0.02, h: 'Unemployment hits 10%, yet stocks quietly skyrocket +26%.' },
                { y: 11, s: 0.15, b: 0.06, h: 'Recovery rolls on despite endless "double-dip recession" forecasts.' },
                { y: 12, s: 0.02, b: 0.07, h: 'European debt scare rattles markets; choppy flat year.' },
                { y: 13, s: 0.16, b: 0.04, h: 'Corporate profits hit new records; skeptics still wait in cash.' },
                { y: 14, s: 0.32, b: -0.02, h: 'Roaring bull year (+32%) — FOMO returns in force.' },
                { y: 15, s: 0.13, b: 0.05, h: 'Low inflation and steady compounding reward patient holders.' },
                { y: 16, s: 0.01, b: 0.01, h: 'Global slowdown worries pause the rally.' },
                { y: 17, s: 0.12, b: 0.03, h: 'Markets shrug off political drama and climb higher.' },
                { y: 18, s: 0.21, b: 0.03, h: 'Calm melt-up year; volatility hits historic lows.' },
                { y: 19, s: -0.06, b: 0.01, h: 'Rate hike scare triggers a sharp December sell-off.' },
                { y: 20, s: 0.31, b: 0.08, h: 'Massive surge caps 20 years — rewarding anyone who stayed seated.' }
            ]
        },
        pandemic: {
            label: 'Boom, Pandemic Shock & Rate Spike',
            years: [
                { y: 1, s: 0.14, b: 0.03, h: 'Calm expansion; index funds glide higher.' },
                { y: 2, s: 0.18, b: 0.02, h: 'Tech stocks boom; everybody feels like a genius.' },
                { y: 3, s: -0.05, b: 0.01, h: 'Trade war headlines spark sharp autumn jitters.' },
                { y: 4, s: 0.29, b: 0.08, h: 'Central bank cuts rates; stocks rocket nearly +30%.' },
                { y: 5, s: -0.30, b: 0.07, h: 'GLOBAL LOCKDOWN SHOCK: Markets plunge 30% in 5 weeks — pure terror.' },
                { y: 6, s: 0.42, b: 0.02, h: 'Historic stimulus sparks furious V-shaped recovery (+42%).' },
                { y: 7, s: 0.27, b: -0.02, h: 'Meme stocks & crypto mania — FOMO reaches boiling point!' },
                { y: 8, s: -0.19, b: -0.13, h: 'INFLATION SURGE: Rare year where BOTH stocks and bonds tumble together.' },
                { y: 9, s: 0.24, b: 0.05, h: 'AI boom defies recession predictions; stocks roar back.' },
                { y: 10, s: 0.20, b: 0.04, h: 'Inflation cools; diversified investors hit fresh all-time highs.' },
                { y: 11, s: -0.14, b: 0.06, h: 'Valuation reset knocks tech down; bonds cushion the blow.' },
                { y: 12, s: 0.16, b: 0.04, h: 'Earnings catch up; disciplined buyers profit from Year 11 dip.' },
                { y: 13, s: 0.11, b: 0.04, h: 'Boring compounding year — the secret engine of real wealth.' },
                { y: 14, s: -0.12, b: 0.07, h: 'Credit scare triggers a swift 12% pullback.' },
                { y: 15, s: 0.22, b: 0.03, h: 'Fast rebound punishes market timers sitting in cash.' },
                { y: 16, s: 0.09, b: 0.04, h: 'Steady mid-cycle growth.' },
                { y: 17, s: 0.13, b: 0.03, h: 'Dividends reinvested quietly accelerate share count.' },
                { y: 18, s: -0.08, b: 0.05, h: 'Mild recession dip; bonds hold firm.' },
                { y: 19, s: 0.19, b: 0.04, h: 'New expansion cycle lifts global equities.' },
                { y: 20, s: 0.12, b: 0.04, h: '20-year finish line reached.' }
            ]
        }
    };

    const local = {
        scenarioKey: 'twin',
        stockPct: 80,
        bondPct: 15,
        step: 0,
        inCash: false,
        userVal: appState.profile.cash,
        robotVal: appState.profile.cash,
        userHistory: [{ x: 0, y: appState.profile.cash }],
        robotHistory: [{ x: 0, y: appState.profile.cash }],
        panicCount: 0,
        buyDipCount: 0,
        lastHeadline: 'Ready at Year 0. Choose your mix, then step through 20 years of real-world headlines — try not to panic-sell at the bottom!'
    };

    function resetSim() {
        local.step = 0;
        local.inCash = false;
        local.userVal = appState.profile.cash;
        local.robotVal = appState.profile.cash;
        local.userHistory = [{ x: 0, y: appState.profile.cash }];
        local.robotHistory = [{ x: 0, y: appState.profile.cash }];
        local.panicCount = 0;
        local.buyDipCount = 0;
        local.lastHeadline = 'Simulation reset to Year 0. Click an action below to live through Year 1.';
    }

    function advanceYear(action) {
        const scen = SCENARIOS[local.scenarioKey];
        if (local.step >= scen.years.length) return;
        const yr = scen.years[local.step];
        const wS = local.stockPct / 100;
        const wB = local.bondPct / 100;
        const wC = Math.max(0, 1 - wS - wB);
        const addCash = appState.profile.monthly * 12;

        // Calm Robot always stays invested + contributes regularly
        const robotRet = wS * yr.s + wB * yr.b + wC * 0.03;
        local.robotVal = (local.robotVal + addCash) * (1 + robotRet);

        // User action
        let userRet = robotRet;
        let userAdd = addCash;
        if (action === 'panic') {
            local.inCash = true;
            local.panicCount++;
            userRet = 0.025; // Sitting in cash earns ~2.5%
            userAdd = addCash;
        } else if (action === 'reenter') {
            local.inCash = false;
            userRet = robotRet;
        } else if (action === 'buydip') {
            local.inCash = false;
            local.buyDipCount++;
            // Slight boost from buying extra during volatility (rebalancing discipline)
            userRet = robotRet + (yr.s < -0.10 ? 0.015 : 0);
        } else if (local.inCash) {
            userRet = 0.025;
        }

        local.userVal = (local.userVal + userAdd) * (1 + userRet);
        local.step++;
        local.userHistory.push({ x: local.step, y: local.userVal });
        local.robotHistory.push({ x: local.step, y: local.robotVal });
        local.lastHeadline = `Year ${yr.y} (Stocks ${yr.s >= 0 ? '+' : ''}${(yr.s * 100).toFixed(0)}%, Bonds ${yr.b >= 0 ? '+' : ''}${(yr.b * 100).toFixed(0)}%): ${yr.h}`;
    }

    onRegisterScenario((key) => {
        if (key === 'twin-crash') { local.scenarioKey = 'twin'; local.stockPct = 85; local.bondPct = 10; resetSim(); }
        else if (key === 'balanced-mix') { local.scenarioKey = 'pandemic'; local.stockPct = 60; local.bondPct = 35; resetSim(); }
        render();
    });

    function render() {
        const scen = SCENARIOS[local.scenarioKey];
        const cashPct = Math.max(0, 100 - local.stockPct - local.bondPct);
        const finished = local.step >= scen.years.length;
        const gap = local.userVal - local.robotVal;
        const chartSvg = buildLineChartSvg({
            seriesList: [
                { label: 'Calm Robot (Never Panicked)', color: '#0f6b4f', dashed: true, width: 2.5, values: local.robotHistory },
                { label: 'Your Portfolio', color: local.inCash ? '#b45309' : '#1d4ed8', width: 3, values: local.userHistory }
            ]
        });

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>20-Year Live Market Replay (Year ${local.step} of 20)</h3>
                    <div class="ftm-preset-row">
                        ${Object.entries(SCENARIOS).map(([k, s]) => `<button type="button" class="ftm-preset-btn ${local.scenarioKey === k ? 'is-active' : ''}" data-scen="${k}">${s.label}</button>`).join('')}
                        <button type="button" class="ftm-preset-btn" data-act="reset">Reset Year 0</button>
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Stocks Allocation</span><span class="ftm-slider-val">${local.stockPct}%</span></div>
                            <input type="range" min="20" max="100" step="5" value="${local.stockPct}" data-bind="stockPct" ${local.step > 0 ? 'disabled' : ''}>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Bonds Allocation</span><span class="ftm-slider-val">${local.bondPct}%</span></div>
                            <input type="range" min="0" max="${100 - local.stockPct}" step="5" value="${local.bondPct}" data-bind="bondPct" ${local.step > 0 ? 'disabled' : ''}>
                            <span class="ftm-slider-hint">Remaining Cash Buffer: <strong>${cashPct}%</strong> (Reset to change mix)</span>
                        </div>

                        <div style="border-top:1px solid var(--ftm-border);padding-top:0.75rem;">
                            <div class="ftm-slider-top" style="margin-bottom:0.5rem;">
                                <span>Your Next Year Decision</span>
                                <span class="ftm-slider-val">${local.inCash ? 'SITTING IN CASH' : 'INVESTED'}</span>
                            </div>
                            <div style="display:flex;flex-direction:column;gap:0.45rem;">
                                <button type="button" class="ftm-btn is-primary" data-play="hold" ${finished ? 'disabled' : ''}>${local.inCash ? 'Stay Parked in Cash (+1 Yr)' : 'Hold Steady & Stay Invested (+1 Yr)'}</button>
                                ${local.inCash
                                    ? `<button type="button" class="ftm-btn is-secondary" data-play="reenter" ${finished ? 'disabled' : ''}>Jump Back Into Market (+1 Yr)</button>`
                                    : `<button type="button" class="ftm-btn is-danger-ghost" data-play="panic" ${finished ? 'disabled' : ''}>Panic Sell to Cash! (+1 Yr)</button>`}
                                <button type="button" class="ftm-btn is-ghost" data-play="buydip" ${finished ? 'disabled' : ''}>Rebalance &amp; Buy the Dip (+1 Yr)</button>
                                <button type="button" class="ftm-btn is-ghost is-sm" data-act="auto5" ${finished ? 'disabled' : ''}>Fast-Forward 5 Years (Hold)</button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="ftm-verdict-box ${local.inCash ? 'is-warn' : ''}" style="margin-top:0;margin-bottom:0.9rem;">
                            <strong>Market Wire:</strong> ${escapeHtml(local.lastHeadline)}
                        </div>

                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi is-accent">
                                <div class="ftm-kpi-label">Your Portfolio</div>
                                <div class="ftm-kpi-val">${fmtMoney(local.userVal)}</div>
                                <div class="ftm-kpi-sub">${local.inCash ? 'Currently hiding in cash' : 'Fully invested'}</div>
                            </div>
                            <div class="ftm-kpi is-good">
                                <div class="ftm-kpi-label">Calm Buy-and-Hold Robot</div>
                                <div class="ftm-kpi-val">${fmtMoney(local.robotVal)}</div>
                                <div class="ftm-kpi-sub">Never panicked once</div>
                            </div>
                            <div class="ftm-kpi ${gap >= 0 ? 'is-good' : 'is-danger'}">
                                <div class="ftm-kpi-label">Your Behavior Gap</div>
                                <div class="ftm-kpi-val">${gap >= 0 ? '+' : ''}${fmtMoney(gap)}</div>
                                <div class="ftm-kpi-sub">Panics: ${local.panicCount} &middot; Dip buys: ${local.buyDipCount}</div>
                            </div>
                        </div>

                        <div class="ftm-chart-box">
                            <div class="ftm-chart-legend">
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#1d4ed8;"></span>Your Portfolio</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#0f6b4f;"></span>Calm Robot Benchmark</span>
                            </div>
                            ${chartSvg}
                        </div>

                        ${finished ? `
                        <div class="ftm-verdict-box ${gap >= 0 ? 'is-good' : 'is-danger'}">
                            <strong>20-Year Debrief:</strong>
                            ${gap >= 0
                                ? `You matched or beat the Calm Robot by <strong>${fmtMoney(gap)}</strong>! Staying invested (and rebalancing during panics) beat 90% of real-world retail investors.`
                                : `Emotion cost you <strong>${fmtMoney(Math.abs(gap))}</strong> compared to a simple robot that ignored TV headlines and kept investing every year. Notice how the biggest rebound years happened right after the scariest crashes!`}
                        </div>` : ''}
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(inp => {
            inp.addEventListener('input', () => {
                local[inp.dataset.bind] = Number(inp.value);
                if (local.stockPct + local.bondPct > 100) local.bondPct = 100 - local.stockPct;
                render();
            });
        });
        root.querySelectorAll('[data-scen]').forEach(btn => {
            btn.addEventListener('click', () => { local.scenarioKey = btn.dataset.scen; resetSim(); render(); });
        });
        root.querySelector('[data-act="reset"]')?.addEventListener('click', () => { resetSim(); render(); });
        root.querySelectorAll('[data-play]').forEach(btn => {
            btn.addEventListener('click', () => { advanceYear(btn.dataset.play); render(); });
        });
        root.querySelector('[data-act="auto5"]')?.addEventListener('click', () => {
            for (let i = 0; i < 5; i++) advanceYear('hold');
            render();
        });
    }

    render();
}
