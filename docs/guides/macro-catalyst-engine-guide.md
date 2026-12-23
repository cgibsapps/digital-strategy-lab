# Macro Catalyst Engine (v1.4) — Complete Architecture, Philosophy & Step-by-Step User Manual

**Private Workbench Route:** `https://cgibsonlab.com/macro-catalyst-engine`  
**Theme:** Daylight Mint-Phosphor Matrix Construct (`#eef8f2` canvas, soft emerald Matrix rain, frosted mint-white surfaces, deep pine-charcoal ink)  
**Security:** Server-side HMAC-SHA256 `HttpOnly` session cookies (`MACRO_ENGINE_PASSWORD`), `noindex, nofollow, noarchive` middleware, unlisted from public Lab pages  
**Operating Cost:** **$0/month** (Cloudflare Pages + optional free `FINNHUB_API_KEY` + optional free `MACRO_KV` namespace)

---

## Table of Contents

1. [What This Project Is — And Why It Works](#1-what-this-project-is--and-why-it-works)
2. [How the Architecture Works Under the Hood](#2-how-the-architecture-works-under-the-hood)
3. [The 7 Switchable Investment Strategies](#3-the-7-switchable-investment-strategies)
4. [Deep Dive: Mode_06 — The Universal "Weather → Oil" Determining-Factor Strategy (Works for ANY Industry)](#4-deep-dive-mode_06--the-universal-weather--oil-determining-factor-strategy-works-for-any-industry)
5. [Deep Dive: Module 06 — The One-Click Automatic 5-Step Sunday Intelligence Chain Report](#5-deep-dive-module-06--the-one-click-automatic-5-step-sunday-intelligence-chain-report)
6. [Step-by-Step Guide to Every Screen, Module & Element](#6-step-by-step-guide-to-every-screen-module--element)
7. [How the Math & Scoring Engine Work](#7-how-the-math--scoring-engine-work)
8. [Your 15-Minute Weekly Intelligence Ritual](#8-your-15-minute-weekly-intelligence-ritual)
9. [Deployment, Cloudflare Secrets, KV Setup & Updating Your Data](#9-deployment-cloudflare-secrets-kv-setup--updating-your-data)

---

## 1. What This Project Is — And Why It Works

Most everyday investors read markets backwards: they hear about a hot sector after it hits the front page, buy when prices are stretched, and panic-sell on the first 15% dip—or they fall in love with a futuristic 2040 technology that runs out of cash in 2028.

**The Macro Catalyst Engine (v1.4)** translates professional macro hedge-fund thinking into an interactive, plain-English personal workbench built around **five core design advantages**:

1. **Separates "Great Company" from "Good Price Today":** Every curated stock gets both a **Strategy Fit Score** (0–100) and **Today's Tactical Entry Score** (0–100) so you never confuse an amazing business with an overheated entry point.
2. **Makes Investment Principle Clashes Visible:** On every ticker card, X-Ray, and 5-Step Report, the **Principle Conflict Resolver** names *which* investing principle is winning right now and *which* principle it is overriding.
3. **Zero Wall Street Jargon Barriers:** Written in conversational plain English (and high-school reading level inside Module 06 reports), with 55+ automatic dotted-green **Jargon Tooltips** you can hover or tap anywhere.
4. **Universal "Weather → Oil" Causal Proxy Thinking for ANY Industry (`Mode_06`):** Generalizes Eduardo Saverin's insight from *The Social Network* beyond energy—automatically identifying the exact forward-looking physical or economic determining factor for **any** industry you pick (16 built-in industries + smart synthesis for any custom topic).
5. **One-Click Automated 5-Step Sunday Intelligence Chain (`Module 06`):** Everywhere in the workbench—top bar, sector cards, ticker cards, X-Ray, and Next-Wave radar—clicking **`[⚡ 5-STEP REPORT]`** automatically executes all 5 steps of the Sunday Intelligence Chain and outputs a complete, printable/downloadable report an average high schooler can understand immediately.

---

## 2. How the Architecture Works Under the Hood

| Layer | Files | Purpose |
| :--- | :--- | :--- |
| **Security & Middleware** | `functions/macro-catalyst-engine/_middleware.js`, `functions/api/_macroAuthHelper.js`, `functions/api/macro-auth.js` | Blocks search engines (`noindex, nofollow`), verifies `MACRO_ENGINE_PASSWORD` in constant time, and issues a signed 14-day `HttpOnly; Secure` cookie. |
| **Live Market & X-Ray APIs** | `functions/api/macro-slate.js`, `functions/api/macro-ticker.js` | Pulls Finnhub free-tier quotes for all 24 watchlist stocks (cached 6h in `MACRO_KV`) and on-demand Any-Ticker X-Ray data—quotes, profile, 16 financials, Wall Street peers, analyst buy/hold/sell ratings, insider sentiment, 30-day news, **USA Spending federal contracts**, and **Senate lobbying filings** (cached 4h per ticker). |
| **Cross-Device Scorecard Sync** | `functions/api/macro-scorecard.js` | Syncs logged predictions, grades, and lessons to `MACRO_KV` + `localStorage`. |
| **Editable Intelligence Data** | `data/strategiesAndPrinciples.js`, `data/sectorsAndTickers.js`, `data/industryCausalEngine.js`, `data/tickerInfluenceGraph.js`, `data/jargonGlossary.js` | Separates all 7 strategies, 24 curated tickers, 16 universal industry blueprints, and 55+ jargon tooltips cleanly from UI code. |
| **Engines & UI Modules** | `js/utils/scoringEngine.js`, `js/utils/chainReportEngine.js`, `js/utils/jargonTooltips.js`, `js/components/*` | Powers instant client-side strategy re-scoring, the Universal Determining-Factor Finder, and the Automated 5-Step Report generator. |

---

## 3. The 7 Switchable Investment Strategies

Clicking any of the 7 buttons in the persistent top **Strategy Switcher Bar** recalculates every score, warning badge, Principle Conflict Resolver, X-Ray verdict, and 5-Step Report instantaneously (**0 API calls**):

| Mode | Name & Philosophy | Typical Payoff Clock | What Changes On Screen |
| :--- | :--- | :--- | :--- |
| **MODE_01** | **Asymmetric Upset Hunter** *(Druckenmiller / Parlay Lens)* | **1–3 Years** | Boosts overlooked catalyst bottlenecks (`MP`, `UUUU`, `LEU`, `POWL`, `VST`, `KTOS`) where 2–3 real triggers can surprise consensus. |
| **MODE_02** | **Fortress Compounder** *(Buffett & Munger)* | **3–7+ Years** | Boosts profitable, wide-moat leaders (`GEV`, `ETN`, `GD`, `BWXT`, `XOM`, `HII`, `POWL`); flags unprofitable/debt-heavy names (`CLF`, `USAR`, `OKLO`). |
| **MODE_03** | **Deep Value & Margin of Safety** *(Graham & Marks)* | **6 Mos – 3 Years** | Boosts modest multiples & deep pullbacks (`XOM`, `HII`, `POWL`, `LNG`, `LEU`, `CLF`, `VST`); tags stretched multiples (`PLTR`, `GEV`, `PWR`). |
| **MODE_04** | **20-Year S-Curve Visionary** *(Perez & Wright’s Law)* | **5–15+ Years** | Highlights 2046 platform archetypes (`PLTR`, `SYM`, `KTOS`, `MP`, `LEU`, `FLNC`, `OKLO`) with mandatory **Timing Trap / Cash-Burn** warnings. |
| **MODE_05** | **Barbell Protector (85 / 15)** *(Nassim Taleb)* | **Blended (1–10 Yrs)** | Separates durable Core Anchors (85% sleeve) from capped high-upside shots (15% sleeve) while pushing down the fragile middle. |
| **MODE_06** | **Causal Proxy & Physical Signal** *(Universal Weather→Oil Strategy for ANY Industry)* | **2 Weeks – 9 Months** | Opens the **Universal Determining-Factor Engine** right in the Strategy Bar for **any industry**, surfaces Mode_06 Causal Proxy boxes on every card, and flags pre-revenue stories (`OKLO`, `USAR`) with `WEAK PHYSICAL PROXY`. |
| **MODE_07** | **Planet & Human First** *(16-Factor Ecological, Mental & Civic Integrity)* | **2–7+ Years** | Actively weights the 16-Factor Planet & Human Environment Score at **40%** of every stock's ranking (`FLNC`, `ETN`, `PWR`, `CEG`, `POWL`, `ROK`, `SYM`, `LEU` rise to the top), penalizes heavy-harm stocks (`-28 pts` + red alert), and pairs with the global **`>75 ENV ONLY`** switch. |

---

## 4. Deep Dive: Mode_06 — The Universal "Weather → Oil" Determining-Factor Strategy (Works for ANY Industry)

### The Real Meaning Behind Eduardo Saverin's Insight
In *The Social Network*, Eduardo Saverin's weather-to-oil trade illustrates one of the most powerful principles in investing: **financial earnings reports look backward (telling you what happened 30–120 days ago), while real-world physical & economic causes look forward.**

Weather is just the determining factor for *oil, natural gas, power, and crops*. **Every single industry has its own equivalent of "weather."** Mode_06 (`data/industryCausalEngine.js`) bakes that universal strategy into the entire app across **16 industries**—plus an automatic synthesizer for any custom topic you type:

| Industry Selected | Its "Weather → Oil" Determining Factor | Where Anyone Can Check It Free |
| :--- | :--- | :--- |
| **⚡ Semiconductors & AI Chips** | **TSMC Official Monthly Chip Sales (10th of month)** + Big Tech Capex Budgets | TSMC Investor Relations monthly sales + Taiwan export stats |
| **🏠 Housing & Real Estate** | **Weekly 30-Year Mortgage Rates** (~7.15%–7.32% in Dec 2026) + Monthly Building Permits | Freddie Mac PMMS (Thursdays) + U.S. Census Housing Starts |
| **✈️ Airlines & Travel** | **Daily TSA Airport Passenger Counts** + Jet Fuel Crack Spreads | TSA.gov Daily Checkpoint Numbers + EIA Jet Fuel Spot |
| **🌾 Agriculture & Food** | **Midwest/Brazil Rainfall & Drought Maps** + Fertilizer Costs + USDA Crop Reports | U.S. Drought Monitor + Monthly USDA WASDE Report |
| **🚢 Shipping & Logistics** | **Weekly Container Freight Rates** + Red Sea / Panama Canal Delays | Drewry World Container Index + Cass Freight Index |
| **🏦 Banking & Credit** | **2Y vs. 10Y Treasury Yield Curve Spread** + High-Yield Credit Spreads | FRED `T10Y2Y` + FRED `BAMLH0A0HYM2` + Fed H.8 |
| **🧬 Pharma & Biotech** | **FDA PDUFA Decision Calendar** + Phase 3 Readouts + Weekly Prescriptions | FDA.gov Calendar + ClinicalTrials.gov + NIH RePORTER |
| **🚗 Autos & EVs** | **Auto Loan APRs** + Dealer Unsold Days-of-Inventory + Battery Spot Prices | Cox Automotive Inventory + FRED Auto Rates + CME Lithium |
| **🛒 Retail & Consumer** | **Wage Growth Minus Inflation (Real Purchasing Power)** + Monthly Retail Sales | U.S. Census Monthly Retail Sales + BLS CPI vs. Wages |
| **🛡️ Cloud Software & Cyber** | **10-Year Treasury Yield (Valuation Gravity)** + CIO IT Budgets + Major Hacks | FRED `DGS10` + CISA Known Exploited Vulnerabilities |
| **⛈️ Oil, LNG & Power** | **NOAA 14-Day Weather Maps (HDD/CDD)** + Hurricanes + Wednesday EIA Draws | NOAA Forecasts + EIA Weekly Reports + AGSI+ EU Storage |
| **🔌 Grid Hardware** | **Transformer Wholesale PPI (+88%)** + 2–4 Year Factory Lead Times | FRED Transformer PPI (`PCU335311`) + EIA Grid Monitor |
| **🧲 Critical Minerals** | **China Export-License Approval Rates** + NdPr Oxide Spot Prices | Asian Metal NdPr Spot + DOE MESC / EU CRMA bulletins |
| **⚓ Defense & Maritime** | **Daily 5:00 PM ET Pentagon Contract Awards** + Congressional Appropriations | Defense.gov Daily Contracts + USASpending.gov |
| **☢️ Nuclear & Enrichment** | **Weekly Uranium (U3O8) & Enrichment (SWU) Spot Prices** + PJM Auctions | Numerco Uranium Spot + UxC SWU + PJM Auction Results |
| **🤖 Physical AI & Robotics** | **Monthly ISM Manufacturing New Orders** (56.9% in late 2026!) + Skilled Wages | ISM Manufacturing Report (1st business day monthly, 10 AM ET) |

### How to Use the Universal Determining-Factor Engine Step-by-Step
1. Click **`MODE_06 // CAUSAL PROXY`** in the top Strategy Bar.
2. Immediately below the Strategy Explainer, the blue-mint **Universal Determining-Factor Engine** appears.
3. Choose any of the **16 industries** from the dropdown—OR type **any niche topic** (like `Coffee`, `Space`, `Video Games`, `Hotels`) into the text box and click **`[FIND FACTOR]`**.
4. Read the 3 plain-English cards (**The Determining Factor**, **The Strategy**, and **Free Data Source + Dec 2026 Pulse**), click any of the **4 Key Ticker chips** (`Core`, `Proxy`, `Peer`, `Hedge`) to inspect its X-Ray, or click **`[⚡ RUN FULL 5-STEP REPORT FOR THIS INDUSTRY →]`** to generate the complete high-school-level report!

---

## 5. Deep Dive: Module 06 — The One-Click Automatic 5-Step Sunday Intelligence Chain Report

Every time you click **`[⚡ 5-STEP REPORT]`** anywhere in the project—from the persistent **Top Command Bar**, any **Sector Card**, any **Ticker Card**, any **Next-Wave Card**, the **7-Angle Drawer**, the **Universal Proxy Engine**, or **Any-Ticker X-Ray**—the workbench automatically jumps to **Module 06**, runs a 5-step execution pipeline (`STEP 01 ✓ → STEP 02 ✓ → STEP 03 ✓ → STEP 04 ✓ → STEP 05 ✓`), pulls live Finnhub financials/federal contracts if you ran it on a stock ticker, and renders a **complete plain-English report written so an average high schooler can understand every word**:

1. **Executive "Explain It Like I’m in High School" Snapshot:** A crisp 3-sentence plain-English summary, **Verdict Badge**, **Realistic Payoff Clock**, and (for stocks) a 7-metric quick strip (Price, Off 52W High, Market Cap, P/E, Gross Margin, Debt/Equity, Bounciness/Beta).
2. **Leading Signal Box ("The Weather to Its Oil"):** Automatically names the exact real-world determining factor for that industry or stock, why it moves prices before earnings, and where anyone can check it free.
3. **STEP 01 — Sovereign Money & Geopolitical Dominoes:** Explains where real government budgets, tariffs, laws, and world politics are pushing actual cash—with a late-2026 reality check and a clear "real cash vs. press release" rule.
4. **STEP 02 — Pick-and-Shovel Supply-Chain Forensics:** Draws a **4-Layer Supply-Chain Map** (`1. Raw Inputs → 2. Boring Chokepoint ★ → 3. Operators/Builders → 4. Famous Brands`) highlighting Layer 2 in glowing emerald—plus clickable Upstream/Downstream stocks that move the price.
5. **STEP 03 — Market Upset & 3-Leg Catalyst Stack:** Contrasts *What Everyone Already Believes* against *Why They Might Be Wrong*, lists the **3 Concrete Triggers** (each rated High/Medium/Low odds), and spells out the payoff if 2 of 3 hit vs. all 3 vs. 0.
6. **STEP 04 — Thesis Red-Teamer & Pre-Mortem Audit:** Pretends it is 2031 and the idea totally flopped, lists the **3 most realistic reasons why**, runs a **Timing Trap Check**, and prints one bright-red **Hard Kill Switch** telling you exactly when to walk away.
7. **STEP 05 — Entry Timing, Sizing & Keep Score:** Evaluates the pick under your **currently selected Strategy Mode** (flipping strategies at the top updates the report live!), displays the active **Principle Override**, suggests a sensible risk sleeve (`Core 85%` vs. `Small 15%` vs. `Watchlist Only`), and gives you three 1-click buttons:
   - **`[+ LOG TO SCORECARD]`** — Auto-fills and saves the prediction + Kill Switch directly into Module 05!
   - **`[DOWNLOAD .MD]`** — Downloads a clean Markdown file of the full report for your notes or Google Drive.
   - **`[PRINT / PDF]`** — Opens a clean, ink-friendly print/PDF view (hiding the Matrix background, navbars, and buttons automatically!).

---

---

## 5B. Deep Dive: The 16-Factor Planet & Human Environment Score (0–100)

### Why We Built Our Own Transparent 16-Factor Model (Instead of Paid Wall Street ESG)
* **No Free Public Full-Coverage ESG API Exists:** Commercial corporate ESG APIs (including Finnhub's `Company ESG Scores` endpoint, EODHD ESG, MSCI, and Sustainalytics) are paywalled.
* **Wall Street ESG Misses Mental, Emotional & Propaganda Harm:** Even paid Wall Street ESG ratings measure financial risk *to the company*, not real-world damage to Earth or human minds—so crude oil drillers and addictive social-media giants frequently receive misleadingly high corporate ESG scores.
* **Live Public Data Integration Where It Exists:** Whenever your free `FINNHUB_API_KEY` is connected, our engine cross-checks live **Senate Lobbying Disclosures** (`$1M+` and `$5M+` spend tiers automatically tighten the **Lobbying & Regulatory Capture** factor).

### The 3 Pillars & All 16 Explained Factors
**Score Scale (0–100):** **Lower scores = heavier negative harm** (e.g., crude oil extraction, addictive youth feeds, disinformation amplification); **Higher scores = cleaner & healthier for Earth and people**.

| Pillar (Weight) | Factors Audited (All 16 Explained Plainly in App) | Benchmark Examples |
| :--- | :--- | :--- |
| **1. Physical & Ecological Planet (45%)** | 1. Carbon & Fossil Footprint · 2. Clean-Transition Enabler · 3. Water, Soil & Toxic Waste · 4. Land, Habitat & Biodiversity · 5. Resource Circularity & E-Waste · 6. Physical Safety & EPA Compliance | **Low:** `XOM` (crude oil/refining), `LNG` (methane/fossil), `CLF` (blast-furnace steel) · **High:** `FLNC` (grid batteries), `CEG` (zero-carbon nuclear), `ETN` (grid upgrades) |
| **2. Mental, Emotional & Attention (30%)** | 7. Addictive Design & Attention Extraction · 8. Youth & Everyday Mental Health · 9. Surveillance & Personal Data Harvesting · 10. Manipulative Marketing & Consumer Traps · 11. Worker Dignity, Safety & Burnout | **Low:** `META` (addictive infinite scroll, teen mental health, surveillance ads), `GOOGL` (behavioral tracking), `AMZN` (warehouse injury/quotas) · **High:** B2B grid/clean-energy enablers (`FLNC`, `PWR`, `ETN`) |
| **3. Information, Civic & Ethics (25%)** | 12. Propaganda, Outrage & Disinformation · 13. Lobbying & Regulatory Capture *(live Senate data!)* · 14. Greenwashing vs. Radical Honesty · 15. Weapons, Mass-Surveillance & Conflict Impact · 16. Everyday Community & Human Utility | **Low:** `META` (outrage/propaganda amplification & lobbying), `XOM` (climate lobbying & greenwashing), `PLTR`/`LMT`/`GD` (military/surveillance systems) · **High:** `FLNC`, `PWR`, `POWL` |

### The "Severe Harm Cap" Guardrail
If a company causes heavy damage in **any single pillar** (`≤ 22` caps overall score at `minPillar + 14`; `≤ 34` caps at `minPillar + 20`), it **cannot hide severe harm** behind a strong mark elsewhere. That is why **`META` (~24/100)** scores just as low as **`XOM` (~23/100)**—proving that mental, emotional, and propaganda pollution counts just as seriously as smokestack pollution.

### Global Setting: "Strictly Above 75 (>75 Env Only)"
You can flip **`[🛡️ >75 ENV: ON]`** anytime from the **Top Command Bar**, the **Strategy Switcher Bar**, the **MODE_07 Quick Strip**, or the Module 02 **`ENV IMPACT`** dropdown (saved automatically in `localStorage`, or bookmarkable via `?minEnv=75` or `?strategy=planet&minEnv=75`). When enabled:
* **Module 02 (Today's Setups & Sectors):** Filters Top 3 Setups, Wave 1 Sector ticker chips, and the main Ticker Cards grid to show **ONLY tickers scoring strictly above 75/100** (showing the 12 qualifying clean/human-positive tickers: `FLNC`, `ETN`, `PWR`, `CEG`, `POWL`, `ROK`, `SYM`, `LEU`, `CCJ`, `OKLO`, `GEV`, `VRT` and hiding the 12 lower-scoring tickers).
* **Module 03 (Next Sectors) & Module 06 (5-Step Report):** Filters displayed ticker buttons and sector pick recommendations to strictly `> 75`.
* **Module 04 (Any-Ticker X-Ray):** Filters Quick Jump pills to `> 75` tickers AND puts a protective **`>75 Shield Card`** in front of any manually searched ticker scoring `≤ 75` (like `META` at 32/100 or `XOM` at 31/100), letting you stay shielded or click **`[INSPECT AUDIT ANYWAY]`** intentionally.

### Step-by-Step: How to Use MODE_07 & the >75 Setting
1. **Scan Every Card in Module 02 (`TODAY'S SETUPS`):** Check the `PLANET & HUMAN ENV SCORE` strip showing the overall `0–100` badge plus the three mini-pillars (`Planet`, `Mental`, `Civic`).
2. **Switch to MODE_07 or Flip Global `>75 Only`:** Click **`MODE_07 // PLANET & HUMAN FIRST`** to weight the 16-factor score at 40% of all rankings, or toggle **`[🛡️ >75 ENV: ON]`** in the top bar (or pick `Strictly Above 75` in the `ENV IMPACT` dropdown) to hide every ticker ≤ 75 across the entire app.
3. **Inspect Tab 7 Inside the 7-Angle Drawer:** Click **`[7-ANGLE OUTLOOK & ENV]`** on any card and open **`7. Planet & Human Env`** for all 16 factor bars.
4. **Compare Any Stock in Module 04 (`ANY-TICKER X-RAY`):** Click **`META`**, **`XOM`**, **`FLNC`**, or type literally **any U.S. stock ticker** to inspect the full 3-Pillar Breakdown, Positives vs. Harms, live Senate Lobbying cross-check, and all 16 explained factors.
5. **Auto-Included in Module 06 (`⚡ 5-STEP REPORT`):** Every one-click 5-Step Report and downloaded `.md` brief automatically includes the Planet & Human Environment Audit.

## 6. Step-by-Step Guide to Every Screen, Module & Element

* **Stage 0 (Passkey Gate):** Open `https://cgibsonlab.com/macro-catalyst-engine` (or type `PREVIEW` on localhost) and enter your `MACRO_ENGINE_PASSWORD`.
* **Top Command Bar:** Always shows **`[🛡️ >75 ENV: OFF/ON]`** (global >75 filter), **`[⚡ 5-STEP REPORT]`** (runs an instant report on whatever ticker or industry you're viewing), **`[SYNC QUOTES]`** (refreshes Finnhub quotes), **`[RAIN: ON/OFF]`**, and **`[LOCK]`**.
* **Module 01 (`WHAT / WHY / HOW`):** Plain-English academy covering the Big Idea, Why It Matters, 5-Step Sunday Chain (with a 1-click auto-run button), Mode_06 Weather→Oil Playbook, Late-2026 Geopolitical Baseline, all 11 Investment Principles, and the searchable 55+ Term Jargon Dictionary.
* **Module 02 (`TODAY’S SETUPS & SECTORS`):** Top 3 Tactical Entry Windows Today, 4 Active Wave 1 Sectors, filter/sort toolbar across all 24 curated tickers, **Principle Conflict Resolver** on every card, **Mode_06 Causal Proxy Box** when Mode_06 is active, and 1-click buttons for **`[7-ANGLE OUTLOOK & ENV]`**, **`[TICKER X-RAY]`**, and **`[⚡ 5-STEP REPORT]`**.
* **Module 03 (`NEXT SECTORS 2027–2046`):** Interactive 4-Factor Emergence Sliders (Grant Velocity, Chokepoint Severity, Cost-Curve Proximity, Mainstream Blindness), Next-Wave Deep Cards (Nuclear, Grid Storage, Physical AI, plus Watchlist-Only Bio-Manufacturing), and 1-click **`[⚡ 5-STEP REPORT]`** buttons on every emerging sector.
* **Module 04 (`ANY-TICKER X-RAY`):** Type any U.S. stock ticker to get a 12-metric Hedge-Fund KPI Grid, Live Strategy Verdict, **Mode_06 Real-World Causal Proxy Panel**, **2-Way Price-Influence Network** (every upstream/downstream stock 1-click jumpable), Connected Sectors & 2046 Emerging Fields, 6-Pillar Wall Street Analyst Audit Checklist, Live USA Spending Federal Contracts & Senate Lobbying (with Finnhub key), and **`[⚡ RUN 5-STEP PLAIN-ENGLISH REPORT]`**.
* **Module 05 (`SCORECARD`):** Pre-loaded with your 4 falsifiable 2027 baseline calls; receives 1-click logged predictions directly from Module 06 reports; tracks Hit Rate, grades Hits/Misses, records lessons, syncs via `MACRO_KV`, and exports JSON backups.
* **Module 06 (`⚡ 5-STEP REPORT`):** Your dedicated Automatic 5-Step Sunday Intelligence Chain Report page for any industry, custom topic, or stock ticker.

---

## 7. How the Math & Scoring Engine Work

* **Strategy Fit Score (0–100):** Weighted blend of 8 normalized factors (`envImpact` at 40% in Mode_07) (`moat`, `catalyst`, `value`, `balanceSheet`, `scurve`, `tactical`, `proxySignal`), plus mode-specific guardrails (`-20` Fortress balance-sheet penalty, `-16` Deep Value no-earnings-floor penalty, `-18` Mode_06 weak-physical-proxy penalty on pre-revenue startups, `+4/-6` Barbell core/asymmetric sharpening).
* **Today's Tactical Entry Score (0–100):**
  $$\text{Daily Entry Score} = 0.50(\text{Strategy Score}) + 0.22(\text{Pullback vs. 50-DMA}) + 0.13(\text{RSI Calmness}) + 0.15(\text{Catalyst Proximity})$$
* **Sector Emergence Score (0–100):** Live weighted average of your 4 interactive sliders in Module 03.

---

## 8. Your 15-Minute Weekly Intelligence Ritual

1. **Minutes 1–3 (`Module 02` + `[SYNC QUOTES]`):** Check the Top 3 Setups under **Asymmetric Upset** and **Fortress Compounder**.
2. **Minutes 4–7 (`MODE_06 // CAUSAL PROXY`):** Pick 1–2 industries in the **Universal Determining-Factor Engine** (e.g., Housing mortgage rates, Semiconductors TSMC monthly sales, Airlines TSA counts, or Weather/Energy) to see what real-world dials are moving ahead of earnings.
3. **Minutes 8–12 (`Module 06 // ⚡ 5-STEP REPORT`):** Click **`[⚡ 5-STEP REPORT]`** on your top industry or ticker of the week, read through Steps 01–05 (paying extra attention to Step 04's Red-Team Pre-Mortem & Kill Switch), and optionally download `.md` or print to PDF.
4. **Minutes 13–15 (`Module 05 // SCORECARD`):** Click **`[+ LOG TO SCORECARD]`** directly from the report to save your testable call and check-in date.

---

## 9. Deployment, Cloudflare Secrets, KV Setup & Updating Your Data

### Drop-In Upgrade to v1.4 in `digital-strategy-lab`
```bash
cd ~/path/to/digital-strategy-lab
unzip -o ~/Downloads/macro-catalyst-engine-v1.4-package.zip
git status
git add macro-catalyst-engine functions
git commit -m "Upgrade Macro Catalyst Engine to v1.4 (Universal Any-Industry Causal Proxy + Auto 5-Step Report Page)"
git push origin main
```

### Cloudflare Pages Settings (Zero Extra Cost)
* **`MACRO_ENGINE_PASSWORD`** *(Required Secret)* — Sets your private passkey.
* **`FINNHUB_API_KEY`** *(Optional Free Secret from finnhub.io)* — Unlocks live quotes + live Any-Ticker X-Ray + live USA Spending federal contracts & Senate lobbying inside both Module 04 and Module 06 reports.
* **`MACRO_KV`** *(Optional Free KV Namespace Binding)* — Bind variable name `MACRO_KV` to a Workers KV namespace (`macro-catalyst-kv`) to cache Finnhub data globally (6h/4h) and sync your Module 05 Scorecard across devices.
