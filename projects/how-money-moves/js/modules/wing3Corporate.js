import { fmtMoney, fmtExactMoney, fmtPct, buildLineChartSvg, escapeHtml } from '../utils/financeMath.js';

// -----------------------------------------------------------------------------
// MODULE 07: THE THREE-STATEMENT X-RAY (RoastCraft Coffee Co.)
// -----------------------------------------------------------------------------
export function mountThreeStatements(root, appState, onRegisterScenario) {
    function initialBooks() {
        return {
            // Income Statement (Quarter-to-Date)
            revenue: 0,
            cogs: 0,
            opex: 0,
            depreciation: 0,
            // Balance Sheet
            cash: 50000,
            receivables: 0,
            inventory: 40000,
            equipment: 60000, // net PP&E
            debt: 30000,
            paidInCapital: 120000,
            dividendsPaid: 0,
            // Cash Flow Statement
            cfo: 0,
            cfi: 0,
            cff: 0,
            // UI state
            changed: [],
            log: 'Starting Day 1 with $50,000 Bank Cash, $40,000 Coffee Beans Inventory, $60,000 Roasters, and $30,000 Bank Loan. Click any business event below!'
        };
    }

    let b = initialBooks();

    function applyEvent(id) {
        if (id === 'credit-sale') {
            if (b.inventory < 35000) { b.inventory += 35000; b.cash -= 35000; b.cfo -= 35000; }
            b.revenue += 100000;
            b.cogs += 35000;
            b.inventory -= 35000;
            b.receivables += 100000;
            b.changed = ['revenue', 'cogs', 'netIncome', 'receivables', 'inventory', 'retained'];
            b.log = 'SOLD $100k ON 90-DAY CREDIT: Income Statement jumped +$65k profit immediately, yet Bank Cash changed by $0! That $100k sits in Accounts Receivable (IOUs).';
        } else if (id === 'collect-ar') {
            const amt = Math.min(b.receivables, 60000);
            if (amt <= 0) {
                b.changed = [];
                b.log = 'No Accounts Receivable left to collect! Book a credit sale first.';
                return;
            }
            b.receivables -= amt;
            b.cash += amt;
            b.cfo += amt;
            b.changed = ['cash', 'receivables', 'cfo'];
            b.log = `COLLECTED ${fmtExactMoney(amt)} FROM CUSTOMERS: Bank Cash rose +${fmtExactMoney(amt)} and Operating Cash Flow improved, while Income Statement Profit stayed untouched (profit was already booked at sale).`;
        } else if (id === 'buy-inv') {
            b.cash -= 45000;
            b.inventory += 45000;
            b.cfo -= 45000;
            b.changed = ['cash', 'inventory', 'cfo'];
            b.log = 'BOUGHT $45k COFFEE BEANS (CASH): Bank Cash dropped -$45k right away, yet Income Statement Profit changed by $0 — inventory only becomes an expense when you actually sell it!';
        } else if (id === 'buy-capex') {
            b.cash -= 60000;
            b.equipment += 60000;
            b.cfi -= 60000;
            b.changed = ['cash', 'equipment', 'cfi'];
            b.log = 'BOUGHT $60k ROASTER MACHINE (CapEx): -$60k left the bank under Investing Cash Flow, but Net Income stayed $0 unchanged! Instead, the machine goes onto the Balance Sheet and depreciates gradually.';
        } else if (id === 'payroll') {
            b.opex += 25000;
            b.cash -= 25000;
            b.cfo -= 25000;
            b.changed = ['opex', 'netIncome', 'cash', 'cfo', 'retained'];
            b.log = 'PAID $25k PAYROLL & RENT: Hits BOTH the Income Statement (-$25k profit) AND Bank Cash (-$25k Operating Cash Flow) simultaneously.';
        } else if (id === 'depreciate') {
            const dep = Math.min(b.equipment, 10000);
            b.depreciation += dep;
            b.equipment -= dep;
            b.changed = ['depreciation', 'netIncome', 'equipment', 'retained'];
            b.log = 'RECORDED $10k EQUIPMENT DEPRECIATION: Accounting Profit dropped -$10k, yet $0 left the bank account! That is why Depreciation is added back on the Cash Flow Statement.';
        } else if (id === 'borrow') {
            b.cash += 50000;
            b.debt += 50000;
            b.cff += 50000;
            b.changed = ['cash', 'debt', 'cff'];
            b.log = 'BORROWED $50k BANK LOAN: Cash jumped +$50k (Financing Cash Flow) and Liabilities rose +$50k — zero impact on Revenue or Profit.';
        } else if (id === 'dividend') {
            b.cash -= 15000;
            b.dividendsPaid += 15000;
            b.cff -= 15000;
            b.changed = ['cash', 'retained', 'cff'];
            b.log = 'PAID $15k OWNER DIVIDEND: Reduces Bank Cash and Owner Equity via Financing Cash Flow — NOT an expense on the Income Statement.';
        }
    }

    onRegisterScenario((key) => {
        b = initialBooks();
        if (key === 'profitable-bankruptcy') {
            applyEvent('credit-sale');
            applyEvent('buy-inv');
            applyEvent('payroll');
            b.log = 'PROFITABLE BANKRUPTCY TRAP LOADED: Look at the two headlines — Net Income is a booming +$40,000 Profit, yet Bank Cash crashed to -$20,000 (OVERDRAWN)! Growth ate all the cash before customers paid.';
        } else if (key === 'healthy-quarter') {
            applyEvent('credit-sale');
            applyEvent('collect-ar');
            applyEvent('payroll');
            applyEvent('depreciate');
            b.log = 'HEALTHY CASH-COLLECTING QUARTER: Collecting customer IOUs kept Bank Cash strong (+$85,000) while non-cash Depreciation lowered taxable accounting profit.';
        }
        render();
    });

    function render() {
        const netIncome = b.revenue - b.cogs - b.opex - b.depreciation;
        const retainedEarnings = netIncome - b.dividendsPaid;
        const totalAssets = b.cash + b.receivables + b.inventory + b.equipment;
        const totalEquity = b.paidInCapital + retainedEarnings;
        const totalLiabEq = b.debt + totalEquity;
        const fcf = b.cfo + b.cfi; // cfi is negative for CapEx
        const fl = (k) => b.changed.includes(k) ? 'is-flash' : '';

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>RoastCraft Coffee Co. — Live 3-Statement Simulator</h3>
                    <div class="ftm-preset-row">
                        <button type="button" class="ftm-preset-btn" data-quick="trap">Demo: "Profitable Bankruptcy"</button>
                        <button type="button" class="ftm-preset-btn" data-quick="reset">Reset Day 1</button>
                    </div>
                </div>

                <div class="ftm-action-grid">
                    <button type="button" class="ftm-action-btn" data-ev="credit-sale"><strong>1. Sell $100k on 90-Day Credit</strong><span>Costs $35k beans; customer pays later</span></button>
                    <button type="button" class="ftm-action-btn" data-ev="collect-ar"><strong>2. Collect $60k Customer Cash</strong><span>Turns IOU receivables into real cash</span></button>
                    <button type="button" class="ftm-action-btn" data-ev="buy-inv"><strong>3. Buy $45k Coffee Beans (Cash)</strong><span>Stock up inventory upfront</span></button>
                    <button type="button" class="ftm-action-btn" data-ev="buy-capex"><strong>4. Buy $60k Roaster Machine</strong><span>Capital expenditure (CapEx)</span></button>
                    <button type="button" class="ftm-action-btn" data-ev="payroll"><strong>5. Pay $25k Payroll &amp; Rent</strong><span>Immediate cash operating cost</span></button>
                    <button type="button" class="ftm-action-btn" data-ev="depreciate"><strong>6. Record $10k Depreciation</strong><span>Non-cash equipment wear &amp; tear</span></button>
                    <button type="button" class="ftm-action-btn" data-ev="borrow"><strong>7. Borrow $50k Bank Loan</strong><span>Adds cash &amp; debt liability</span></button>
                    <button type="button" class="ftm-action-btn" data-ev="dividend"><strong>8. Pay $15k Owner Dividend</strong><span>Cash distribution to shareholders</span></button>
                </div>

                <div class="ftm-verdict-box ${b.cash < 0 ? 'is-danger' : 'is-good'}" style="margin-top:0;margin-bottom:1rem;">
                    <strong>What Just Happened:</strong> ${escapeHtml(b.log)}
                </div>

                <div class="ftm-kpi-grid">
                    <div class="ftm-kpi ${netIncome >= 0 ? 'is-good' : 'is-danger'}">
                        <div class="ftm-kpi-label">Accounting Profit (Net Income)</div>
                        <div class="ftm-kpi-val">${fmtExactMoney(netIncome)}</div>
                        <div class="ftm-kpi-sub">What headlines report</div>
                    </div>
                    <div class="ftm-kpi ${b.cash < 0 ? 'is-danger' : 'is-accent'}">
                        <div class="ftm-kpi-label">Actual Bank Cash</div>
                        <div class="ftm-kpi-val">${fmtExactMoney(b.cash)}</div>
                        <div class="ftm-kpi-sub">${b.cash < 0 ? 'INSOLVENT — Cannot make payroll!' : 'Real spendable cash'}</div>
                    </div>
                    <div class="ftm-kpi ${fcf >= 0 ? 'is-good' : 'is-warn'}">
                        <div class="ftm-kpi-label">Free Cash Flow (FCF)</div>
                        <div class="ftm-kpi-val">${fmtExactMoney(fcf)}</div>
                        <div class="ftm-kpi-sub">Operating CF minus CapEx</div>
                    </div>
                    <div class="ftm-kpi">
                        <div class="ftm-kpi-label">Balance Sheet Check</div>
                        <div class="ftm-kpi-val">${totalAssets === totalLiabEq ? 'BALANCED ✓' : 'CHECK'}</div>
                        <div class="ftm-kpi-sub">${fmtMoney(totalAssets)} = ${fmtMoney(totalLiabEq)}</div>
                    </div>
                </div>

                <div class="ftm-three-col">
                    <!-- 1. Income Statement -->
                    <div class="ftm-table-wrap">
                        <table class="ftm-table">
                            <thead><tr><th colspan="2">1. Income Statement (Scoreboard)</th></tr></thead>
                            <tbody>
                                <tr class="${fl('revenue')}"><td>Revenue (Sales)</td><td class="is-num">${fmtExactMoney(b.revenue)}</td></tr>
                                <tr class="${fl('cogs')}"><td>Cost of Goods (Beans)</td><td class="is-num">-${fmtExactMoney(b.cogs)}</td></tr>
                                <tr class="${fl('opex')}"><td>Payroll &amp; Rent (OpEx)</td><td class="is-num">-${fmtExactMoney(b.opex)}</td></tr>
                                <tr class="${fl('depreciation')}"><td>Depreciation (Non-Cash)</td><td class="is-num">-${fmtExactMoney(b.depreciation)}</td></tr>
                                <tr class="${fl('netIncome')}"><td><strong>Net Income (Profit)</strong></td><td class="is-num"><strong>${fmtExactMoney(netIncome)}</strong></td></tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- 2. Balance Sheet -->
                    <div class="ftm-table-wrap">
                        <table class="ftm-table">
                            <thead><tr><th colspan="2">2. Balance Sheet (Snapshot)</th></tr></thead>
                            <tbody>
                                <tr class="${fl('cash')}"><td>Bank Cash</td><td class="is-num">${fmtExactMoney(b.cash)}</td></tr>
                                <tr class="${fl('receivables')}"><td>Accounts Receivable (IOUs)</td><td class="is-num">${fmtExactMoney(b.receivables)}</td></tr>
                                <tr class="${fl('inventory')}"><td>Inventory (Beans)</td><td class="is-num">${fmtExactMoney(b.inventory)}</td></tr>
                                <tr class="${fl('equipment')}"><td>Roasters (Equipment)</td><td class="is-num">${fmtExactMoney(b.equipment)}</td></tr>
                                <tr><td><strong>Total Assets</strong></td><td class="is-num"><strong>${fmtExactMoney(totalAssets)}</strong></td></tr>
                                <tr class="${fl('debt')}"><td>Bank Debt (Liabilities)</td><td class="is-num">${fmtExactMoney(b.debt)}</td></tr>
                                <tr class="${fl('retained')}"><td>Owner Equity + Retained</td><td class="is-num">${fmtExactMoney(totalEquity)}</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- 3. Cash Flow Statement -->
                    <div class="ftm-table-wrap">
                        <table class="ftm-table">
                            <thead><tr><th colspan="2">3. Cash Flow Statement (Truth)</th></tr></thead>
                            <tbody>
                                <tr class="${fl('cfo')}"><td>Operating Cash Flow</td><td class="is-num">${fmtExactMoney(b.cfo)}</td></tr>
                                <tr class="${fl('cfi')}"><td>Investing CF (CapEx)</td><td class="is-num">${fmtExactMoney(b.cfi)}</td></tr>
                                <tr class="${fl('cff')}"><td>Financing CF (Loans/Divs)</td><td class="is-num">${fmtExactMoney(b.cff)}</td></tr>
                                <tr><td><strong>Net Cash Change</strong></td><td class="is-num"><strong>${fmtExactMoney(b.cfo + b.cfi + b.cff)}</strong></td></tr>
                                <tr class="${fl('cash')}"><td><strong>Ending Bank Cash</strong></td><td class="is-num"><strong>${fmtExactMoney(b.cash)}</strong></td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('[data-ev]').forEach(btn => btn.addEventListener('click', () => { applyEvent(btn.dataset.ev); render(); }));
        root.querySelector('[data-quick="reset"]')?.addEventListener('click', () => { b = initialBooks(); render(); });
        root.querySelector('[data-quick="trap"]')?.addEventListener('click', () => {
            b = initialBooks();
            applyEvent('credit-sale');
            applyEvent('buy-inv');
            applyEvent('payroll');
            b.log = 'PROFITABLE BANKRUPTCY TRAP: Net Income looks fantastic at +$40,000, yet Bank Cash is -$20,000! Unless a bank extends an emergency credit line, this "profitable" business dies Friday.';
            render();
        });
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 08: WHAT IS ANYTHING WORTH? (DCF & Multiples Valuation Lab)
// -----------------------------------------------------------------------------
export function mountValuationEngine(root, appState, onRegisterScenario) {
    const PRESETS = {
        saas: { name: 'High-Growth Cloud Software', revM: 200, growth: 22, fcfMargin: 20, wacc: 9.5, termGrowth: 3.0, sharesM: 50, mktPrice: 48, investedCapM: 180 },
        utility: { name: 'Steady Electric Utility', revM: 800, growth: 4, fcfMargin: 16, wacc: 7.0, termGrowth: 2.5, sharesM: 80, mktPrice: 36, investedCapM: 1600 },
        grocery: { name: 'Regional Grocery Chain', revM: 1200, growth: 5, fcfMargin: 4.5, wacc: 8.0, termGrowth: 2.2, sharesM: 40, mktPrice: 28, investedCapM: 320 },
        hype: { name: 'Pre-Profit Hype Startup', revM: 80, growth: 35, fcfMargin: 12, wacc: 12.5, termGrowth: 3.0, sharesM: 60, mktPrice: 34, investedCapM: 150 }
    };

    const local = { preset: 'saas', ...PRESETS.saas };

    onRegisterScenario((key) => {
        if (key === 'saas-growth') { Object.assign(local, PRESETS.saas, { preset: 'saas' }); }
        else if (key === 'rate-spike-dcf') { Object.assign(local, PRESETS.saas, { preset: 'saas', wacc: 12.5 }); }
        render();
    });

    function calcDcf(growthPct, waccPct) {
        const g = growthPct / 100;
        const r = Math.max(0.04, waccPct / 100);
        const tg = Math.min(r - 0.015, local.termGrowth / 100);
        let rev = local.revM;
        let pvSum = 0;
        const cashFlows = [];

        for (let y = 1; y <= 10; y++) {
            // Taper high growth smoothly toward terminal growth in years 6-10
            const yrG = y <= 5 ? g : g + ((tg - g) * (y - 5)) / 5;
            rev = rev * (1 + yrG);
            const fcf = rev * (local.fcfMargin / 100);
            const pv = fcf / Math.pow(1 + r, y);
            pvSum += pv;
            cashFlows.push({ y, rev, fcf, pv });
        }
        const fcf10 = cashFlows[9].fcf;
        const terminalVal = (fcf10 * (1 + tg)) / Math.max(0.015, r - tg);
        const pvTerminal = terminalVal / Math.pow(1 + r, 10);
        const totalEvM = pvSum + pvTerminal;
        const fairPrice = totalEvM / Math.max(1, local.sharesM);
        return { totalEvM, pvSum, pvTerminal, fairPrice, cashFlows };
    }

    function render() {
        const dcf = calcDcf(local.growth, local.wacc);
        const fcfYr1 = dcf.cashFlows[0].fcf;
        const roic = (fcfYr1 / Math.max(1, local.investedCapM)) * 100;
        const upsidePct = ((dcf.fairPrice - local.mktPrice) / Math.max(1, local.mktPrice)) * 100;
        const impliedPE = (dcf.totalEvM / Math.max(0.5, fcfYr1));
        const termShare = (dcf.pvTerminal / Math.max(1, dcf.totalEvM)) * 100;

        const chartSvg = buildLineChartSvg({
            seriesList: [
                { label: 'Projected Future Cash Flow ($M)', color: '#9a4a12', dashed: true, values: dcf.cashFlows.map(c => ({ x: c.y, y: c.fcf })) },
                { label: 'Present Value Today ($M)', color: '#0f6b4f', width: 3, values: dcf.cashFlows.map(c => ({ x: c.y, y: c.pv })) }
            ],
            yFormatter: (v) => `$${v.toFixed(0)}M`
        });

        // Boardroom Sensitivity Matrix (WACC vs Growth)
        const sensHtml = appState.depth === 'boardroom' ? `
            <div class="ftm-table-wrap" style="margin-top:0.9rem;">
                <table class="ftm-table">
                    <thead>
                        <tr>
                            <th>Fair Price Sensitivity (WACC &darr; / Growth &rarr;)</th>
                            ${[-5, 0, +5].map(dg => `<th class="is-num">${Math.max(1, local.growth + dg)}% Growth</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${[-1.5, 0, +1.5].map(dw => {
                            const w = Math.max(4.5, local.wacc + dw);
                            return `<tr class="${dw === 0 ? 'is-flash' : ''}">
                                <td><strong>${w.toFixed(1)}% Discount Rate (WACC)</strong></td>
                                ${[-5, 0, +5].map(dg => {
                                    const fp = calcDcf(Math.max(1, local.growth + dg), w).fairPrice;
                                    return `<td class="is-num">$${fp.toFixed(2)}</td>`;
                                }).join('')}
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>` : '';

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>Interactive DCF &amp; Multiples Valuation Lab — ${escapeHtml(local.name)}</h3>
                    <div class="ftm-preset-row">
                        ${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="ftm-preset-btn ${local.preset === k ? 'is-active' : ''}" data-preset="${k}">${p.name}</button>`).join('')}
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>5-Yr Annual Revenue Growth</span><span class="ftm-slider-val">${local.growth}%</span></div>
                            <input type="range" min="1" max="45" step="1" value="${local.growth}" data-bind="growth">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Free Cash Flow Margin</span><span class="ftm-slider-val">${local.fcfMargin}%</span></div>
                            <input type="range" min="2" max="40" step="0.5" value="${local.fcfMargin}" data-bind="fcfMargin">
                            <span class="ftm-slider-hint">Cents of true leftover cash per $1 of sales.</span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Discount Rate / WACC (Risk + Rates)</span><span class="ftm-slider-val">${local.wacc.toFixed(1)}%</span></div>
                            <input type="range" min="5" max="16" step="0.5" value="${local.wacc}" data-bind="wacc">
                            <span class="ftm-slider-hint">Drag this up +2% to see why interest rate hikes crush growth stocks!</span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Current Market Stock Price</span><span class="ftm-slider-val">$${local.mktPrice}</span></div>
                            <input type="range" min="5" max="120" step="1" value="${local.mktPrice}" data-bind="mktPrice">
                        </div>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi is-accent">
                                <div class="ftm-kpi-label">Fair Intrinsic Value / Share</div>
                                <div class="ftm-kpi-val">$${dcf.fairPrice.toFixed(2)}</div>
                                <div class="ftm-kpi-sub">Total Enterprise Value: ${fmtMoney(dcf.totalEvM * 1e6)}</div>
                            </div>
                            <div class="ftm-kpi ${upsidePct >= 15 ? 'is-good' : (upsidePct <= -15 ? 'is-danger' : 'is-warn')}">
                                <div class="ftm-kpi-label">vs. Market Price ($${local.mktPrice})</div>
                                <div class="ftm-kpi-val">${upsidePct >= 0 ? '+' : ''}${upsidePct.toFixed(0)}%</div>
                                <div class="ftm-kpi-sub">${upsidePct >= 15 ? 'Undervalued Margin of Safety' : (upsidePct <= -15 ? 'Priced for Perfection / Overvalued' : 'Roughly Fairly Valued')}</div>
                            </div>
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">Implied Price / FCF</div>
                                <div class="ftm-kpi-val">${impliedPE.toFixed(1)}x</div>
                                <div class="ftm-kpi-sub">${termShare.toFixed(0)}% of value lies past Year 10</div>
                            </div>
                            <div class="ftm-kpi ${roic > local.wacc ? 'is-good' : 'is-danger'}">
                                <div class="ftm-kpi-label">ROIC vs. WACC</div>
                                <div class="ftm-kpi-val">${roic.toFixed(1)}% vs ${local.wacc.toFixed(1)}%</div>
                                <div class="ftm-kpi-sub">${roic > local.wacc ? 'Creating shareholder value ✓' : 'Destroying capital (ROIC < WACC)'}</div>
                            </div>
                        </div>

                        <div class="ftm-chart-box">
                            <div class="ftm-chart-legend">
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#9a4a12;"></span>Raw Future FCF ($M)</span>
                                <span class="ftm-legend-item"><span class="ftm-legend-swatch" style="background:#0f6b4f;"></span>Discounted Present Value Today ($M)</span>
                            </div>
                            ${chartSvg}
                        </div>

                        ${sensHtml}

                        <div class="ftm-verdict-box">
                            <strong>Valuation Insight:</strong> Notice the shrinking gap between the brown dashed line (future promises) and the green solid line (what those dollars are worth today at <strong>${local.wacc.toFixed(1)}%</strong>). Because <strong>${termShare.toFixed(0)}%</strong> of this company's value comes from cash flows after Year 10, small changes in interest rates or long-run growth swing fair value dramatically!
                        </div>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
            const k = b.dataset.preset;
            Object.assign(local, PRESETS[k], { preset: k });
            render();
        }));
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 09: WHO GETS PAID FIRST? (Capital Structure & Exit Waterfall)
// -----------------------------------------------------------------------------
export function mountCapitalStructure(root, appState, onRegisterScenario) {
    const local = {
        exitValueM: 120,
        seniorDebtM: 35,
        unsecuredBondsM: 25,
        vcInvestedM: 40,
        liqPrefMult: 1, // 1x or 2x
        vcOwnershipPct: 35,
        debtRate: 7.5,
        corpTaxRate: 21
    };

    onRegisterScenario((key) => {
        if (key === 'startup-trap') {
            local.exitValueM = 45;
            local.seniorDebtM = 15;
            local.unsecuredBondsM = 10;
            local.vcInvestedM = 40;
            local.liqPrefMult = 1;
        } else if (key === 'homerun-exit') {
            local.exitValueM = 240;
            local.seniorDebtM = 30;
            local.unsecuredBondsM = 20;
            local.vcInvestedM = 40;
            local.liqPrefMult = 1;
        }
        render();
    });

    function render() {
        let pool = local.exitValueM;
        const paidSenior = Math.min(pool, local.seniorDebtM);
        pool -= paidSenior;

        const paidBonds = Math.min(pool, local.unsecuredBondsM);
        pool -= paidBonds;

        // Remaining pool is Equity Value!
        // Preferred VCs choose max(Liquidation Preference, Convert to Common Ownership %)
        const prefClaim = local.vcInvestedM * local.liqPrefMult;
        const asConverted = pool * (local.vcOwnershipPct / 100);
        let paidVC = 0;
        let vcConverted = false;

        if (asConverted > prefClaim) {
            vcConverted = true;
            paidVC = asConverted;
        } else {
            paidVC = Math.min(pool, prefClaim);
        }
        const paidCommon = Math.max(0, pool - paidVC);

        const totalDebt = local.seniorDebtM + local.unsecuredBondsM;
        const annualInterestM = totalDebt * (local.debtRate / 100);
        const taxShieldM = annualInterestM * (local.corpTaxRate / 100);
        const eqWeight = Math.max(0.05, Math.max(0, local.exitValueM - totalDebt) / Math.max(1, local.exitValueM));
        const debtWeight = 1 - eqWeight;
        const costOfEquity = 11.5;
        const afterTaxDebtCost = local.debtRate * (1 - local.corpTaxRate / 100);
        const wacc = eqWeight * costOfEquity + debtWeight * afterTaxDebtCost;

        const rows = [
            { name: '1. Senior Bank Loan (Secured)', claim: local.seniorDebtM, paid: paidSenior, color: '#15803d', note: 'First in line — backed by hard assets' },
            { name: '2. Unsecured Corporate Bonds', claim: local.unsecuredBondsM, paid: paidBonds, color: '#0369a1', note: 'Paid after banks, before all equity' },
            { name: `3. VC Preferred Stock (${local.liqPrefMult}x Pref)`, claim: prefClaim, paid: paidVC, color: '#b45309', note: vcConverted ? `Converted to ${local.vcOwnershipPct}% equity for bigger upside!` : `Took ${local.liqPrefMult}x preference before common` },
            { name: '4. Founders & Employee Common', claim: null, paid: paidCommon, color: '#9a4a12', note: paidCommon <= 0 ? 'WIPED OUT ($0) — nothing left in bucket!' : 'Gets all remaining upside after senior claims' }
        ];
        const maxBar = Math.max(local.exitValueM, 60);

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>Corporate Sale &amp; Bankruptcy Waterfall Simulator</h3>
                    <div class="ftm-preset-row">
                        <button type="button" class="ftm-preset-btn" data-exit="45">Distressed Sale ($45M)</button>
                        <button type="button" class="ftm-preset-btn" data-exit="105">Mediocre Sale ($105M)</button>
                        <button type="button" class="ftm-preset-btn" data-exit="250">Big Exit ($250M)</button>
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Company Sale / Liquidation Value</span><span class="ftm-slider-val">$${local.exitValueM}M</span></div>
                            <input type="range" min="0" max="300" step="5" value="${local.exitValueM}" data-bind="exitValueM">
                            <span class="ftm-slider-hint">Drag down toward $0M to watch seniority protect lenders while wiping out common stock!</span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Senior Bank Debt</span><span class="ftm-slider-val">$${local.seniorDebtM}M</span></div>
                            <input type="range" min="0" max="100" step="5" value="${local.seniorDebtM}" data-bind="seniorDebtM">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Unsecured Bonds</span><span class="ftm-slider-val">$${local.unsecuredBondsM}M</span></div>
                            <input type="range" min="0" max="80" step="5" value="${local.unsecuredBondsM}" data-bind="unsecuredBondsM">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>VC Preferred Capital Raised</span><span class="ftm-slider-val">$${local.vcInvestedM}M (${local.vcOwnershipPct}% stake)</span></div>
                            <input type="range" min="0" max="100" step="5" value="${local.vcInvestedM}" data-bind="vcInvestedM">
                        </div>
                        <div>
                            <div class="ftm-slider-top" style="margin-bottom:0.35rem;"><span>VC Liquidation Preference</span></div>
                            <div class="ftm-seg-group">
                                <button type="button" class="ftm-seg-btn ${local.liqPrefMult === 1 ? 'is-active' : ''}" data-mult="1">Standard 1x Pref</button>
                                <button type="button" class="ftm-seg-btn ${local.liqPrefMult === 2 ? 'is-active' : ''}" data-mult="2">Aggressive 2x Pref</button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi ${paidCommon > 0 ? 'is-good' : 'is-danger'}">
                                <div class="ftm-kpi-label">Founders &amp; Employees Get</div>
                                <div class="ftm-kpi-val">$${paidCommon.toFixed(1)}M</div>
                                <div class="ftm-kpi-sub">${((paidCommon / Math.max(1, local.exitValueM)) * 100).toFixed(0)}% of sale price</div>
                            </div>
                            <div class="ftm-kpi is-warn">
                                <div class="ftm-kpi-label">VC Preferred Gets</div>
                                <div class="ftm-kpi-val">$${paidVC.toFixed(1)}M</div>
                                <div class="ftm-kpi-sub">${local.vcInvestedM > 0 ? `${(paidVC / local.vcInvestedM).toFixed(2)}x return` : 'No VC'}</div>
                            </div>
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">Annual Debt Tax Shield</div>
                                <div class="ftm-kpi-val">$${taxShieldM.toFixed(2)}M/yr</div>
                                <div class="ftm-kpi-sub">Blended WACC: <strong>${wacc.toFixed(2)}%</strong></div>
                            </div>
                        </div>

                        <div class="ftm-mini-card">
                            <h4>Waterfall Payout Cascade ($${local.exitValueM}M Available)</h4>
                            ${rows.map(r => `
                                <div style="margin-bottom:0.75rem;">
                                    <div style="display:flex;justify-content:space-between;font-size:0.83rem;margin-bottom:0.22rem;">
                                        <strong>${r.name}</strong>
                                        <span style="font-family:var(--font-mono);font-weight:700;">$${r.paid.toFixed(1)}M ${r.claim !== null ? `/ $${r.claim}M owed` : ''}</span>
                                    </div>
                                    <div class="ftm-bar-track" style="height:14px;">
                                        <div class="ftm-bar-fill" style="width:${Math.min(100, (r.paid / maxBar) * 100).toFixed(1)}%;background:${r.color};"></div>
                                    </div>
                                    <div class="ftm-muted-sm" style="margin-top:0.15rem;">${r.note}</div>
                                </div>
                            `).join('')}
                        </div>

                        <div class="ftm-verdict-box ${paidCommon <= 0 ? 'is-danger' : 'is-good'}">
                            <strong>${paidCommon <= 0 ? 'Common Equity Wiped Out:' : 'Waterfall Debrief:'}</strong>
                            ${paidCommon <= 0
                                ? `Even though this company sold for <strong>$${local.exitValueM}M</strong>, senior lenders ($${totalDebt}M) and Preferred VCs ($${local.vcInvestedM * local.liqPrefMult}M preference) absorbed every single dollar—leaving employee stock options worth literally <strong>$0</strong>.`
                                : `After paying off $${totalDebt}M in lenders, VC Preferred ${vcConverted ? 'converted to common stock to share in the huge upside' : 'claimed its liquidation preference'}, leaving <strong>$${paidCommon.toFixed(1)}M</strong> for founders and employees. Meanwhile, holding $${totalDebt}M of debt saves the company <strong>$${taxShieldM.toFixed(2)}M/yr</strong> via the Debt Tax Shield!`}
                        </div>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelectorAll('[data-mult]').forEach(b => b.addEventListener('click', () => { local.liqPrefMult = Number(b.dataset.mult); render(); }));
        root.querySelectorAll('[data-exit]').forEach(b => b.addEventListener('click', () => { local.exitValueM = Number(b.dataset.exit); render(); }));
    }

    render();
}
