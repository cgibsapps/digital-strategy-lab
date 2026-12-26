# How Money Moves — Complete Plain-English Project Guide & Step-by-Step User Manual

## 1. What This Project Is (Plain-English Overview)
**How Money Moves** (`/projects/how-money-moves/`) is a 100% client-side, 4-Wing, 12-Module interactive finance masterclass built for `cgibsonlab.com`.

Most finance education fails beginners in one of two ways: it either stays trapped in generic personal-budgeting cliches ("skip lattes"), or it drops you straight into impenetrable Wall Street and MBA jargon. **How Money Moves** bridges the entire stack seamlessly—starting with a $10,000 checking account in Wing 1 and quietly building executive-level financial fluency through Wall Street market plumbing (Wing 2), corporate financial statements and valuation (Wing 3), and national tax systems, central banks, and international capital flows (Wing 4).

**The Core "Aha" Moment:** Every single module pairs a tactile, real-math simulator with a persistent **3-Tier Depth Lens (`Everyday` → `Under the Hood` → `Boardroom`)** at the top of the screen. Flipping the lens transforms the exact same controls from everyday analogies into real Grade-9 math and executive decision frameworks—plus every curated external video includes a **1-Click "Load Video Scenario"** button that sets up the exact case study right in your simulator.

---

## 2. Why It Works (Learning Science, Guardrails & Strategy)
1. **Follow-the-Dollar Progression (4 Altitudes):** Understanding macro headlines (like Fed rate hikes or tariffs) is almost impossible until you understand how bonds price interest rates (Wing 2) and how rising discount rates compress company valuations (Wing 3). Organizing all 12 modules into 4 logical Wings makes the whole economy click as one connected machine.
2. **Active Manipulation Over Passive Reading:** Clicking "Panic Sell to Cash!" during a simulated 2008 crash—and watching yourself lose tens of thousands of dollars to a calm robot—teaches investor psychology faster than 50 pages of textbook text.
3. **Candid, Non-Partisan Math Guardrails:** On controversial topics like taxes and tariffs (Modules 10 & 12), the simulator shows the actual accounting mechanics from every angle—demonstrating *both* how "Buy-Borrow-Die" lets billionaires pay low effective rates *and* how European social-service nations rely heavily on 19%–25% broad VAT taxes alongside top income rates.
4. **Zero-Friction Privacy:** Every profile number, mastered checkmark, and instinct check lives exclusively in your browser's `localStorage` (`hmm_masterclass_state_v1`). Zero logins, zero tracking, zero servers.

---

## 3. How It Works Under the Hood
### File Architecture (`projects/how-money-moves/`)
- `index.html` — Semantic shell containing the sticky top bar, 3-tier Lens switcher, collapsible Shared Baseline Profile bar, 2-tier attached 4-Wing + 3-Module tab navigation, Mastery Map modal, 30-second Tour modal, and live tooltip container.
- `styles.css` — Editorial financial-atlas styling (`Fraunces` serif + `DM Sans` + `JetBrains Mono`) with dynamic per-wing color themes (`data-wing="1..4"`).
- `data/curriculum.js` — Single source of truth for all 4 Wings and 12 Modules (titles, 3-tier copy, formulas, Boardroom executive questions, curated external video lessons with scenario keys, 10-Second BS Detectors, and applied Instinct Checks).
- `data/jargonGlossary.js` & `data/jargonAdditions.json` — 52 plain-English financial terms with *Why It Matters* and *"Think of it like..."* analogies.
- `js/utils/financeMath.js` — Deterministic financial calculation library: multi-year real/nominal compounding with fee/tax/shock modeling, monthly loan amortization, semi-annual bond pricing & Macaulay/Modified Duration, progressive marginal tax bracket calculator, and a zero-dependency responsive SVG multi-line chart generator.
- `js/utils/tooltips.js` — Automatic text-node scanner that wraps known finance terms in dotted-underline hover/tap popovers and syncs with `/assets/lab-jargon-tooltips.js`.
- `js/modules/wing1Personal.js` — Modules 01–03 (*The Idle Cash Leak*, *Debt & Credit Gravity*, *The Panic Simulator*).
- `js/modules/wing2Markets.js` — Modules 04–06 (*Inside the Stock Market*, *The Wall Street Zoo*, *Bonds, Options & Leverage*).
- `js/modules/wing3Corporate.js` — Modules 07–09 (*The Three-Statement X-Ray*, *What Is Anything Worth?*, *Who Gets Paid First?*).
- `js/modules/wing4Macro.js` — Modules 10–12 (*The Tax Engine & Social Contract*, *The Central Bank Cockpit*, *The Global Money Web*).
- `js/main.js` — State controller, URL deep-linking (`?wing=1&module=cash-vs-investing&lens=everyday`), 1-click scenario bus, mastery tracking, and `.md` Cheat Sheet exporter.

---

## 4. Step-by-Step Instructions for Every Segment & Module

### Global Controls (Always Visible at the Top)
1. **Lens Switcher (`Everyday` | `Under the Hood` | `Boardroom`):** Click any button to change explanation depth, reveal executive sensitivity tables, and unlock Boardroom stress-test questions.
2. **Your Baseline Profile Bar:** Click the pill to customize your Annual Income, Starting Cash, Monthly Savings, and Time Horizon, then click **Apply Across Wings**.
3. **4-Wing & 3-Module Tab Bars:** Click any Wing (01–04) to switch altitude, then pick any of its 3 Modules. Completed modules display a green `✓`.
4. **Mastery Map (`0 / 12 Mastered`) & Export Cheat Sheet (`.md`):** Open the full 12-module atlas to jump directly anywhere, or download a personalized Markdown cheat sheet summarizing every formula and BS Detector rule.
5. **Watch → Test → Debrief & Instinct Check (Bottom of Every Module):** Click **Watch Lesson ↗** to open a curated external video, click the companion **Load Scenario** button to recreate its exact math in the live simulator above, and answer the 3-choice **Test Your Instinct** check to mark the module mastered.

### Wing 1 · Your Money & Time
- **Module 01 — The Idle Cash Leak:** Drag Starting Cash, Monthly Contribution, Time Horizon, and Inflation. Toggle **Today's Dollars (Inflation X-Ray)** vs. **Sticker Dollars**, switch tax wrappers (**Roth IRA / 401(k) / Taxable**), and toggle the **Year-3 $6,000 Emergency Shock** to see why emergency buffers prevent forced downturn sales.
- **Module 02 — Debt & Credit Gravity:** Pick a loan preset (*Credit Card 24.9%*, *Auto*, *Student*, *Mortgage*) or customize Balance, APR, Required Payment, Extra Cash, and Alternative Return. Compare **Strategy A (Crush Debt First)** vs. **Strategy B (Pay Minimum + Invest Extra)** over the full payoff horizon.
- **Module 03 — The Panic Simulator:** Choose a 20-year crisis sequence and set your Stock/Bond/Cash allocation. Advance year by year using **Hold Steady**, **Panic Sell to Cash!**, or **Rebalance & Buy the Dip**, then compare your ending wealth against the Calm Buy-and-Hold Robot.

### Wing 2 · Wall Street Plumbing
- **Module 04 — Inside the Stock Market:** Choose Buy/Sell and Market/Limit orders for *Apex Robotics (APX)*, pick share size, and click **Submit Order** to watch live Bids and Asks move. Fire **Earnings Beat**, **Exec Exit**, or **4-for-1 Stock Split** buttons to see how splits change share price without changing Market Cap.
- **Module 05 — The Wall Street Zoo:** Adjust broad market return, hedge fund gross alpha, management fee, and profit carry ("2-and-20") across $1M to see exactly what share of profits managers keep vs. investors. Below, drag the **Short Squeeze** slider from `-100%` to `+400%` to witness uncapped short-selling loss.
- **Module 06 — Bonds, Options & Leverage:** Three coupled labs: (1) Drag Market Interest Rate to watch 2-yr, 10-yr, and 30-yr bond prices move in reverse via Duration; (2) Toggle Call vs. Put options and slide Expiration Price to trace the break-even curve; (3) Dial Margin Leverage (1x–10x) and Market Drop to locate the exact forced liquidation wipeout point.

### Wing 3 · The Boardroom Engine
- **Module 07 — The Three-Statement X-Ray:** Click any of the 8 real business actions for *RoastCraft Coffee Co.* and watch the yellow highlight flash across all three interlocking statements simultaneously. Click **Demo: "Profitable Bankruptcy"** to see how booking credit sales while paying cash for inventory and payroll creates `+$40k` accounting profit alongside `-$20k` bank cash.
- **Module 08 — What Is Anything Worth?:** Switch between 4 company archetypes (*Cloud Software*, *Utility*, *Grocery*, *Hype Startup*) and drag Growth, Free Cash Flow Margin, and Discount Rate (`WACC`). Watch Present Value shrink on far-future cash flows, compare ROIC vs. WACC, and switch to **Boardroom Lens** to unlock the live 3×3 Sensitivity Matrix.
- **Module 09 — Who Gets Paid First?:** Drag **Company Sale / Liquidation Value** from `$0M` to `$300M` and toggle Standard `1x` vs. Aggressive `2x` VC Liquidation Preference to watch Senior Bank Loans, Unsecured Bonds, Preferred Equity, and Founder/Employee Common Stock fill in strict legal priority.

### Wing 4 · Nations & Global Flows
- **Module 10 — The Tax Engine & Social Contract:** Switch between **(1) Wage Earner vs. Billionaire X-Ray** (inspecting stacked marginal brackets + testing 4 real tax reforms on a $10B Buy-Borrow-Die founder) and **(2) Nations & Social Services Builder** (comparing US, Denmark, Germany, and Singapore across Tax-to-GDP, VAT, Corporate Tax, and family out-of-pocket healthcare/college/childcare costs).
- **Module 11 — The Central Bank Cockpit:** Pick a crisis mission (*2022 Inflation Surge*, *2008 Credit Freeze*, *1970s Stagflation Trap*), set the **Federal Funds Rate** and **QE/QT Stance** each quarter, and click **Advance 1 Quarter** across 8 quarters while tracking Inflation, Unemployment, 30-Yr Mortgage Rates, and Yield Curve Inversions.
- **Module 12 — The Global Money Web:** Adjust US Interest Rate Advantage, US Import Tariffs, Surprise Bank of Japan Rate Hikes, and Global Risk-Off Panic to trace real-time currency shifts (`DXY`, `EUR/USD`, `USD/JPY`), household tariff costs, Trade Deficit ↔ Capital Inflow recycling, Carry Trade unwind alerts, and Emerging Market USD debt stress.

---

## 5. Key Jargon Decoded
Hover or tap any dotted-underline term inside the app to read all 52 plain-English entries (including *Inflation, Real Return, HYSA, APR, Amortization, Volatility, Sequence-of-Returns Risk, Market Cap, Bid-Ask Spread, 2-and-20, Short Selling, Duration, Margin Call, Accounts Receivable, Free Cash Flow, DCF, WACC, ROIC, Liquidation Preference, Buy-Borrow-Die, Stepped-Up Basis, VAT, Quantitative Easing, Yield Curve, Tariff, Carry Trade,* and *Reserve Currency*).
