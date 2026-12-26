import { fmtMoney, fmtExactMoney, fmtPct, priceBond, buildLineChartSvg, escapeHtml } from '../utils/financeMath.js';

// -----------------------------------------------------------------------------
// MODULE 04: INSIDE THE STOCK MARKET (Live Order Book + Share Price Illusion)
// -----------------------------------------------------------------------------
export function mountStockMarket(root, appState, onRegisterScenario) {
    const local = {
        midPrice: 100.00,
        sharesOutM: 200, // 200M shares -> $20B Market Cap
        asks: [
            { price: 100.10, qty: 400 },
            { price: 100.25, qty: 650 },
            { price: 100.50, qty: 900 },
            { price: 100.90, qty: 1200 },
            { price: 101.50, qty: 1500 }
        ],
        bids: [
            { price: 99.90, qty: 450 },
            { price: 99.75, qty: 700 },
            { price: 99.50, qty: 850 },
            { price: 99.10, qty: 1100 },
            { price: 98.50, qty: 1600 }
        ],
        orderType: 'market', // 'market' | 'limit'
        orderSide: 'buy',
        orderQty: 800,
        limitPrice: 99.95,
        lastTape: 'Exchange open for Apex Robotics (APX). Submit an order or fire a news headline to watch real-time price discovery.',
        priceHistory: [{ x: 0, y: 100.00 }],
        tick: 0
    };

    function rebuildBookAround(p) {
        local.midPrice = Math.max(10, Number(p.toFixed(2)));
        local.asks = [0.10, 0.25, 0.50, 0.90, 1.50].map((d, i) => ({
            price: Number((local.midPrice + d).toFixed(2)),
            qty: 400 + i * 260
        }));
        local.bids = [0.10, 0.25, 0.50, 0.90, 1.50].map((d, i) => ({
            price: Number(Math.max(1, local.midPrice - d).toFixed(2)),
            qty: 450 + i * 250
        }));
    }

    function executeOrder() {
        const qty = Math.max(50, Math.min(4000, Number(local.orderQty) || 500));
        local.tick++;
        if (local.orderType === 'market') {
            const book = local.orderSide === 'buy' ? local.asks : local.bids;
            let rem = qty;
            let cost = 0;
            let filled = 0;
            let lastPrice = local.midPrice;

            for (const lvl of book) {
                if (rem <= 0) break;
                const take = Math.min(rem, lvl.qty);
                cost += take * lvl.price;
                filled += take;
                lvl.qty -= take;
                rem -= take;
                lastPrice = lvl.price;
            }
            // Refill exhausted levels slightly shifted
            const avgFill = filled > 0 ? cost / filled : local.midPrice;
            const slippage = local.orderSide === 'buy' ? avgFill - local.midPrice : local.midPrice - avgFill;
            rebuildBookAround(lastPrice);
            local.priceHistory.push({ x: local.tick, y: local.midPrice });
            local.lastTape = `MARKET ${local.orderSide.toUpperCase()} ${filled.toLocaleString()} shares filled @ avg $${avgFill.toFixed(2)} (Slippage: $${Math.max(0, slippage).toFixed(2)}/sh). New last price: $${local.midPrice.toFixed(2)}.`;
        } else {
            const lp = Number(local.limitPrice);
            const bestAsk = local.asks[0].price;
            const bestBid = local.bids[0].price;
            if (local.orderSide === 'buy' && lp >= bestAsk) {
                local.lastTape = `LIMIT BUY at $${lp.toFixed(2)} crossed the Ask ($${bestAsk.toFixed(2)}) — filled immediately at $${bestAsk.toFixed(2)} with $0 unwanted slippage!`;
                rebuildBookAround(bestAsk);
            } else if (local.orderSide === 'sell' && lp <= bestBid) {
                local.lastTape = `LIMIT SELL at $${lp.toFixed(2)} met the Bid ($${bestBid.toFixed(2)}) — filled cleanly at $${bestBid.toFixed(2)}!`;
                rebuildBookAround(bestBid);
            } else {
                const targetBook = local.orderSide === 'buy' ? local.bids : local.asks;
                targetBook.push({ price: Number(lp.toFixed(2)), qty });
                targetBook.sort((a, b) => local.orderSide === 'buy' ? b.price - a.price : a.price - b.price);
                if (targetBook.length > 6) targetBook.pop();
                local.lastTape = `LIMIT ${local.orderSide.toUpperCase()} ${qty.toLocaleString()} shares @ $${lp.toFixed(2)} is now resting on the order book — waiting for a counterparty without moving the market!`;
            }
            local.priceHistory.push({ x: local.tick, y: local.midPrice });
        }
    }

    function applyShock(kind) {
        local.tick++;
        if (kind === 'beat') {
            rebuildBookAround(local.midPrice * 1.12);
            local.lastTape = `HEADLINE: Earnings Beat +24%! Sellers instantly yanked cheap Ask orders higher — price gapped up to $${local.midPrice.toFixed(2)} before retail traders could react.`;
        } else if (kind === 'scandal') {
            rebuildBookAround(local.midPrice * 0.84);
            local.lastTape = `HEADLINE: CFO Resigns Unexpectedly! Buyers pulled Bids downward — market price gapped down -16% to $${local.midPrice.toFixed(2)}.`;
        } else if (kind === 'split') {
            local.sharesOutM *= 4;
            rebuildBookAround(local.midPrice / 4);
            local.lastTape = `4-FOR-1 STOCK SPLIT: Share price cut to $${local.midPrice.toFixed(2)}, share count quadrupled to ${local.sharesOutM}M — notice total Market Cap stayed 100% IDENTICAL!`;
        }
        local.priceHistory.push({ x: local.tick, y: local.midPrice });
    }

    onRegisterScenario((key) => {
        if (key === 'big-market-buy') {
            local.orderType = 'market';
            local.orderSide = 'buy';
            local.orderQty = 2400;
            executeOrder();
        } else if (key === 'earnings-beat') {
            applyShock('beat');
        }
        render();
    });

    function render() {
        const bestBid = local.bids[0]?.price || local.midPrice;
        const bestAsk = local.asks[0]?.price || local.midPrice;
        const spread = Math.max(0.01, bestAsk - bestBid);
        const marketCap = local.midPrice * local.sharesOutM * 1e6;
        const maxQty = Math.max(...local.asks.map(a => a.qty), ...local.bids.map(b => b.qty), 100);

        const chartSvg = buildLineChartSvg({
            seriesList: [{ label: 'APX Last Price', color: '#1d4ed8', width: 2.8, values: local.priceHistory }],
            yFormatter: (v) => `$${v.toFixed(1)}`,
            xFormatter: (v) => `T${v}`
        });

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>Live Exchange Order Book — Apex Robotics (APX)</h3>
                    <div class="ftm-preset-row">
                        <button type="button" class="ftm-preset-btn" data-shock="beat">News: Earnings Beat (+12%)</button>
                        <button type="button" class="ftm-preset-btn" data-shock="scandal">News: Exec Exit (-16%)</button>
                        <button type="button" class="ftm-preset-btn" data-shock="split">4-for-1 Stock Split</button>
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div>
                            <div class="ftm-slider-top" style="margin-bottom:0.35rem;"><span>Order Side</span></div>
                            <div class="ftm-seg-group">
                                <button type="button" class="ftm-seg-btn ${local.orderSide === 'buy' ? 'is-active' : ''}" data-side="buy">BUY Shares</button>
                                <button type="button" class="ftm-seg-btn ${local.orderSide === 'sell' ? 'is-active' : ''}" data-side="sell">SELL Shares</button>
                            </div>
                        </div>

                        <div>
                            <div class="ftm-slider-top" style="margin-bottom:0.35rem;"><span>Order Type</span></div>
                            <div class="ftm-seg-group">
                                <button type="button" class="ftm-seg-btn ${local.orderType === 'market' ? 'is-active' : ''}" data-otype="market">Market (Instant)</button>
                                <button type="button" class="ftm-seg-btn ${local.orderType === 'limit' ? 'is-active' : ''}" data-otype="limit">Limit (Set Price)</button>
                            </div>
                        </div>

                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Order Size (Shares)</span><span class="ftm-slider-val">${local.orderQty.toLocaleString()} sh</span></div>
                            <input type="range" min="100" max="3000" step="100" value="${local.orderQty}" data-bind="orderQty">
                            <span class="ftm-slider-hint">Large market orders chew through multiple price tiers (slippage).</span>
                        </div>

                        ${local.orderType === 'limit' ? `
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Your Limit Price</span><span class="ftm-slider-val">$${Number(local.limitPrice).toFixed(2)}</span></div>
                            <input type="range" min="${Math.max(1, (local.midPrice - 3).toFixed(1))}" max="${(local.midPrice + 3).toFixed(1)}" step="0.05" value="${local.limitPrice}" data-bind="limitPrice">
                        </div>` : ''}

                        <button type="button" class="ftm-btn is-primary" id="m04SubmitOrder">Submit ${local.orderType.toUpperCase()} ${local.orderSide.toUpperCase()} Order</button>

                        <div class="ftm-mini-card" style="margin-top:0.4rem;">
                            <h4>Share Price Illusion Check</h4>
                            <p class="ftm-muted-sm" style="margin:0;">
                                <strong>APX:</strong> $${local.midPrice.toFixed(2)} &times; ${local.sharesOutM}M shares = <strong>${fmtMoney(marketCap)} Market Cap</strong>.<br>
                                <strong>Compare:</strong> A rival at <strong>$400/sh</strong> with only 25M shares is only worth <strong>$10.00B</strong>—half the size despite a higher sticker price!
                            </p>
                        </div>
                    </div>

                    <div>
                        <div class="ftm-kpi-grid">
                            <div class="ftm-kpi is-accent">
                                <div class="ftm-kpi-label">Last Trade Price</div>
                                <div class="ftm-kpi-val">$${local.midPrice.toFixed(2)}</div>
                                <div class="ftm-kpi-sub">Total Shares: ${local.sharesOutM}M</div>
                            </div>
                            <div class="ftm-kpi">
                                <div class="ftm-kpi-label">Total Market Cap</div>
                                <div class="ftm-kpi-val">${fmtMoney(marketCap)}</div>
                                <div class="ftm-kpi-sub">Price &times; Shares Outstanding</div>
                            </div>
                            <div class="ftm-kpi is-warn">
                                <div class="ftm-kpi-label">Bid-Ask Spread</div>
                                <div class="ftm-kpi-val">$${spread.toFixed(2)}</div>
                                <div class="ftm-kpi-sub">${((spread / local.midPrice) * 100).toFixed(2)}% hidden trading cost</div>
                            </div>
                        </div>

                        <div class="ftm-book-grid">
                            <div class="ftm-mini-card">
                                <h4 style="color:#15803d;">BUYERS (Bids)</h4>
                                ${local.bids.map(b => `
                                    <div class="ftm-book-row is-bid">
                                        <strong>$${b.price.toFixed(2)}</strong>
                                        <div class="ftm-bar-track" style="height:10px;"><div class="ftm-bar-fill" style="width:${(b.qty / maxQty * 100).toFixed(0)}%;background:#15803d;"></div></div>
                                        <span style="text-align:right;">${b.qty} sh</span>
                                    </div>`).join('')}
                            </div>
                            <div class="ftm-mini-card">
                                <h4 style="color:#b91c1c;">SELLERS (Asks)</h4>
                                ${local.asks.map(a => `
                                    <div class="ftm-book-row is-ask">
                                        <strong>$${a.price.toFixed(2)}</strong>
                                        <div class="ftm-bar-track" style="height:10px;"><div class="ftm-bar-fill" style="width:${(a.qty / maxQty * 100).toFixed(0)}%;background:#b91c1c;"></div></div>
                                        <span style="text-align:right;">${a.qty} sh</span>
                                    </div>`).join('')}
                            </div>
                        </div>

                        <div class="ftm-chart-box" style="margin-top:0.85rem;">${chartSvg}</div>

                        <div class="ftm-verdict-box">
                            <strong>Exchange Tape:</strong> ${escapeHtml(local.lastTape)}
                        </div>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('[data-side]').forEach(b => b.addEventListener('click', () => { local.orderSide = b.dataset.side; render(); }));
        root.querySelectorAll('[data-otype]').forEach(b => b.addEventListener('click', () => {
            local.orderType = b.dataset.otype;
            local.limitPrice = Number((local.orderSide === 'buy' ? local.midPrice - 0.15 : local.midPrice + 0.15).toFixed(2));
            render();
        }));
        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelector('#m04SubmitOrder')?.addEventListener('click', () => { executeOrder(); render(); });
        root.querySelectorAll('[data-shock]').forEach(b => b.addEventListener('click', () => { applyShock(b.dataset.shock); render(); }));
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 05: THE WALL STREET ZOO (ETFs vs Hedge Funds vs PE vs VC + Short Squeeze)
// -----------------------------------------------------------------------------
export function mountWallStreetZoo(root, appState, onRegisterScenario) {
    const local = {
        capital: 1000000,
        marketReturn: 10, // % annual
        hfAlpha: 3.0,     // gross skill before fees
        hfMgmtFee: 2.0,
        hfPerfFee: 20,
        years: 10,
        shortMovePct: 40 // % stock price move for short squeeze toy
    };

    onRegisterScenario((key) => {
        if (key === 'crash-arena') {
            local.marketReturn = -18;
            local.hfAlpha = 14; // Hedged long/short cushions crash
            local.years = 3;
        } else if (key === 'short-squeeze') {
            local.shortMovePct = 250;
        }
        render();
    });

    function runFund(grossAnnual, mgmtPct, perfPct, years) {
        let bal = local.capital;
        let fees = 0;
        let hwm = bal; // High-water mark
        for (let y = 0; y < years; y++) {
            const mgmt = bal * (mgmtPct / 100);
            bal -= mgmt;
            fees += mgmt;
            bal = bal * (1 + grossAnnual / 100);
            if (perfPct > 0 && bal > hwm) {
                const carry = (bal - hwm) * (perfPct / 100);
                bal -= carry;
                fees += carry;
                hwm = bal;
            }
        }
        return { endBal: Math.max(0, bal), fees, netGain: bal - local.capital };
    }

    function render() {
        const etf = runFund(local.marketReturn, 0.03, 0, local.years);
        const mutual = runFund(local.marketReturn + 0.4, 0.90, 0, local.years);
        // Hedge fund is hedged (0.55 beta to market) + gross alpha
        const hfGross = local.marketReturn * 0.55 + local.hfAlpha;
        const hf = runFund(hfGross, local.hfMgmtFee, local.hfPerfFee, local.years);
        // Private Equity: leveraged ~1.35x return on positive cycles, 2-and-20
        const peGross = local.marketReturn >= 0 ? local.marketReturn * 1.35 + 2 : local.marketReturn * 1.4;
        const pe = runFund(peGross, 2.0, 20, local.years);

        const maxVal = Math.max(etf.endBal, mutual.endBal, hf.endBal, pe.endBal, local.capital);

        // Short Squeeze Math ($10,000 short position at $100/sh = 100 shares)
        const shortEntry = 10000;
        const newStockVal = shortEntry * (1 + local.shortMovePct / 100);
        const shortPL = shortEntry - newStockVal; // Gain if stock drops, uncapped loss if stock rises!

        root.innerHTML = `
            <div class="ftm-sim-card">
                <div class="ftm-sim-head">
                    <h3>The $1,000,000 Wall Street Fee &amp; Strategy Arena (${local.years}-Year Run)</h3>
                    <div class="ftm-preset-row">
                        <button type="button" class="ftm-preset-btn" data-mp="12">Bull Market (+12%/yr)</button>
                        <button type="button" class="ftm-preset-btn" data-mp="3">Flat / Choppy (+3%/yr)</button>
                        <button type="button" class="ftm-preset-btn" data-mp="-18">Crash Cycle (-18%/yr)</button>
                    </div>
                </div>

                <div class="ftm-two-col">
                    <div class="ftm-controls-panel">
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Broad Stock Market Return</span><span class="ftm-slider-val">${local.marketReturn >= 0 ? '+' : ''}${local.marketReturn}%/yr</span></div>
                            <input type="range" min="-25" max="18" step="1" value="${local.marketReturn}" data-bind="marketReturn">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Hedge Fund Gross Skill (Alpha)</span><span class="ftm-slider-val">+${local.hfAlpha.toFixed(1)}%/yr</span></div>
                            <input type="range" min="-2" max="15" step="0.5" value="${local.hfAlpha}" data-bind="hfAlpha">
                            <span class="ftm-slider-hint">Even top funds rarely sustain &gt;4% gross alpha over a decade.</span>
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Hedge Fund Mgmt Fee</span><span class="ftm-slider-val">${local.hfMgmtFee.toFixed(1)}% / yr</span></div>
                            <input type="range" min="0.5" max="3" step="0.5" value="${local.hfMgmtFee}" data-bind="hfMgmtFee">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Hedge Fund Profit Cut ("Carry")</span><span class="ftm-slider-val">${local.hfPerfFee}%</span></div>
                            <input type="range" min="0" max="30" step="5" value="${local.hfPerfFee}" data-bind="hfPerfFee">
                        </div>
                        <div class="ftm-slider-group">
                            <div class="ftm-slider-top"><span>Time Horizon</span><span class="ftm-slider-val">${local.years} Years</span></div>
                            <input type="range" min="1" max="20" step="1" value="${local.years}" data-bind="years">
                        </div>
                    </div>

                    <div>
                        <div class="ftm-table-wrap">
                            <table class="ftm-table">
                                <thead>
                                    <tr>
                                        <th>Fund Type</th>
                                        <th class="is-num">Fee Model</th>
                                        <th class="is-num">You End With</th>
                                        <th class="is-num">Manager Kept</th>
                                        <th class="is-num">Manager Share of Profit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${[
                                        { name: 'S&P 500 Index ETF', fee: '0.03% / 0%', res: etf, col: '#0f6b4f' },
                                        { name: 'Active Mutual Fund', fee: '0.90% / 0%', res: mutual, col: '#0369a1' },
                                        { name: 'Long/Short Hedge Fund', fee: `${local.hfMgmtFee}% / ${local.hfPerfFee}%`, res: hf, col: '#b45309' },
                                        { name: 'Private Equity (LBO)', fee: '2.0% / 20%', res: pe, col: '#5b21b6' }
                                    ].map(row => {
                                        const totGrossGain = row.res.netGain + row.res.fees;
                                        const share = totGrossGain > 0 ? Math.min(100, (row.res.fees / totGrossGain) * 100) : 100;
                                        return `<tr>
                                            <td><strong style="color:${row.col};">${row.name}</strong></td>
                                            <td class="is-num">${row.fee}</td>
                                            <td class="is-num"><strong>${fmtMoney(row.res.endBal)}</strong></td>
                                            <td class="is-num">${fmtMoney(row.res.fees)}</td>
                                            <td class="is-num">${totGrossGain > 0 ? `${share.toFixed(0)}%` : 'Paid despite loss!'}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>

                        <div style="margin-top:0.95rem;">
                            <div class="ftm-bar-row"><span>Index ETF (Net)</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(etf.endBal / maxVal * 100).toFixed(1)}%;background:#0f6b4f;"></div></div><span class="ftm-bar-num">${fmtMoney(etf.endBal)}</span></div>
                            <div class="ftm-bar-row"><span>Active Mutual Fund</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(mutual.endBal / maxVal * 100).toFixed(1)}%;background:#0369a1;"></div></div><span class="ftm-bar-num">${fmtMoney(mutual.endBal)}</span></div>
                            <div class="ftm-bar-row"><span>Hedge Fund (Net)</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(hf.endBal / maxVal * 100).toFixed(1)}%;background:#b45309;"></div></div><span class="ftm-bar-num">${fmtMoney(hf.endBal)}</span></div>
                            <div class="ftm-bar-row"><span>Private Equity (Net)</span><div class="ftm-bar-track"><div class="ftm-bar-fill" style="width:${(pe.endBal / maxVal * 100).toFixed(1)}%;background:#5b21b6;"></div></div><span class="ftm-bar-num">${fmtMoney(pe.endBal)}</span></div>
                        </div>

                        <!-- Interactive Short Selling & Short Squeeze Lab -->
                        <div class="ftm-mini-card" style="margin-top:0.95rem;">
                            <h4>Bonus Lab: Short Selling &amp; The Short Squeeze Asymmetry ($10,000 Short Bet)</h4>
                            <div class="ftm-slider-group" style="margin-top:0.4rem;">
                                <div class="ftm-slider-top">
                                    <span>Stock Price Move After You Short It</span>
                                    <span class="ftm-slider-val">${local.shortMovePct >= 0 ? '+' : ''}${local.shortMovePct}%</span>
                                </div>
                                <input type="range" min="-100" max="400" step="10" value="${local.shortMovePct}" data-bind="shortMovePct">
                            </div>
                            <div class="ftm-verdict-box ${shortPL >= 0 ? 'is-good' : 'is-danger'}" style="margin-top:0.55rem;">
                                <strong>Your Short P/L: ${shortPL >= 0 ? '+' : ''}${fmtExactMoney(shortPL)}</strong>
                                ${local.shortMovePct < 0
                                    ? ` — The stock dropped ${Math.abs(local.shortMovePct)}%, so you buy shares back cheaper and pocket the difference. Even if it goes bankrupt (-100%), max profit is capped at +$10,000.`
                                    : ` — The stock rallied +${local.shortMovePct}%! Because you MUST buy shares back at $${(100 + local.shortMovePct).toFixed(0)} to return them, your loss (${fmtExactMoney(shortPL)}) can exceed 100% of your bet—forcing panicked short-covering that fuels a <strong>Short Squeeze</strong>!`}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelectorAll('[data-mp]').forEach(b => b.addEventListener('click', () => { local.marketReturn = Number(b.dataset.mp); render(); }));
    }

    render();
}

// -----------------------------------------------------------------------------
// MODULE 06: BONDS, OPTIONS & LEVERAGE
// -----------------------------------------------------------------------------
export function mountBondsOptionsLeverage(root, appState, onRegisterScenario) {
    const local = {
        coupon: 4.5,
        marketYield: 4.5,
        optType: 'call', // 'call' | 'put'
        strike: 100,
        premium: 8,
        expPrice: 115,
        leverage: 3,
        marketDrop: 20
    };

    onRegisterScenario((key) => {
        if (key === 'rate-shock') {
            local.coupon = 2.5;
            local.marketYield = 6.5;
        } else if (key === 'margin-wipeout') {
            local.leverage = 5;
            local.marketDrop = 20;
        }
        render();
    });

    function render() {
        const b2 = priceBond({ face: 1000, couponRate: local.coupon / 100, marketYield: local.marketYield / 100, years: 2 });
        const b10 = priceBond({ face: 1000, couponRate: local.coupon / 100, marketYield: local.marketYield / 100, years: 10 });
        const b30 = priceBond({ face: 1000, couponRate: local.coupon / 100, marketYield: local.marketYield / 100, years: 30 });

        // Option payoff per share
        const intrinsic = local.optType === 'call'
            ? Math.max(0, local.expPrice - local.strike)
            : Math.max(0, local.strike - local.expPrice);
        const optProfitPerShare = intrinsic - local.premium;
        const contractPL = optProfitPerShare * 100; // 1 contract = 100 shares
        const breakeven = local.optType === 'call' ? local.strike + local.premium : local.strike - local.premium;

        // Option Payoff SVG Curve
        const optPoints = [];
        for (let p = 60; p <= 150; p += 5) {
            const intr = local.optType === 'call' ? Math.max(0, p - local.strike) : Math.max(0, local.strike - p);
            optPoints.push({ x: p, y: (intr - local.premium) * 100 });
        }
        const optSvg = buildLineChartSvg({
            seriesList: [{ label: 'Option Contract P/L', color: local.optType === 'call' ? '#0f6b4f' : '#b91c1c', width: 2.8, values: optPoints }],
            xFormatter: (v) => `$${v}`,
            highlightX: local.expPrice,
            height: 200
        });

        // Margin Call Math ($10,000 own equity)
        const ownEquity = 10000;
        const posSize = ownEquity * local.leverage;
        const debt = posSize - ownEquity;
        const newVal = posSize * (1 - local.marketDrop / 100);
        const remEquity = newVal - debt;
        const equityLossPct = ((remEquity - ownEquity) / ownEquity) * 100;
        const wipeoutDrop = 100 / local.leverage;
        const marginCallDrop = ((1 - (0.75 * (local.leverage - 1) / local.leverage)) > 0)
            ? Math.max(2, ((1 - (local.leverage - 1) / (local.leverage * 0.75)) * 100))
            : wipeoutDrop * 0.75;
        const isWiped = remEquity <= 0;
        const isMarginCall = !isWiped && (remEquity / Math.max(1, newVal) < 0.25);

        root.innerHTML = `
            <div class="ftm-three-col" style="margin-bottom:1.15rem;">
                <!-- 1. BOND SEESAW -->
                <div class="ftm-sim-card" style="margin-bottom:0;">
                    <div class="ftm-sim-head" style="margin-bottom:0.75rem;">
                        <h3>1. The Bond Seesaw</h3>
                    </div>
                    <div class="ftm-slider-group">
                        <div class="ftm-slider-top"><span>Your Bond's Fixed Coupon</span><span class="ftm-slider-val">${local.coupon.toFixed(1)}%</span></div>
                        <input type="range" min="1" max="8" step="0.5" value="${local.coupon}" data-bind="coupon">
                    </div>
                    <div class="ftm-slider-group" style="margin-top:0.65rem;">
                        <div class="ftm-slider-top"><span>New Market Interest Rate</span><span class="ftm-slider-val">${local.marketYield.toFixed(1)}%</span></div>
                        <input type="range" min="1" max="10" step="0.5" value="${local.marketYield}" data-bind="marketYield">
                    </div>
                    <div style="margin-top:0.85rem;">
                        ${[
                            { label: '2-Year Bond', res: b2 },
                            { label: '10-Year Bond', res: b10 },
                            { label: '30-Year Bond', res: b30 }
                        ].map(item => `
                            <div class="ftm-kpi ${item.res.pctChange < -0.08 ? 'is-danger' : (item.res.pctChange > 0.05 ? 'is-good' : '')}" style="margin-bottom:0.45rem;">
                                <div class="ftm-kpi-label">${item.label} (Duration ${item.res.modDuration.toFixed(1)}y)</div>
                                <div class="ftm-kpi-val">${fmtExactMoney(item.res.price)} <span style="font-size:0.82rem;">(${item.res.pctChange >= 0 ? '+' : ''}${(item.res.pctChange * 100).toFixed(1)}%)</span></div>
                            </div>
                        `).join('')}
                    </div>
                    <p class="ftm-muted-sm" style="margin:0.4rem 0 0;">Notice how longer bonds swing violently like the far end of a seesaw when rates jump.</p>
                </div>

                <!-- 2. OPTIONS AS INSURANCE VS RESERVATION -->
                <div class="ftm-sim-card" style="margin-bottom:0;">
                    <div class="ftm-sim-head" style="margin-bottom:0.75rem;">
                        <h3>2. Options Payoff Lab</h3>
                    </div>
                    <div class="ftm-seg-group" style="margin-bottom:0.65rem;">
                        <button type="button" class="ftm-seg-btn ${local.optType === 'call' ? 'is-active' : ''}" data-opt="call">Call (Bet Up)</button>
                        <button type="button" class="ftm-seg-btn ${local.optType === 'put' ? 'is-active' : ''}" data-opt="put">Put (Crash Ins.)</button>
                    </div>
                    <div class="ftm-slider-group">
                        <div class="ftm-slider-top"><span>Strike Price</span><span class="ftm-slider-val">$${local.strike}</span></div>
                        <input type="range" min="80" max="125" step="5" value="${local.strike}" data-bind="strike">
                    </div>
                    <div class="ftm-slider-group" style="margin-top:0.5rem;">
                        <div class="ftm-slider-top"><span>Upfront Premium (Cost)</span><span class="ftm-slider-val">$${local.premium}/sh ($${local.premium * 100})</span></div>
                        <input type="range" min="2" max="20" step="1" value="${local.premium}" data-bind="premium">
                    </div>
                    <div class="ftm-slider-group" style="margin-top:0.5rem;">
                        <div class="ftm-slider-top"><span>Stock Price at Expiry</span><span class="ftm-slider-val">$${local.expPrice}</span></div>
                        <input type="range" min="60" max="150" step="5" value="${local.expPrice}" data-bind="expPrice">
                    </div>
                    <div class="ftm-chart-box" style="margin-top:0.65rem;padding:0.45rem;">${optSvg}</div>
                    <div class="ftm-verdict-box ${contractPL >= 0 ? 'is-good' : 'is-warn'}" style="margin-top:0.55rem;padding:0.6rem 0.75rem;">
                        <strong>Contract P/L: ${contractPL >= 0 ? '+' : ''}${fmtExactMoney(contractPL)}</strong><br>
                        <span class="ftm-muted-sm">Break-even: <strong>$${breakeven}</strong> &middot; Max loss capped at -${fmtExactMoney(local.premium * 100)}.</span>
                    </div>
                </div>

                <!-- 3. MARGIN CALL WIPEOUT METER -->
                <div class="ftm-sim-card" style="margin-bottom:0;">
                    <div class="ftm-sim-head" style="margin-bottom:0.75rem;">
                        <h3>3. Margin Wipeout Meter</h3>
                    </div>
                    <p class="ftm-muted-sm" style="margin:0 0 0.65rem;">You put in <strong>$10,000</strong> cash and borrow the rest on margin.</p>
                    <div class="ftm-slider-group">
                        <div class="ftm-slider-top"><span>Leverage Multiplier</span><span class="ftm-slider-val">${local.leverage}x (${fmtMoney(posSize)})</span></div>
                        <input type="range" min="1" max="10" step="1" value="${local.leverage}" data-bind="leverage">
                    </div>
                    <div class="ftm-slider-group" style="margin-top:0.65rem;">
                        <div class="ftm-slider-top"><span>Market Drop</span><span class="ftm-slider-val">-${local.marketDrop}%</span></div>
                        <input type="range" min="0" max="50" step="2" value="${local.marketDrop}" data-bind="marketDrop">
                    </div>
                    <div class="ftm-kpi ${isWiped ? 'is-danger' : (isMarginCall ? 'is-warn' : 'is-good')}" style="margin-top:0.85rem;">
                        <div class="ftm-kpi-label">Your Remaining Equity</div>
                        <div class="ftm-kpi-val">${fmtExactMoney(Math.max(0, remEquity))}</div>
                        <div class="ftm-kpi-sub">Loss on your cash: ${Math.max(-100, equityLossPct).toFixed(0)}% (Debt owed: ${fmtMoney(debt)})</div>
                    </div>
                    <div class="ftm-verdict-box ${isWiped ? 'is-danger' : (isMarginCall ? 'is-warn' : 'is-good')}" style="margin-top:0.65rem;">
                        <strong>${isWiped ? '100% WIPED OUT!' : (isMarginCall ? 'FORCED MARGIN CALL!' : 'Surviving — For Now')}</strong><br>
                        At <strong>${local.leverage}x leverage</strong>, a routine <strong>-${wipeoutDrop.toFixed(0)}% drop</strong> wipes out 100% of your cash (and brokers liquidate you even earlier around 25% maintenance margin!).
                    </div>
                </div>
            </div>
        `;

        root.querySelectorAll('input[data-bind]').forEach(i => i.addEventListener('input', () => { local[i.dataset.bind] = Number(i.value); render(); }));
        root.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => { local.optType = b.dataset.opt; render(); }));
    }

    render();
}
