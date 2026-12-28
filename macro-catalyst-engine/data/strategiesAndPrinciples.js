/**
 * 5 SWITCHABLE INVESTMENT STRATEGIES, 7 INVESTMENT PRINCIPLES,
 * AND THE "WHAT / WHY / HOW" CLEAR ACADEMY CONTENT
 */

export const INVESTMENT_STRATEGIES = {
    upset: {
        id: 'upset',
        code: 'MODE_01 // ASYMMETRIC',
        name: 'Asymmetric Upset Hunter',
        inspiredBy: 'Stanley Druckenmiller & Upset Parlay Logic',
        shortTag: 'Mispriced odds + 3 stacked catalysts',
        headline: 'Hunting overlooked setups where 2 or 3 real-world triggers can force Wall Street to wake up.',
        whatItMeans: 'Right now, every stock below is ranked by **upside surprise potential**, not just safety. We boost companies backed by fresh government spending, tight supply bottlenecks, and upcoming policy or factory milestones, even if they are smaller or bumpier. Giant, well-known stocks where everyone already agrees on the story get pushed down a notch because the easy upside is already priced in.',
        horizonBias: 'Typically 1 to 3 years (Catalyst Re-Rating window)',
        riskGuardrail: 'Never skip the Kill Switch! Asymmetric bets can drop 30%+ if even one key catalyst slips, keep individual positions modest.',
        weights: {
            moat: 0.16,
            catalyst: 0.34,
            value: 0.14,
            balanceSheet: 0.10,
            scurve: 0.14,
            tactical: 0.12
        },
        dominantPrinciples: ['catalyst_stack', 'sovereign_flow', 'bottleneck_moat'],
        deprioritizedPrinciple: 'deep_value'
    },
    compounder: {
        id: 'compounder',
        code: 'MODE_02 // QUALITY',
        name: 'Fortress Compounder',
        inspiredBy: 'Warren Buffett & Charlie Munger',
        shortTag: 'Profitable moat leaders & fat backlogs',
        headline: 'Owning rock-solid, cash-generating bottleneck kings that you can sleep well holding for years.',
        whatItMeans: 'Switching to Fortress Compounder puts **business quality, real profits, and balance-sheet safety** in the driver’s seat. Companies with giant signed backlogs and strong free cash flow jump straight to #1. Unprofitable turnarounds, debt-heavy steelmakers, and pre-revenue futuristic bets automatically get flagged with warning badges, even if their long-term story sounds exciting.',
        horizonBias: 'Typically 3 to 7+ years (Secular Compounder window)',
        riskGuardrail: 'Your main risk here is overpaying for a great business. Check the Tactical Entry tag to avoid buying right after a vertical spike.',
        weights: {
            moat: 0.34,
            catalyst: 0.14,
            value: 0.12,
            balanceSheet: 0.28,
            scurve: 0.04,
            tactical: 0.08
        },
        dominantPrinciples: ['bottleneck_moat', 'balance_sheet', 'pricing_power'],
        deprioritizedPrinciple: 'scurve_vision'
    },
    value: {
        id: 'value',
        code: 'MODE_03 // VALUE',
        name: 'Deep Value & Margin of Safety',
        inspiredBy: 'Benjamin Graham & Howard Marks',
        shortTag: 'Beaten-down assets & valuation floors',
        headline: 'Buying essential real-world assets when Wall Street is scared and prices are marked down.',
        whatItMeans: 'In Deep Value mode, **the price tag you pay matters more than how exciting the story is**. Stocks that have pulled back hard from their 52-week highs, or trade at modest valuation multiples, shoot up the rankings. Beloved winners trading at rich multiples get tagged "Great Company, Pricey Entry" so you wait patiently for a better sale.',
        horizonBias: 'Typically 6 months to 3 years (Mean-Reversion & Re-Rating)',
        riskGuardrail: 'Watch out for "value traps", a stock can look cheap because its business is shrinking or its debt is suffocating it. Always check the Red-Team Bear Case.',
        weights: {
            moat: 0.16,
            catalyst: 0.14,
            value: 0.36,
            balanceSheet: 0.16,
            scurve: 0.04,
            tactical: 0.14
        },
        dominantPrinciples: ['margin_of_safety', 'tactical_pullback', 'red_team'],
        deprioritizedPrinciple: 'scurve_vision'
    },
    visionary: {
        id: 'visionary',
        code: 'MODE_04 // 2046',
        name: '20-Year S-Curve Visionary',
        inspiredBy: 'Carlota Perez & Wright’s Law',
        shortTag: 'Household names of 2046 before liftoff',
        headline: 'Spotting tomorrow’s everyday infrastructure while it is still climbing out of labs and early factories.',
        whatItMeans: 'Visionary mode zooms out 10 to 20 years and weights **S-curve position and cost-curve breakthroughs** highest. Next-generation technologies, like solid-state power, circular waste-to-metals refining, autonomous sea fleets, small nuclear reactors, and physical robotics, move to the spotlight. Because visionary thinkers can fall in love with the future too early, every card turns ON a mandatory **Timing Trap / Cash-Burn** warning.',
        horizonBias: 'Typically 5 to 15+ years (Moonshot & S-Curve Liftoff)',
        riskGuardrail: 'Being right about 2040 does not help if a company runs out of cash in 2028. Size early-stage names tiny and demand real funding bridges.',
        weights: {
            moat: 0.12,
            catalyst: 0.24,
            value: 0.06,
            balanceSheet: 0.06,
            scurve: 0.42,
            tactical: 0.10
        },
        dominantPrinciples: ['scurve_vision', 'catalyst_stack', 'red_team'],
        deprioritizedPrinciple: 'balance_sheet'
    },
    barbell: {
        id: 'barbell',
        code: 'MODE_05 // BARBELL',
        name: 'Barbell Protector (85 / 15)',
        inspiredBy: 'Nassim Taleb',
        shortTag: '85% durable anchors + 15% wild upside',
        headline: 'Protecting your core with cash-flowing picks-and-shovels while taking small, capped shots at giant upsets.',
        whatItMeans: 'Barbell mode splits the entire market into two clear buckets: **Core Anchors (85% sleeve)**: profitable, high-moat bottleneck leaders, and **Asymmetric Shots (15% sleeve)**: high-torque policy or tech bets where a small slice can double or triple without ever wrecking your account. Awkward "muddy middle" stocks (mediocre safety AND mediocre upside) get pushed down.',
        horizonBias: 'Blended: 1–5 yrs (Core Sleeve) + 2–10 yrs (Optionality Sleeve)',
        riskGuardrail: 'The discipline is keeping the 15% bucket strictly capped. Never let exciting moonshots silently swell into half your money.',
        weights: {
            moat: 0.28,
            catalyst: 0.24,
            value: 0.12,
            balanceSheet: 0.22,
            scurve: 0.08,
            tactical: 0.06,
            proxySignal: 0.00
        },
        dominantPrinciples: ['barbell_sizing', 'bottleneck_moat', 'catalyst_stack'],
        deprioritizedPrinciple: 'tactical_pullback'
    },
    proxy: {
        id: 'proxy',
        code: 'MODE_06 // CAUSAL PROXY',
        name: 'Causal Proxy & Physical Signal',
        inspiredBy: 'Universal Causal-Proxy Strategy (Weather→Oil Logic Applied to ANY Industry)',
        shortTag: 'Any industry’s #1 real-world leading driver',
        headline: 'Predicting market moves from measurable physical reality, weather, power loads, shipping lanes, and commodity spot curves, weeks before Wall Street sees the earnings report.',
        whatItMeans: 'Switching to Causal Proxy mode applies the universal strategy behind Eduardo Saverin’s **"predict the weather to predict oil"** insight to **ANY industry you select**. Earnings reports are backward-looking; real-world determining factors are forward-looking, whether that is **30-year mortgage rates** for Housing, **TSMC monthly wafer sales** for AI Chips, **daily TSA passenger counts** for Airlines, **ISM New Orders** for Robotics, **FDA trial dates** for Biotech, or **weather & storage** for Energy. Use the **Universal Determining-Factor Engine** right below to pick any industry, while all 24 board stocks re-rank by how directly a verifiable leading signal drives their price right now.',
        horizonBias: 'Typically 2 weeks to 9 months (Physical Signal → Price Reaction window)',
        riskGuardrail: 'Physical signals reverse fast! A hurricane turns out to sea or a warm winter melts a gas rally overnight, always check whether futures already priced the forecast in, and never confuse a seasonal trade with a 10-year hold.',
        weights: {
            moat: 0.10,
            catalyst: 0.22,
            value: 0.08,
            balanceSheet: 0.06,
            scurve: 0.00,
            tactical: 0.16,
            proxySignal: 0.38
        },
        dominantPrinciples: ['causal_proxy', 'tactical_pullback', 'catalyst_stack'],
        deprioritizedPrinciple: 'scurve_vision'
    },
    planet: {
        id: 'planet',
        code: 'MODE_07 // PLANET & HUMAN FIRST',
        name: 'Planet & Human First',
        inspiredBy: '16-Factor Ecological, Mental Health & Civic Integrity Model',
        shortTag: 'Clean planet + healthy minds weighted #1 (40%)',
        headline: 'Putting Earth’s ecology, human mental health, and civic honesty in the driver’s seat, while still demanding real moats, catalysts, and clean balance sheets.',
        whatItMeans: 'Switching to Planet & Human First actively weights our **16-Factor Planet & Human Environment Score at 40%** of every stock’s ranking, evaluating physical carbon/water/habitat, addictive design & youth mental health, behavioral surveillance, propaganda, and live Senate lobbying. Clean-grid, storage, zero-carbon nuclear, and honest automation leaders rise to the top, while crude oil, fossil LNG, heavy-harm social/ad platforms, and conflict-heavy stocks get penalized and flagged. Pair this with the global **>75 Env Only** switch to hide every ticker scoring 75 or below across the entire workbench.',
        horizonBias: 'Typically 2 to 7+ years (Clean-Transition & Durable Stewardship Compounders)',
        riskGuardrail: 'A clean mission does NOT guarantee a good stock price! Always check valuation, Debt/Equity, and Today’s Tactical Setup so you don’t overpay for a great clean-tech story (or buy a pre-revenue startup too early).',
        weights: {
            moat: 0.16,
            catalyst: 0.14,
            value: 0.05,
            balanceSheet: 0.12,
            scurve: 0.08,
            tactical: 0.05,
            proxySignal: 0.00,
            envImpact: 0.40
        },
        dominantPrinciples: ['planet_human_integrity', 'bottleneck_moat', 'balance_sheet'],
        deprioritizedPrinciple: 'deep_value'
    }
};

export const CORE_PRINCIPLES = [
    {
        id: 'bottleneck_moat',
        name: 'Bottleneck Moat & Pick-and-Shovel',
        badge: 'MOAT',
        plain: 'Own the unsexy chokepoint supplier that every headline brand is forced to buy from, like grid transformers, electrical steel, or uranium enrichment.'
    },
    {
        id: 'catalyst_stack',
        name: '3-Leg Catalyst Stack',
        badge: 'CATALYST',
        plain: 'Never bet on vague hype. Require three distinct, observable triggers (policy, cost drop, contract inflection) that push the odds in your favor.'
    },
    {
        id: 'margin_of_safety',
        name: 'Margin of Safety',
        badge: 'VALUE',
        plain: 'Even a world-changing company is a bad investment if you pay twice what it is worth. Demand a fair entry price or pullback cushion.'
    },
    {
        id: 'balance_sheet',
        name: 'Balance-Sheet & Cash-Runway Safety',
        badge: 'FORTRESS',
        plain: 'Check debt load and free cash flow first. Companies with real cash survive delays; debt-heavy or cash-burning firms dilute shareholders.'
    },
    {
        id: 'sovereign_flow',
        name: 'Follow Appropriated Sovereign Money',
        badge: 'GRANTS',
        plain: 'Government grants, defense budgets, and national-security rules act like non-dilutive venture capital, but always verify the cash is actually appropriated, not just a press release.'
    },
    {
        id: 'scurve_vision',
        name: 'S-Curve & Wright’s Law Timing',
        badge: 'S-CURVE',
        plain: 'Separate real 20-year cost-curve crossovers from permanent lab experiments, and avoid buying a 2040 technology with a 2028 cash-burn problem.'
    },
    {
        id: 'red_team',
        name: 'Red-Team Pre-Mortem & Kill Switch',
        badge: 'RED-TEAM',
        plain: 'Before liking any stock, assume it completely failed five years from now, list the top three reasons why, and set one hard number that makes you walk away.'
    },
    {
        id: 'barbell_sizing',
        name: 'Barbell Risk Sizing',
        badge: 'BARBELL',
        plain: 'Put the heavy majority of capital in proven cash-flowing enablers and cap speculative early-stage bets to a small, survivable sleeve.'
    },
    {
        id: 'tactical_pullback',
        name: 'Tactical Entry Discipline',
        badge: 'ENTRY',
        plain: 'Separate "Is this a great company?" from "Is today a smart day to buy it?" Wait for calm pullbacks instead of chasing +30% hype spikes.'
    },
    {
        id: 'causal_proxy',
        name: 'Causal Proxy & Physical Signal Tracking (Weather → Oil Logic)',
        badge: 'PROXY',
        plain: 'Earnings reports tell you what happened 3 months ago; physical reality tells you what happens next. Track real-world dials, weather systems, degree days, grid loads, freight rates, export permits, and spot prices, to spot price moves ahead of Wall Street.'
    },
    {
        id: 'planet_human_integrity',
        name: 'Planet & Human Environment Integrity (16-Factor Audit)',
        badge: 'PLANET+',
        plain: 'Measure true real-world impact across Earth’s climate/water, human mental health & attention, and civic/information honesty, with a Severe Harm Cap so no company can hide heavy physical, mental, or propaganda damage behind high marks elsewhere.'
    }
];

export const ACADEMY_CONTENT = {
    whatItMeans: {
        title: 'What All of This Actually Means (Overview)',
        lead: 'Most everyday investors watch the stock market backwards: they wait until a company is on the front page of the news, buy after the stock has already tripled, and panic-sell the first time it drops 15%. This workbench flips that script completely.',
        points: [
            {
                label: 'First-order news is already priced in.',
                body: 'The second a headline hits TV ("AI needs more chips!"), Wall Street algorithms buy the obvious stock in milliseconds. You rarely get an edge chasing the front page.'
            },
            {
                label: 'The real edge hides 2 or 3 dominoes downstream.',
                body: 'When governments pass defense budgets, tighten tariffs, or hand out $500M DOE grants, money silently floods into unsexy physical bottlenecks, power transformers, electrical steel, mineral refining, autonomous sea drones, and nuclear fuel. Those take 3 to 7 years to build, so supply stays tight and pricing power lasts.'
            },
            {
                label: 'Think like an odds-maker, not a cheerleader.',
                body: 'Just like the Upset Parlay Engine hunts mispriced odds instead of crowded favorites, this workbench checks what the market consensus assumes, stacks 3 real catalysts, forces a ruthless Red-Team Pre-Mortem, and tells you honestly how long a payoff realistically takes.'
            }
        ]
    },
    whyItMatters: {
        title: 'Why Doing This Properly Matters',
        cards: [
            {
                title: '1. Stops You From Falling in Love With Great Stories Too Early',
                body: 'Creative, big-picture thinkers are great at spotting what the world will look like in 2046, and terrible at avoiding the "2040 reality with a 2028 cash-burn problem" trap. Built-in Pre-Mortems and Kill Switches protect your wallet from your own imagination.'
            },
            {
                title: '2. Matches Your Patience to the Actual Business Clock',
                body: 'Buying a 5-year critical mineral refinery and checking the stock price every Tuesday leads to bad decisions. Every pick here shows its realistic return-horizon clock (3–12 months vs. 1–3 years vs. 3–7 years vs. 7–15+ years) up front.'
            },
            {
                title: '3. Shows You Why Great Investors Often Disagree on the Exact Same Stock',
                body: 'Warren Buffett would pass on a debt-heavy steel monopoly that a Deep Value turnaround hunter loves. Instead of pretending there is one "magic score," the Strategy Switcher shows you how each lens changes the verdict, and which principle is overriding the others.'
            }
        ]
    },
    howToDoIt: [
        {
            step: 'STEP 01',
            skill: 'Sovereign Money & Geopolitical Dominoes',
            title: 'Follow Real Cash & Policy Friction',
            body: 'Start by checking where governments are actually spending appropriated money (DOE, Pentagon, EU CRMA) and where trade rules or tariffs create forced domestic demand. Ignore empty press releases; track real contracts and legal deadlines.'
        },
        {
            step: 'STEP 02',
            skill: 'Pick-and-Shovel Supply-Chain Forensics',
            title: 'Dig Underneath the Headline to the Chokepoint',
            body: 'Map the supply chain from raw materials to final customer. Look for the boring middle layer with 2-to-4-year waitlists, monopoly bottlenecks, or huge switching costs, the suppliers who get paid no matter which famous brand wins.'
        },
        {
            step: 'STEP 03',
            skill: 'Market Upset & 3-Leg Catalyst Stack',
            title: 'Name the 3 Triggers That Move the Stock',
            body: 'Write down what Wall Street currently believes, why those odds look off, and the exact 3 observable milestones that would force big funds to re-rate the stock higher.'
        },
        {
            step: 'STEP 04',
            skill: 'Thesis Red-Teamer & Pre-Mortem Audit',
            title: 'Try Hard to Break Your Own Idea First',
            body: 'Put on a skeptical short-seller hat. Ask: "If this completely blows up by 2031, what probably killed it?" Write down one measurable Kill Switch so you know when to admit defeat early.'
        },
        {
            step: 'STEP 05',
            skill: 'Capital Flow, Entry Timing & Prediction Scorecard',
            title: 'Check Today’s Entry Window & Keep Score',
            body: 'Use the Strategy Switcher and Daily Setup Board to check whether today’s price is calm or overheated, match your position size to the risk sleeve, and log your call in the Prediction Scorecard to grade yourself 6–12 months later.'
        }
    ],
    causalProxyBox: {
        title: 'The "Weather → Oil Futures" Secret (Mode_06 Causal Proxy Logic)',
        lead: 'Remember Eduardo Saverin in The Social Network explaining that if you can predict the weather, you can predict oil futures? Real macro hedge funds run entire desks on that exact principle, called Alternative Data & Causal Proxy Trading.',
        pairs: [
            { signal: 'Gulf Hurricane Tracks & Severe Winter Freezes (NOAA / ECMWF)', target: 'Oil Futures, LNG Exports & Refining (XOM, LNG)', why: 'Storms shut down offshore oil platforms and Gulf refineries while cold snaps drain European/Asian gas storage, moving futures weeks before quarterly earnings print.' },
            { signal: 'Extreme Summer Heatwaves & Polar Vortexes (Heating/Cooling Degree Days)', target: 'Wholesale Power & Grid Reliability (VST, CEG, GEV)', why: 'Air-conditioning and heating spikes push electric grids to the redline, spiking wholesale megawatt prices and forcing utilities to fast-track transformers and 24/7 power.' },
            { signal: 'Transformer Waitlists & U.S. Factory PPI (FRED / Utility Filings)', target: 'Grid Hardware Bottlenecks (GEV, ETN, POWL)', why: 'When factory wait times stay above 24 months and wholesale PPI keeps climbing, equipment makers hold locked-in pricing power.' },
            { signal: 'Beijing Rare-Earth Export Permit Approval Rates', target: 'Ex-China Refiners & Magnet Builders (MP, UUUU)', why: 'When Chinese export-license approvals fall below 25%, Western defense and auto buyers scramble immediately for non-Chinese supply.' },
            { signal: 'Red Sea Container Freight Rates & Undersea Cable Incidents', target: 'Allied Maritime & Autonomous Sea Drones (HII, KTOS)', why: 'Spiking ocean freight rates and maritime chokepoint attacks accelerate allied defense appropriations for modular ships and GPS-denied USVs.' },
            { signal: 'Uranium Spot Price & DOE Russian Waiver Deadlines', target: 'Nuclear Fuel & Enrichment Chokepoints (CCJ, LEU)', why: 'Tight physical uranium spot supply directly drives utility long-term contract renegotiations and U.S. centrifuge urgency.' }
        ]
    }
};
