/**
 * CURATED LATE-2026 MACRO SECTORS (WAVE 1 + NEXT-WAVE 2046 RADAR)
 * AND 22 DEEP-RESEARCHED TICKERS WITH 6-ANGLE OUTLOOKS, PRINCIPLE CONFLICT RESOLVERS,
 * RETURN HORIZONS, AND UPSTREAM/DOWNSTREAM PRICE-INFLUENCE NETWORKS.
 *
 * Baseline Market Reference: December 2026 (automatically overlaid with live Finnhub
 * quotes whenever FINNHUB_API_KEY is connected in Cloudflare Pages).
 */

export const MACRO_BASELINE_DEC_2026 = {
    asOf: 'December 22, 2026',
    summary: 'Divided U.S. government after the Nov 2026 midterms means big partisan bills face gridlock, while layered Section 301 / "excess capacity" tariffs await court review. Bipartisan and allied cash still flows relentlessly into three real-world needs: keeping electricity affordable, breaking China’s grip on mineral refining, and rebuilding Western maritime & defense capacity.',
    pillars: [
        { region: 'United States', signal: 'Divided Congress + Bipartisan Security & Electric-Bill Pressure', detail: 'Both parties back domestic grid buildouts, critical-mineral refining, and the $59.9B+ FY27 shipbuilding authorization—while executive tariffs keep supply-chain reshoring front and center.' },
        { region: 'China', signal: 'Reversible Export Licenses (Not Permanent Bans)', detail: 'Controlling ~90% of rare-earth refining, Beijing tightens and loosens export permits to keep Western rivals hesitant—forcing the U.S. and EU to build binding price floors.' },
        { region: 'European Union', signal: 'The "Double Squeeze" & Binding CRMA Enforcement', detail: 'Caught between U.S. tariffs and Chinese industrial exports, Brussels committed €2B+ via RESourceEU and activated binding magnet-traceability rules in late 2026.' },
        { region: 'Allied Hubs (Korea, Japan, India)', signal: 'Industrial Rerouting Boom + Tariff Scrutiny', detail: 'Allied power-equipment and shipyard partners are seeing record U.S. orders, though ASEAN transshipment hubs face new tariff review.' }
    ]
};

export const SECTORS = [
    // ======================== WAVE 1: ACTIVE LATE-2026 SECTORS ========================
    {
        id: 'grid-hardware',
        wave: 1,
        waveLabel: 'ACTIVE WAVE 1',
        name: 'Grid Bottleneck Hardware, Electrical Steel & Solid-State Power',
        shortName: 'Grid Hardware & Power',
        etfBenchmark: 'GRID / XLI',
        sCurveStage: 'Capacity Crunch (Legacy) → Early Industrial (Solid-State)',
        horizonBand: 'Near-to-Medium (3–24 mos) for backlog leaders • 3–5 yrs for solid-state tech',
        emergenceFactors: { grantVelocity: 84, chokepointSeverity: 96, costCurveProximity: 88, mainstreamBlindness: 74 },
        plainEnglish: 'Giant electrical transformers, specialty magnetic steel, and smart power-routing gear needed to hook up AI data centers, factories, and new power plants to the electric grid.',
        whyUnderRadar: 'TV anchors talk endlessly about AI computer chips, completely missing that data centers and utilities are waiting 2 to 4 years just to buy a power transformer whose wholesale price jumped 88% since 2019.',
        consensusLine: 'Most investors think electrical gear and utilities are slow, boring businesses and treat the AI boom purely as a microchip story.',
        mispricingThesis: 'Household electricity bills became a huge bipartisan political flashpoint after the 2026 midterms, while large transformer supply stays in structural deficit through 2030. Power delivery bottlenecks now hold multi-year pricing power.',
        catalystStack: [
            { leg: 'Leg 1', prob: 'High', text: 'Big Tech hyperscalers sign multi-year take-or-pay grid contracts or face state rules requiring them to pay for dedicated transformers and on-site power gear.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Bipartisan tariff carve-outs or Defense Production Act grants target domestic transformer factories and a second U.S. electrical steel producer.' },
            { leg: 'Leg 3', prob: 'Medium-Low', text: 'First major AI campus deploys commercial solid-state transformers to skip 3-year legacy waitlists, kicking off an S-curve wave.' }
        ],
        killSwitch: 'Large transformer wait times drop under 12 months AND GE Vernova / Eaton electrification backlogs shrink for two quarters straight due to cancelled data centers.',
        preMortem: [
            'An abrupt AI spending slowdown cancels data-center power orders right as new 2027–2028 transformer plants open, creating a sudden oversupply.',
            'Steep U.S. tariffs on imported copper and raw steel squeeze manufacturer profit margins.',
            'Solid-state transformers stay too pricey or fragile for heavy utility grids, lingering in labs another decade.'
        ],
        household2046: 'Automated "smart grid" power-routing networks and modular solid-state transformer platforms.'
    },
    {
        id: 'critical-minerals',
        wave: 1,
        waveLabel: 'ACTIVE WAVE 1',
        name: 'Ex-China Critical Minerals Midstream & Waste-to-Metals Recovery',
        shortName: 'Ex-China Minerals & Recycling',
        etfBenchmark: 'REMX / SETM',
        sCurveStage: 'Grant-Funded Prototype → Early Industrial Scale',
        horizonBand: 'Medium (1–3 yrs) for MP/UUUU commercial ramps • 3–7 yrs for waste recovery',
        emergenceFactors: { grantVelocity: 94, chokepointSeverity: 92, costCurveProximity: 76, mainstreamBlindness: 82 },
        plainEnglish: 'Chemically refining raw rock, coal ash, mine leftovers, and old electronics into usable rare earths, permanent magnets, and battery metals outside China.',
        whyUnderRadar: 'People hear "mining" and picture 15-year digs. The real chokepoint—and faster payoff—is midstream chemical refining and pulling valuable metals out of existing industrial waste.',
        consensusLine: 'Wall Street treats Western mineral firms as money pits because China can always flood the market, crash prices, and bankrupt Western rivals.',
        mispricingThesis: 'Markets still price this like a normal commodity instead of a national-security utility. Binding EU traceability rules (CRMA), U.S. FEOC bans, and $500M+ DOE awards are creating a permanent Western price floor.',
        catalystStack: [
            { leg: 'Leg 1', prob: 'High', text: 'Beijing tightens or slows export licenses on heavy rare earths, gallium, or tungsten during 2027 trade talks, reminding buyers of single-signature shutdown risk.' },
            { leg: 'Leg 2', prob: 'High', text: 'U.S. DOE and EU joint-purchasing pools (RESourceEU) lock in multi-year price-floor offtake contracts for non-Chinese refiners.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Multiple DOE-backed magnet-recycling or coal-ash recovery pilots hit profitable commercial scale ahead of 2028–2030 goals.' }
        ],
        killSwitch: 'The U.S. and EU waive domestic-sourcing deadlines AND sign a lasting trade truce with China that removes export-licensing controls on magnets and rare earths.',
        preMortem: [
            'China floods global markets with cheap rare earths to starve Western refiners of cash before government price floors kick in.',
            'Waste-to-metals chemistry works in small test tubes but gets messy and too expensive at full factory volume.',
            'EV and robotics makers invent magnet-free motors faster than expected, shrinking commercial demand outside defense.'
        ],
        household2046: 'Closed-loop urban and industrial "refinery-as-a-service" giants supplying Western defense, robotics, and EV makers.'
    },
    {
        id: 'allied-maritime',
        wave: 1,
        waveLabel: 'ACTIVE WAVE 1',
        name: 'Distributed Allied Shipbuilding & Autonomous Maritime Systems',
        shortName: 'Shipbuilding & Sea Drones',
        etfBenchmark: 'ITA / SHLD',
        sCurveStage: 'Niche Industrial (USVs) / Policy-Driven Overhaul (Distributed Yards)',
        horizonBand: 'Near-to-Medium (6–24 mos) on FY27 appropriations • 2–5 yrs for USV fleet scale',
        emergenceFactors: { grantVelocity: 90, chokepointSeverity: 88, costCurveProximity: 80, mainstreamBlindness: 86 },
        plainEnglish: 'Building Navy and cargo ships in modular snap-together blocks across independent factories, plus crewless autonomous sea drones (USVs) that navigate even when GPS is jammed.',
        whyUnderRadar: 'Defense news obsesses over fighter jets and satellites, while Western shipyards quietly fell decades behind China even though 80% of world trade and global internet cables run through the ocean.',
        consensusLine: 'Investors write off shipbuilding as a slow, low-margin, red-tape legacy business where U.S. shipyards are forever late and over budget.',
        mispricingThesis: 'The finalized FY2027 NDAA ($59.9B+ shipbuilding authorization) legally mandates Distributed Modular Shipbuilding and GPS-denied autonomous sea vessels—opening a fast-growth software & fabrication lane inside an old industry.',
        catalystStack: [
            { leg: 'Leg 1', prob: 'High', text: 'Congress passes full FY27 defense appropriations plus meaningful Defense Production Act funding for maritime bottlenecks.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'The Navy awards its first multi-hull production contracts (past single prototypes) for GPS-denied USV fleets and certifies independent module fabricators.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Ongoing Red Sea shipping threats and undersea cable sabotage drive European and Pacific allies to co-fund shared autonomous patrol fleets.' }
        ],
        killSwitch: 'FY27–FY28 Congressional budget fights slash unmanned maritime funding and the Navy delays distributed shipbuilding certification past 2028.',
        preMortem: [
            'Divided-government budget standoffs in 2027 trigger continuing resolutions that freeze brand-new autonomy programs.',
            'Severe shortages of skilled marine welders and naval engineers cap factory output no matter how much money Congress prints.',
            'Brutal saltwater corrosion and electronic jamming make unmanned sea boats far costlier to maintain than Pentagon slides promise.'
        ],
        household2046: 'Software-defined autonomous ocean fleet operators protecting trade lanes, offshore power, and subsea internet cables.'
    },

    // ======================== NEXT WAVE: PREDICTED 2027–2046 SECTORS ========================
    {
        id: 'nuclear-enrichment',
        wave: 2,
        waveLabel: 'NEXT WAVE // PREDICTED #1',
        name: 'Nuclear Baseload, Domestic Fuel Enrichment & SMRs',
        shortName: 'Nuclear & Enrichment',
        etfBenchmark: 'URNM / NLR',
        sCurveStage: 'Commercial Revival (Utilities & Fuel) → Prototype/Licensing (SMRs)',
        horizonBand: '1–3 yrs (Baseload Utilities & Fuel Enrichment) • 5–10 yrs (Small Modular Reactors)',
        emergenceFactors: { grantVelocity: 92, chokepointSeverity: 91, costCurveProximity: 78, mainstreamBlindness: 62 },
        plainEnglish: '24/7 carbon-free nuclear electricity, U.S.-made enriched uranium fuel (replacing Russian supply), and next-generation compact nuclear reactors built to power AI data centers.',
        whyUnderRadar: 'Everyone saw speculative SMR stocks soar and then crash 50%–75% in 2026—causing casual investors to give up right as the real pick-and-shovel bottlenecks (domestic uranium enrichment and existing nuclear fleets) quietly build multi-year contracts.',
        consensusLine: 'After the brutal 2026 pullback in nuclear startups, skeptics say "nuclear is always 10 years away and too expensive."',
        mispricingThesis: 'Separate the 2032 science experiments (SMRs) from the 2027 chokepoints: existing nuclear power plants and U.S. uranium enrichment (replacing Russian HALEU/LEU) are needed right now to keep 24/7 AI campuses running.',
        catalystStack: [
            { leg: 'Leg 1', prob: 'High', text: 'Additional Big Tech 20-year power-purchase agreements lock in premium pricing for existing nuclear plants.' },
            { leg: 'Leg 2', prob: 'High', text: 'DOE disburses billions in domestic enrichment funding as Russian uranium import waivers tighten toward the 2028 ban.' },
            { leg: 'Leg 3', prob: 'Medium-Low', text: 'First NRC design approval + binding utility construction contract de-risks commercial SMR deployment.' }
        ],
        killSwitch: 'Natural gas turbines + cheap battery storage absorb 100% of data-center load growth and DOE stalls domestic enrichment contracts.',
        preMortem: [
            'SMR startups burn through cash waiting on slow nuclear safety permits and dilute shareholders heavily before generating $1 of revenue.',
            'A minor safety incident anywhere in the world turns public sentiment against nuclear restarts overnight.',
            'Breakthroughs in AI chip power efficiency flatten electricity demand growth faster than utilities forecast.'
        ],
        household2046: 'Factory-built modular micro-reactors and domestic nuclear-fuel utilities powering industrial parks and regional grids.'
    },
    {
        id: 'grid-storage',
        wave: 2,
        waveLabel: 'NEXT WAVE // PREDICTED #2',
        name: 'Grid-Scale & Long-Duration Energy Storage (LDES)',
        shortName: 'Grid Storage & Thermal',
        etfBenchmark: 'LIT / TAN',
        sCurveStage: 'Cost-Curve Crossover (4-Hr Batteries) → Early Industrial (Multi-Day LDES)',
        horizonBand: '1–3 yrs (Utility-Scale BESS & Thermal) • 3–6 yrs (Multi-Day Iron-Air/Flow)',
        emergenceFactors: { grantVelocity: 80, chokepointSeverity: 85, costCurveProximity: 86, mainstreamBlindness: 76 },
        plainEnglish: 'Giant utility battery parks and data-center cooling/power backup systems that soak up cheap electricity and release it smoothly when the grid gets strained.',
        whyUnderRadar: 'Because battery raw-material prices fell hard over the last two years, investors stopped watching—ignoring that cheaper batteries actually unlock explosive profit margins for grid-storage system integrators.',
        consensusLine: 'Investors lump grid storage in with struggling EV makers and worry about tariff headwinds on battery cells.',
        mispricingThesis: 'Cheaper battery cells are a gift, not a curse, for grid-storage builders and data-center thermal managers—and grid waitlists make on-site battery + cooling systems mandatory right now.',
        catalystStack: [
            { leg: 'Leg 1', prob: 'High', text: 'Utilities deploy record gigawatt-hours of storage to relieve peak evening electricity prices and data-center spikes.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Domestic U.S. battery cell factories qualify for full clean-energy manufacturing credits, dodging China tariff hits.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'First 100-hour multi-day storage facilities pass utility reliability tests, opening replacement demand for aging peaker plants.' }
        ],
        killSwitch: 'Tariffs on battery components spike installation costs above natural-gas peaker plants and utility storage orders stall.',
        preMortem: [
            'Battery storage system assembly turns into a cutthroat low-margin commodity race where Chinese hardware undercuts Western firms globally.',
            'High-profile grid battery fire triggers strict local zoning moratoriums that delay deployments by years.'
        ],
        household2046: 'Autonomous energy-balancing software networks running city-sized multi-day battery reserves.'
    },
    {
        id: 'physical-ai',
        wave: 2,
        waveLabel: 'NEXT WAVE // PREDICTED #3',
        name: 'Physical AI, Warehouse Automation & Industrial Robotics',
        shortName: 'Physical AI & Robotics',
        etfBenchmark: 'BOTZ / ROBO',
        sCurveStage: 'Niche Industrial → Early Cost-Curve Crossover',
        horizonBand: '2–5 yrs (Factory & Warehouse Automation) • 5–10 yrs (General Humanoid Robots)',
        emergenceFactors: { grantVelocity: 74, chokepointSeverity: 86, costCurveProximity: 82, mainstreamBlindness: 70 },
        plainEnglish: 'AI stepping out of chatbots and into real machines—robotic arms, automated warehouses, autonomous welding rigs, and smart factory sensors that fix the skilled-worker shortage.',
        whyUnderRadar: 'Reshoring factories, building ships, and modernizing grids all hit the exact same brick wall: America does not have enough skilled welders, electricians, and warehouse workers. Automation is the only math that closes the gap.',
        consensusLine: 'Tech fans focus on flashy humanoid robot demos while overlooking the profitable industrial automation and warehouse robotics leaders already collecting revenue.',
        mispricingThesis: 'Every reshoring tariff and defense buildout creates forced demand for factory and logistics automation—turning boring industrial robotics companies into AI beneficiaries.',
        catalystStack: [
            { leg: 'Leg 1', prob: 'High', text: 'U.S. manufacturing reshoring and defense shipyards expand robotic welding and automated warehouse spending.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Vision-language AI models cut robot programming time by 70%, letting mid-sized factories deploy robots without armies of PhDs.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Lower interest rates unlock stalled industrial capex budgets across North American and European manufacturers.' }
        ],
        killSwitch: 'A sharp industrial recession freezes factory equipment orders for 4+ quarters.',
        preMortem: [
            'Factory automation customers delay upgrades during tariff uncertainty, causing lumpy earnings misses.',
            'Low-cost Asian robotics makers capture global mid-market share, compressing Western margins.'
        ],
        household2046: 'Self-adapting robotic factory and logistics platforms leased like software subscriptions.'
    },
    {
        id: 'biomanufacturing',
        wave: 2,
        waveLabel: 'NEXT WAVE // WATCHLIST ONLY (TOO EARLY)',
        name: 'Bio-Manufacturing & Precision Industrial Fermentation',
        shortName: 'Bio-Manufacturing (2040+)',
        etfBenchmark: 'XBI / ARKG (Caution)',
        sCurveStage: 'Lab Curiosity → Grant-Funded Prototype (DO NOT CHASE YET)',
        horizonBand: '7–15+ yrs (Moonshot / Venture Horizon — Watchlist Only)',
        emergenceFactors: { grantVelocity: 82, chokepointSeverity: 68, costCurveProximity: 42, mainstreamBlindness: 91 },
        plainEnglish: 'Programming microbes and yeast like tiny biological factories to brew specialty chemicals, bio-plastics, defense materials, and medicines without petroleum.',
        whyUnderRadar: 'DARPA and the Pentagon quietly pour hundreds of millions into domestic bio-industrial manufacturing—but we include this sector specifically to teach WHEN NOT TO BUY YET.',
        consensusLine: 'After the 2021–2024 synthetic biology stock wipeout, Wall Street completely abandoned the space.',
        mispricingThesis: 'Long-term potential for 2046 is massive, BUT unit economics at industrial tank scale still have not crossed Wright’s Law cost parity. Track federal grants now; wait for real profitable scale before investing meaningful money.',
        catalystStack: [
            { leg: 'Leg 1', prob: 'High', text: 'DoD BioMADE and DOE continue non-dilutive pilot plant funding for defense-critical bio-chemicals.' },
            { leg: 'Leg 2', prob: 'Low-Medium', text: 'AI protein/enzyme design cuts fermentation production costs by 60%+ to match petrochemical prices.' },
            { leg: 'Leg 3', prob: 'Low', text: 'First pure-play bio-manufacturer achieves positive free cash flow without government grants.' }
        ],
        killSwitch: 'This sector starts in Watchlist-Only mode; thesis stays sidelined until commercial gross margins turn sustainably positive.',
        preMortem: [
            'Classic Timing Trap: buying cash-burning bio stocks in 2027 leads to 80% share dilution long before the 2038 breakthrough arrives.',
            'Cheap oil and natural gas keep traditional petrochemicals unbeatable on price for another decade.'
        ],
        household2046: 'Programmable bio-foundries brewing custom materials, fuels, and medicines on demand.'
    }
];

export const CURATED_TICKERS = [
    // ==================== SECTOR 1: GRID HARDWARE ====================
    {
        symbol: 'GEV',
        name: 'GE Vernova',
        sectorId: 'grid-hardware',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Component Bottleneck & Power Generation',
        price: 691.80,
        changePct: -1.85,
        ma50: 785.00,
        ma200: 742.00,
        high52w: 1195.94,
        low52w: 530.16,
        rsi: 38,
        marketCapB: 189.5,
        peTTM: 46.2,
        forwardPE: 34.5,
        evEbitda: 29.4,
        revGrowthPct: 27.0,
        grossMarginPct: 21.4,
        opMarginPct: 9.8,
        roicPct: 16.2,
        debtToEquity: 0.14,
        fcfStatus: 'Strong & Rapidly Growing ($3B+ FCF)',
        beta: 1.48,
        shortInterestPct: 2.8,
        analystConsensus: { buy: 22, hold: 7, sell: 1 },
        insiderSignal: 'Neutral / Modest Executive Retention',
        nextCatalystDays: 36,
        nextCatalystLabel: 'Q4 Earnings & $200B+ Total Backlog Milestone (Late Jan 2027)',
        horizonCode: 'tactical_secular',
        horizonLabel: '6–24 Months (Pullback Re-Rating) • 3–5 Yrs (Compounder)',
        factorScores: { moat: 94, catalyst: 88, value: 58, balanceSheet: 88, scurve: 72, tactical: 86 },
        plainSummary: 'The heavy-duty kingpin of electricity generation and grid hardware—building the giant gas turbines, transformers, and grid gear that AI data centers and utilities are lined up years in advance to buy.',
        principleConflict: {
            upset: { winner: 'Bottleneck Moat & Pullback Reset', overridden: 'Pure Value Multiple', explanation: 'Even after pulling back ~41% off its summer high on AI financing jitters, GEV still trades above a bargain P/E—but a ~$197B total backlog ($42.2B in electrification alone) overrides strict value rules.' },
            compounder: { winner: 'Backlog Moat + Clean Balance Sheet', overridden: 'Deep Value', explanation: 'Near-zero net debt, 96% organic order surges, and sold-out turbine/transformer slots through 2029 make GEV a textbook Fortress Compounder despite a rich earnings multiple.' },
            value: { winner: 'Margin of Safety Caution', overridden: 'Growth Momentum', explanation: 'Value mode respects the 41% pullback off highs, but still flags ~34.5x forward earnings as pricey—keeping GEV on "Watch for Deeper Margin of Safety" rather than #1.' },
            visionary: { winner: 'Grid Backbone Today', overridden: 'Early-Stage S-Curve', explanation: 'GEV is the proven giant of today’s grid crunch rather than a tiny 2046 startup, though its grid-software and solid-state R&D keep it future-proof.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'Speculative Upside', explanation: 'Acts as the heavy cash-flowing anchor for the entire electrification theme—limiting ruin risk while capturing AI power spending.' }
        },
        angles: {
            geopolitical: 'Direct winner from U.S. & European energy-security mandates and reshoring; exposed to steel/copper tariffs on raw inputs, though backlog escalation clauses pass most costs to buyers.',
            sovereign: 'Benefits indirectly from bipartisan grid-modernization subsidies, utility rate-base approvals, and potential Defense Production Act support for domestic transformer capacity (including its Prolec GE buyout).',
            supplyChain: 'Sits right at the physical chokepoint between power plants and data centers—high switching costs and 2-to-4-year factory waitlists lock in pricing power.',
            financial: '~$197B total backlog approaching $200B, Q3 revenue up 27% YoY, fortress low-debt balance sheet. Currently trading well below its 50-DMA ($785) and near its 200-DMA after a December AI-financing pullback—creating a calmer entry window than summer’s hype peak.',
            bullCase: '1) Gas turbine slot reservations cross 130 GW; 2) Electrification margins expand as old low-margin contracts roll off; 3) AI power anxiety subsides and valuation rebounds toward historical 40x+ range.',
            bearCase: 'Pre-Mortem: Hyperscalers pause data-center builds in 2027, causing slot cancellations; wind-turbine division drags on cash flow; integration hiccups from recent grid acquisitions. Kill Switch: Two straight quarters of shrinking electrification backlog.'
        },
        influencedBy: [
            { symbol: 'NVDA', relation: 'AI Capex Bellwether', why: 'When Nvidia signals surging or slowing AI server demand, GEV moves almost immediately as the power proxy.' },
            { symbol: 'MSFT', relation: 'Hyperscaler Power Buyer', why: 'Microsoft’s data-center buildout guidance directly drives utility turbine and transformer orders.' },
            { symbol: 'CLF', relation: 'Electrical Steel Input', why: 'GOES steel supply and domestic steel prices affect transformer production costs and lead times.' },
            { symbol: 'XLU', relation: 'Utility Rate Sensitivity', why: 'Interest rates and utility regulatory approvals dictate how fast grid projects get financed.' }
        ],
        influences: [
            { symbol: 'ETN', relation: 'Grid Peer & Sympathy', why: 'Strong GEV electrification orders usually lift Eaton and switchgear makers the same morning.' },
            { symbol: 'PWR', relation: 'Downstream Installer', why: 'Every transformer and substation GEV ships needs Quanta Services crews to wire it into the grid.' },
            { symbol: 'POWL', relation: 'Custom Switchgear Sympathy', why: 'Signals from GEV on data-center power bottlenecks immediately re-rate smaller electrical gear peers.' },
            { symbol: 'CEG', relation: 'Power-Demand Read-Through', why: 'GEV turbine waitlists prove power scarcity, boosting valuation of existing baseload nuclear operators.' }
        ],
        emergingFields: [
            { field: 'Solid-State Power Conversion', stage: 'Prototype → Niche', horizon: '3–6 yrs', tie: 'Next-gen semiconductor transformers that shrink footprint and bypass traditional steel shortages.' },
            { field: 'Small Modular Reactors (BWRX-300)', stage: 'Early Licensing', horizon: '5–10 yrs', tie: 'GE Vernova’s own SMR division gives embedded long-term nuclear optionality.' }
        ]
    },
    {
        symbol: 'ETN',
        name: 'Eaton Corporation',
        sectorId: 'grid-hardware',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Switchgear, Transformers & Liquid Cooling',
        price: 428.50,
        changePct: 0.64,
        ma50: 441.20,
        ma200: 408.50,
        high52w: 468.90,
        low52w: 311.92,
        rsi: 47,
        marketCapB: 168.4,
        peTTM: 39.4,
        forwardPE: 31.8,
        evEbitda: 27.2,
        revGrowthPct: 12.4,
        grossMarginPct: 38.2,
        opMarginPct: 21.5,
        roicPct: 17.8,
        debtToEquity: 0.52,
        fcfStatus: 'Consistent Cash Machine ($3.8B+ FCF)',
        beta: 1.16,
        shortInterestPct: 1.4,
        analystConsensus: { buy: 19, hold: 8, sell: 0 },
        insiderSignal: 'Steady Institutional Accumulation',
        nextCatalystDays: 40,
        nextCatalystLabel: 'Q4 Electrical Americas Backlog & New SC Plant Ramp (Feb 2027)',
        horizonCode: 'secular',
        horizonLabel: '1–5 Years (Steady Secular Compounder)',
        factorScores: { moat: 92, catalyst: 80, value: 56, balanceSheet: 90, scurve: 64, tactical: 76 },
        plainSummary: 'The electrical nervous system inside data centers, factories, and airplanes—making the switchgear, circuit breakers, transformers, and liquid cooling gear that keep high-voltage power safe.',
        principleConflict: {
            upset: { winner: 'Steady Compounder', overridden: 'Explosive Upset', explanation: 'Eaton is already well-loved by Wall Street, so it scores higher in Fortress mode than Upset mode—less surprise upside, far less blow-up risk.' },
            compounder: { winner: 'High-Margin Moat + Consistency', overridden: 'Bargain Valuation', explanation: '38% gross margins, 21%+ operating margins, and an Electrical Americas backlog up 33% justify paying a quality premium.' },
            value: { winner: 'Valuation Discipline', overridden: 'Quality Moat', explanation: 'Trading near 32x forward earnings leaves a thin Margin of Safety—Value mode waits for a market-wide dip.' },
            visionary: { winner: 'Thermal + Grid Bridge', overridden: 'Pure Moonshot', explanation: 'Expanding into liquid cooling keeps Eaton relevant as AI server racks get hotter over the next decade.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'High-Beta Torque', explanation: 'Textbook sleep-well anchor stock with lower volatility (Beta 1.16) than pure AI plays.' }
        },
        angles: {
            geopolitical: 'Massive U.S. manufacturing footprint (including new South Carolina transformer capacity) insulates it from tariffs and captures reshoring incentives.',
            sovereign: 'Captures federal grid-resilience grants, defense aerospace orders, and municipal utility upgrades.',
            supplyChain: 'Agnostic pick-and-shovel winner: whether Nvidia, AMD, or custom Amazon chips win AI, every data center hall still buys Eaton switchgear and power distribution.',
            financial: '38.2% gross margins and 17.8% ROIC show elite industrial pricing power. Sitting calmly ~3% under its 50-DMA (RSI 47)—neither overheated nor broken.',
            bullCase: '1) Electrical Americas backlog keeps compounding past 2027; 2) Liquid cooling cross-selling lifts revenue per AI megawatt; 3) Aerospace segment adds non-AI profit cushion.',
            bearCase: 'Pre-Mortem: Multi-year data-center pause collides with new industry capacity; commercial construction slump hits legacy electrical sales. Kill Switch: Electrical Americas book-to-bill ratio falls below 1.0x for two quarters.'
        },
        influencedBy: [
            { symbol: 'AMZN', relation: 'Cloud Capex Driver', why: 'AWS data-center capital budgets directly feed Eaton’s electrical backlog.' },
            { symbol: 'GEV', relation: 'Grid Cycle Bellwether', why: 'Utility order commentary from GEV sets investor sentiment for the entire electrical complex.' },
            { symbol: 'BA', relation: 'Aerospace Customer', why: 'Commercial jet build rates affect Eaton’s aerospace hydraulics and power segment.' }
        ],
        influences: [
            { symbol: 'VRT', relation: 'Data-Center Power/Cooling Peer', why: 'Eaton’s data-center order growth immediately moves Vertiv and thermal management peers.' },
            { symbol: 'HUBB', relation: 'Utility Gear Peer', why: 'Utility switchgear pricing trends read straight across to Hubbell.' },
            { symbol: 'POWL', relation: 'Substation Sympathy', why: 'Confirms whether heavy custom electrical equipment waitlists are staying tight.' }
        ],
        emergingFields: [
            { field: 'Direct-to-Chip Liquid Cooling', stage: 'Cost-Curve Crossover', horizon: '2–5 yrs', tie: 'Next-gen AI server racks draw too much heat for air cooling alone.' },
            { field: 'Microgrid & Vehicle-to-Grid Software', stage: 'Niche Industrial', horizon: '4–8 yrs', tie: 'Smart switchgear orchestrates batteries, solar, and backup power automatically.' }
        ]
    },
    {
        symbol: 'PWR',
        name: 'Quanta Services',
        sectorId: 'grid-hardware',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Grid Construction & Skilled Labor Chokepoint',
        price: 612.40,
        changePct: 0.92,
        ma50: 635.00,
        ma200: 572.00,
        high52w: 788.75,
        low52w: 363.01,
        rsi: 45,
        marketCapB: 90.2,
        peTTM: 54.0,
        forwardPE: 38.2,
        evEbitda: 31.5,
        revGrowthPct: 18.5,
        grossMarginPct: 15.6,
        opMarginPct: 7.4,
        roicPct: 14.1,
        debtToEquity: 0.61,
        fcfStatus: 'Strong ($1.8B+ Annual FCF)',
        beta: 1.24,
        shortInterestPct: 2.1,
        analystConsensus: { buy: 21, hold: 5, sell: 0 },
        insiderSignal: 'Neutral / Long-Term Management Alignment',
        nextCatalystDays: 55,
        nextCatalystLabel: 'FY27 Utility Transmission Backlog Update (Feb 2027)',
        horizonCode: 'secular',
        horizonLabel: '1–5 Years (Multi-Year Grid Buildout Compounder)',
        factorScores: { moat: 89, catalyst: 82, value: 48, balanceSheet: 82, scurve: 60, tactical: 78 },
        plainSummary: 'North America’s largest army of specialized high-voltage electrical line workers—the company utilities hire to physically build transmission lines, substations, and grid hookups.',
        principleConflict: {
            upset: { winner: 'Labor Monopoly Moat', overridden: 'High Valuation', explanation: 'You cannot outsource high-voltage linemen overseas—that scarce labor moat keeps PWR winning even at a rich multiple.' },
            compounder: { winner: 'Irreplaceable Labor Moat', overridden: 'Thin Contracting Margins', explanation: 'Normally contractors have weak moats, but Quanta’s union-trained workforce and utility relationships act like a real barrier to entry.' },
            value: { winner: 'Margin of Safety Warning', overridden: 'Secular Tailwind', explanation: '38x forward earnings is steep for an engineering contractor—Value mode demands patience for a deeper pullback.' },
            visionary: { winner: 'Physical Bottleneck', overridden: 'Software Scalability', explanation: 'Every 2046 energy vision (solar, nuclear, storage) physically requires Quanta’s crews to connect it.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'High-Risk Upside', explanation: 'Steady multi-year utility contracts make PWR a durable core infrastructure holding.' }
        },
        angles: {
            geopolitical: '100% insulated from foreign import competition—nobody can ship a U.S. high-voltage crew from overseas.',
            sovereign: 'Direct beneficiary of federal transmission-line permitting reforms, grid-hardening grants, and state utility capital budgets.',
            supplyChain: 'Downstream installation chokepoint: owns both engineering design and the rare licensed workforce required to string high-voltage wires.',
            financial: 'Trades ~22% below its 52-week high ($788) and slightly under its 50-DMA, giving a healthier pullback entry than mid-2026, though valuation stays rich.',
            bullCase: '1) Multi-year high-voltage interstate transmission mega-projects break ground; 2) Record utility capex cycles through 2030; 3) Bolt-on acquisitions expand electrical equipment self-supply.',
            bearCase: 'Pre-Mortem: Cost overruns on a fixed-price mega-project dent margins; high rates force utilities to stretch out grid upgrades. Kill Switch: Utility transmission capex budgets cut across top 5 U.S. customers.'
        },
        influencedBy: [
            { symbol: 'NEE', relation: 'Top Utility Customer', why: 'NextEra Energy and major utility capex plans directly feed Quanta’s order book.' },
            { symbol: 'GEV', relation: 'Upstream Gear Delivery', why: 'When transformer lead times ease slightly, Quanta can actually finish and bill delayed substation jobs.' }
        ],
        influences: [
            { symbol: 'EME', relation: 'Electrical Contractor Peer', why: 'Quanta’s backlog trends set the tone for EMCOR and specialty electrical builders.' },
            { symbol: 'MTZ', relation: 'Infrastructure Peer', why: 'MasTec moves closely on Quanta’s power-delivery margin updates.' }
        ],
        emergingFields: [
            { field: 'High-Voltage Direct Current (HVDC) Supergrids', stage: 'Niche Industrial', horizon: '3–8 yrs', tie: 'Long-distance super-lines linking windy/sunny plains to coastal cities and AI hubs.' }
        ]
    },
    {
        symbol: 'POWL',
        name: 'Powell Industries',
        sectorId: 'grid-hardware',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Asymmetric Sleeve (15% Sleeve)',
        supplyChainLayer: 'Custom Substations & Industrial Switchgear',
        price: 218.60,
        changePct: 1.45,
        ma50: 232.10,
        ma200: 210.40,
        high52w: 364.20,
        low52w: 158.30,
        rsi: 44,
        marketCapB: 2.64,
        peTTM: 17.8,
        forwardPE: 16.4,
        evEbitda: 12.1,
        revGrowthPct: 21.0,
        grossMarginPct: 28.4,
        opMarginPct: 16.8,
        roicPct: 29.5,
        debtToEquity: 0.0,
        fcfStatus: 'Debt-Free Cash Pile ($350M+ Cash)',
        beta: 1.68,
        shortInterestPct: 6.4,
        analystConsensus: { buy: 4, hold: 2, sell: 0 },
        insiderSignal: 'High Insider Ownership (~20%+)',
        nextCatalystDays: 42,
        nextCatalystLabel: 'Q1 FY27 Utility & Data-Center Order Intake (Early Feb 2027)',
        horizonCode: 'tactical',
        horizonLabel: '3–18 Months (Tactical Re-Rating + Backlog Execution)',
        factorScores: { moat: 80, catalyst: 86, value: 88, balanceSheet: 96, scurve: 58, tactical: 85 },
        plainSummary: 'A nimble, zero-debt Texas specialist that builds custom electrical control rooms and substations for utilities, LNG export terminals, and AI data centers—quietly earning ~30% ROIC at half the valuation of giant peers.',
        principleConflict: {
            upset: { winner: 'Under-Covered Value + Debt-Free Catalyst', overridden: 'Small-Cap Volatility', explanation: 'Only a handful of Wall Street analysts cover POWL, yet it carries zero debt, ~30% ROIC, and trades around 16x forward earnings—classic asymmetric mispricing.' },
            compounder: { winner: 'Zero Debt + 29% ROIC', overridden: 'Cyclical Oil/Gas History', explanation: 'Fortress balance sheet and surging utility/data-center mix overcome old concerns that Powell is only an oil-refinery stock.' },
            value: { winner: 'Margin of Safety + Cash Cushion', overridden: 'Cyclicality Fear', explanation: 'Trading ~40% off its 52-week high at ~12x EV/EBITDA with zero debt makes POWL a rare true Deep Value grid play.' },
            visionary: { winner: 'Cash-Flow Bridge', overridden: '2046 Moonshot', explanation: 'Not a sci-fi tech bet—but a super-clean profitable enabler of the next decade’s power buildout.' },
            barbell: { winner: 'Bridges Core & Asymmetric', overridden: 'Mega-Cap Liquidity', explanation: 'Smaller market cap ($2.6B) brings bigger daily swings, making it an ideal high-quality asymmetric pick.' }
        },
        angles: {
            geopolitical: 'Wins both ways on U.S. energy policy: benefits from domestic LNG export approvals AND grid electrification reshoring.',
            sovereign: 'Captures utility modernization spend and industrial reshoring without needing direct government handouts.',
            supplyChain: 'Custom-engineered electrical substations have long lead times and minimal off-the-shelf substitutes.',
            financial: 'Debt-free balance sheet, ~29.5% ROIC, ~16.4x forward P/E, and sitting calmly near its 200-DMA after cooling off from hype highs. Hard to find cleaner numbers in the grid sector.',
            bullCase: '1) Electric utility + data-center share of revenue crosses 50%, earning a permanent higher multiple; 2) Factory expansion adds throughput without debt; 3) Short sellers cover on steady margin beats.',
            bearCase: 'Pre-Mortem: Oil & LNG project delays create an order air-pocket; margins normalize down from peak 28% levels as rivals add capacity. Kill Switch: Gross margins fall below 22% alongside shrinking backlog.'
        },
        influencedBy: [
            { symbol: 'ETN', relation: 'Switchgear Industry Pricing', why: 'Eaton’s order trends signal whether custom electrical equipment pricing stays strong.' },
            { symbol: 'LNG', relation: 'Cheniere / LNG Capex', why: 'U.S. liquefied natural gas export buildouts remain a major Powell customer base.' }
        ],
        influences: [
            { symbol: 'WIRE', relation: 'Electrical Niche Peers', why: 'Signals small-cap electrical manufacturing demand across U.S. industrial sites.' },
            { symbol: 'VRT', relation: 'Data-Center Gear Read-Through', why: 'Powell’s data-center substation bookings validate smaller-tier cloud demand.' }
        ],
        emergingFields: [
            { field: 'Modular Data-Center Power Skids', stage: 'Cost-Curve Crossover', horizon: '2–5 yrs', tie: 'Pre-built plug-and-play electrical rooms cut AI campus construction time by months.' }
        ]
    },
    {
        symbol: 'VRT',
        name: 'Vertiv Holdings',
        sectorId: 'grid-hardware',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Core/Growth Hybrid',
        supplyChainLayer: 'Data-Center Thermal & Power Management',
        price: 114.20,
        changePct: -0.95,
        ma50: 124.80,
        ma200: 108.60,
        high52w: 155.84,
        low52w: 72.40,
        rsi: 42,
        marketCapB: 43.1,
        peTTM: 44.5,
        forwardPE: 29.8,
        evEbitda: 24.6,
        revGrowthPct: 24.0,
        grossMarginPct: 36.8,
        opMarginPct: 18.4,
        roicPct: 21.2,
        debtToEquity: 1.15,
        fcfStatus: 'Strong ($1.2B+ FCF)',
        beta: 1.82,
        shortInterestPct: 4.1,
        analystConsensus: { buy: 18, hold: 3, sell: 0 },
        insiderSignal: 'Balanced / Institutional Favorite',
        nextCatalystDays: 50,
        nextCatalystLabel: 'Q4 Liquid-Cooling Order Book & 2027 Guidance (Feb 2027)',
        horizonCode: 'tactical_secular',
        horizonLabel: '6–24 Months (AI Cooling Cycle) • 3–5 Yrs (Compounder)',
        factorScores: { moat: 84, catalyst: 87, value: 64, balanceSheet: 74, scurve: 80, tactical: 82 },
        plainSummary: 'The specialist keeping AI supercomputers from melting—making the liquid-cooling racks, backup power systems, and thermal units co-designed right alongside Nvidia’s hottest chips.',
        principleConflict: {
            upset: { winner: 'Thermal Bottleneck + Pullback', overridden: 'High Beta Volatility', explanation: 'Co-engineering with Nvidia makes VRT the direct liquid-cooling pick-and-shovel, and a 26% pullback off highs resets expectations.' },
            compounder: { winner: '21% ROIC + High Switching Costs', overridden: 'Higher Debt/Beta', explanation: 'Vertiv’s global field-service technician network creates sticky recurring revenue.' },
            value: { winner: 'Moderate Multiple Watch', overridden: 'AI Growth Hype', explanation: 'At ~30x forward earnings, Value mode prefers Powell or waits for sub-25x pullbacks.' },
            visionary: { winner: 'Liquid-Cooling S-Curve', overridden: 'Legacy Air-Cooling Base', explanation: 'AI rack heat density is forcing a 10-year physical upgrade across global data centers.' },
            barbell: { winner: 'Growth Enabler', overridden: 'Low-Volatility Safety', explanation: 'Beta of 1.82 means sharp swings—pair with steadier utilities/grid anchors.' }
        },
        angles: {
            geopolitical: 'Global manufacturing footprint lets it shift production between Mexico, U.S., and Europe as tariff rules evolve.',
            sovereign: 'Benefits from sovereign AI cloud buildouts in the U.S., Europe, and Middle East.',
            supplyChain: 'Direct thermal bottleneck: next-gen GPU racks cannot physically run on old air conditioning.',
            financial: '24% revenue growth, 36.8% gross margin, 21% ROIC, and currently resting right between its 50-DMA and 200-DMA (RSI 42).',
            bullCase: '1) Liquid cooling becomes standard on 70%+ of new AI clusters; 2) High-margin maintenance service contracts compound annually; 3) Debt continues dropping.',
            bearCase: 'Pre-Mortem: Big Tech designs in-house cooling or Eaton/Schneider steal share; AI capex slows sharply in 2027. Kill Switch: Organic orders drop YoY for two consecutive quarters.'
        },
        influencedBy: [
            { symbol: 'NVDA', relation: 'Direct Co-Design Partner', why: 'Nvidia’s next-gen chip thermal specs directly dictate Vertiv’s liquid-cooling order wave.' },
            { symbol: 'SMCI', relation: 'Server Rack Ecosystem', why: 'Liquid-cooled server rack shipments move in lockstep with Vertiv cooling gear.' },
            { symbol: 'META', relation: 'Hyperscaler Buyer', why: 'Meta and Google capex raises trigger instant rallies in Vertiv.' }
        ],
        influences: [
            { symbol: 'MOD', relation: 'Modine Thermal Sympathy', why: 'Vertiv’s liquid-cooling backlog numbers ripple straight into smaller cooling suppliers.' },
            { symbol: 'NVT', relation: 'nVent Enclosure Peer', why: 'Data-center power & rack enclosure demand tracks Vertiv’s commentary.' }
        ],
        emergingFields: [
            { field: 'Two-Phase Immersion Cooling', stage: 'Early Industrial', horizon: '3–7 yrs', tie: 'Submerging high-density servers in non-conductive liquid to cut cooling electricity by 40%.' }
        ]
    },
    {
        symbol: 'CLF',
        name: 'Cleveland-Cliffs',
        sectorId: 'grid-hardware',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Asymmetric / Contrarian Turnaround (15% Sleeve)',
        supplyChainLayer: 'Sole U.S. Electrical Steel (GOES) Monopoly',
        price: 12.39,
        changePct: 4.02,
        ma50: 12.18,
        ma200: 11.85,
        high52w: 16.90,
        low52w: 8.40,
        rsi: 56,
        marketCapB: 6.12,
        peTTM: null,
        forwardPE: 22.5,
        evEbitda: 9.2,
        revGrowthPct: -4.2,
        grossMarginPct: 7.4,
        opMarginPct: 1.2,
        roicPct: 2.1,
        debtToEquity: 1.18,
        fcfStatus: 'Tight / Turnaround Mode (High Debt Watch)',
        beta: 1.95,
        shortInterestPct: 11.4,
        analystConsensus: { buy: 5, hold: 7, sell: 2 },
        insiderSignal: 'CEO Historically Vocal Buyer on Deep Dips',
        nextCatalystDays: 45,
        nextCatalystLabel: 'U.S. Section 301 Tariff Ruling & Auto/GOES Pricing Update (Q1 2027)',
        horizonCode: 'catalyst',
        horizonLabel: '1–3 Years (Cyclical & Tariff Turnaround)',
        factorScores: { moat: 68, catalyst: 78, value: 86, balanceSheet: 32, scurve: 44, tactical: 74 },
        plainSummary: 'America’s largest flat-rolled steelmaker and the ONLY U.S. producer of the specialty magnetic steel (GOES) needed inside power transformers—a beaten-down turnaround carrying heavy debt.',
        principleConflict: {
            upset: { winner: 'Domestic Monopoly + Tariff Torque', overridden: 'Ugly Current Earnings', explanation: 'High short interest (11.4%) + sole U.S. GOES monopoly + $400M military contract create sharp upside torque if steel prices turn up.' },
            compounder: { winner: 'Balance-Sheet Safety OVERRIDES Monopoly', overridden: 'GOES Monopoly', explanation: 'DISQUALIFIED in Fortress mode! Thin 7% gross margins, negative trailing profits, and heavy debt violate Buffett’s #1 quality rule.' },
            value: { winner: 'Replacement-Cost Deep Value', overridden: 'Recent Earnings Slump', explanation: 'Trading near $12 (~9x normalized EV/EBITDA) well below what it would cost to rebuild its U.S. mills—classic deep-value contrarian setup.' },
            visionary: { winner: 'Legacy Steel Constraint', overridden: '2046 Tech Disruption', explanation: 'Solid-state transformers could eventually bypass GOES steel—making CLF a 1–3 year trade, NOT a 20-year hold.' },
            barbell: { winner: 'Capped 15% Speculative Turnaround', overridden: 'Core Safety', explanation: 'Strictly small-sleeve only—high debt and 1.95 beta mean it cannot sit in the 85% core.' }
        },
        angles: {
            geopolitical: 'One of the loudest direct beneficiaries of aggressive U.S. steel tariffs and Buy-American defense rules—and vulnerable if tariffs get struck down in court.',
            sovereign: 'Holds a $400M military steel supply contract through 2030 and sits squarely in line for potential Defense Production Act transformer-steel expansion.',
            supplyChain: 'Raw-to-specialized monopoly chokepoint for U.S. GOES transformer cores, though still heavily tied to cyclical U.S. auto sales.',
            financial: 'Classic balance-sheet warning sign: low margins, negative trailing earnings, 1.18 debt/equity, and 11.4% short interest. Recently bounced off $10.14 support to $12.39.',
            bullCase: '1) Court upholds Section 301 / excess-capacity tariffs, lifting domestic steel prices; 2) Transformer GOES contracts expand margins; 3) Debt paydown triggers short-squeeze re-rating.',
            bearCase: 'Pre-Mortem: U.S. auto slowdown crushes core sheet-steel volumes; debt interest eats cash flow; a rival builds a second U.S. GOES mill. Kill Switch: Hot-rolled steel prices stay depressed while net debt rises further.'
        },
        influencedBy: [
            { symbol: 'F', relation: 'Major Auto Customer', why: 'Ford and GM vehicle production volumes drive the majority of Cliffs’ steel shipments.' },
            { symbol: 'NUE', relation: 'U.S. Steel Pricing Peer', why: 'Nucor’s quarterly steel-price guidance immediately moves CLF.' },
            { symbol: 'GEV', relation: 'Downstream Transformer Demand', why: 'Domestic transformer factory expansions pull through high-margin GOES steel.' }
        ],
        influences: [
            { symbol: 'STLD', relation: 'Steel Sector Sympathy', why: 'Cliffs’ price-hike announcements often ripple across Steel Dynamics and U.S. steelmakers.' },
            { symbol: 'ETN', relation: 'Transformer Input Cost', why: 'Tight GOES pricing increases raw-material costs for U.S. transformer makers.' }
        ],
        emergingFields: [
            { field: 'Green Hydrogen Direct-Reduced Steel', stage: 'Grant-Funded Prototype', horizon: '5–10 yrs', tie: 'Low-carbon steelmaking backed by DOE industrial decarbonization grants.' }
        ]
    },

    // ==================== SECTOR 2: CRITICAL MINERALS ====================
    {
        symbol: 'MP',
        name: 'MP Materials',
        sectorId: 'critical-minerals',
        tier: 'Core Anchor',
        barbellRole: 'Core Minerals Anchor',
        supplyChainLayer: 'Only Scaled U.S. Mine-to-Magnet Chain',
        price: 51.11,
        changePct: 2.35,
        ma50: 56.40,
        ma200: 52.10,
        high52w: 100.25,
        low52w: 37.81,
        rsi: 44,
        marketCapB: 8.45,
        peTTM: null,
        forwardPE: 42.0,
        evEbitda: 34.0,
        revGrowthPct: 38.0,
        grossMarginPct: 26.5,
        opMarginPct: 4.5,
        roicPct: 4.2,
        debtToEquity: 0.78,
        fcfStatus: 'Inflecting Toward Positive as Texas Magnet Plant Ramps',
        beta: 1.92,
        shortInterestPct: 14.2,
        analystConsensus: { buy: 10, hold: 4, sell: 1 },
        insiderSignal: 'High Founder/Insider Alignment',
        nextCatalystDays: 48,
        nextCatalystLabel: 'Texas Magnet Factory Commercial Deliveries & Heavy REE Separation Update (Q1 2027)',
        horizonCode: 'catalyst',
        horizonLabel: '1–3 Years (Mine-to-Magnet Commercial Inflection)',
        factorScores: { moat: 86, catalyst: 94, value: 66, balanceSheet: 66, scurve: 84, tactical: 84 },
        plainSummary: 'The owner of Mountain Pass—America’s only scaled rare-earth mine and refining hub—now transitioning from selling raw rock into delivering finished U.S.-made permanent magnets for EVs, robots, and defense.',
        principleConflict: {
            upset: { winner: 'National-Security Monopoly + Short-Squeeze Fuel', overridden: 'Near-Term Earnings Noise', explanation: 'Down ~49% from its 52-week high with 14.2% short interest right as U.S. magnet deliveries and heavy rare-earth separation ramp up—classic asymmetric setup.' },
            compounder: { winner: 'Profitability Caution', overridden: 'Strategic Asset Value', explanation: 'Compounder mode likes the irreplaceable Mountain Pass asset, but waits for two quarters of steady free cash flow before ranking it above Eaton or GE Vernova.' },
            value: { winner: 'Pullback Discount vs. Strategic Replacement Cost', overridden: 'High Forward P/E', explanation: 'Cut nearly in half from $100 highs; hard to put a traditional P/E on a strategic factory just turning on.' },
            visionary: { winner: 'Robotics & Defense Magnet Backbone', overridden: 'Commodity Swings', explanation: 'Every humanoid robot, drone motor, and fighter jet needs rare-earth magnets—MP is building the Western platform.' },
            barbell: { winner: 'High-Conviction Asymmetric Core', overridden: 'Low Volatility', explanation: 'Sovereign backing limits total wipeout risk while commercial magnet scale offers multi-year upside.' }
        },
        angles: {
            geopolitical: 'Ground zero for the U.S.–China rare-earth licensing standoff. Every time Beijing slows magnet permits, Western automakers and defense primes line up at MP’s door.',
            sovereign: 'Backed by DoD Title III grants, DOE tax credits, and U.S. FEOC domestic-sourcing mandates that effectively force Western buyers to pay non-China premiums.',
            supplyChain: 'Uniquely integrated across all 3 chokepoints: Mining (Mountain Pass) → Midstream Chemical Separation → Finished Permanent Magnets (Fort Worth, TX).',
            financial: 'Sitting ~49% below its 52-week high ($100.25) and just under its 200-DMA, with high 14.2% short interest. Capital spending is peaking as commercial magnet revenue ramps.',
            bullCase: '1) U.S. or EU announces a formal rare-earth price floor / strategic stockpile; 2) Texas magnet factory hits GM and defense delivery milestones on time; 3) Heavy rare-earth (Dy/Tb) refining unlocks premium margins.',
            bearCase: 'Pre-Mortem: China dumps NdPr prices below $50/kg for two years; Texas magnet factory hits yield bugs and delays ramp. Kill Switch: Magnet plant misses commercial volume targets AND U.S. weakens FEOC rules.'
        },
        influencedBy: [
            { symbol: 'GM', relation: 'Anchor Magnet Customer', why: 'General Motors signed a foundational multi-year offtake deal for MP’s Texas magnets.' },
            { symbol: 'TSLA', relation: 'EV & Robotics Magnet Demand', why: 'Debates over rare-earth vs. rare-earth-free motors heavily sway MP sentiment.' },
            { symbol: 'REMX', relation: 'Rare-Earth Basket Flow', why: 'ETF inflows/outflows on China trade headlines move MP daily.' }
        ],
        influences: [
            { symbol: 'UUUU', relation: 'U.S. Rare-Earth Refining Peer', why: 'MP’s separation pricing and DOE news immediately lift or drop Energy Fuels.' },
            { symbol: 'USAR', relation: 'Domestic Magnet Challenger', why: 'Validates U.S. permanent magnet pricing power for earlier-stage domestic rivals.' },
            { symbol: 'LYSDY', relation: 'Ex-China Benchmark Peer', why: 'Moves inversely or in tandem on global ex-China rare-earth supply headlines.' }
        ],
        emergingFields: [
            { field: 'Humanoid Robotics Actuators', stage: 'Early Industrial', horizon: '3–8 yrs', tie: 'Each humanoid robot requires dozens of high-strength neodymium permanent magnets.' },
            { field: 'Closed-Loop Magnet Recycling', stage: 'Pilot Scale', horizon: '2–5 yrs', tie: 'Reclaiming rare earths from scrap magnets cuts mining waste and boosts margins.' }
        ]
    },
    {
        symbol: 'UUUU',
        name: 'Energy Fuels',
        sectorId: 'critical-minerals',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Asymmetric Sleeve (15% Sleeve)',
        supplyChainLayer: 'Unique U.S. Uranium + Rare-Earth Processing Mill',
        price: 7.85,
        changePct: 2.10,
        ma50: 8.20,
        ma200: 7.45,
        high52w: 11.40,
        low52w: 4.55,
        rsi: 48,
        marketCapB: 1.56,
        peTTM: null,
        forwardPE: 28.5,
        evEbitda: 21.0,
        revGrowthPct: 62.0,
        grossMarginPct: 34.0,
        opMarginPct: -6.5,
        roicPct: -3.2,
        debtToEquity: 0.02,
        fcfStatus: 'Zero Debt + Solid Cash Cushion (~$200M+ Liquidity)',
        beta: 1.75,
        shortInterestPct: 9.8,
        analystConsensus: { buy: 6, hold: 1, sell: 0 },
        insiderSignal: 'Steady Insider Holding',
        nextCatalystDays: 38,
        nextCatalystLabel: 'White Mesa Heavy Rare-Earth Commercial Scale & EU Magnet Partnership Update (Q1 2027)',
        horizonCode: 'catalyst',
        horizonLabel: '1–3 Years (Dual Uranium + Rare-Earth Processing Ramp)',
        factorScores: { moat: 78, catalyst: 91, value: 76, balanceSheet: 80, scurve: 80, tactical: 82 },
        plainSummary: 'The only licensed conventional uranium AND rare-earth chemical processing mill operating in the United States (White Mesa, Utah)—giving you two national-security bottlenecks in one debt-free stock.',
        principleConflict: {
            upset: { winner: 'Dual-Catalyst Bottleneck + Zero Debt', overridden: 'Small Size / Negative Trailing EPS', explanation: 'Rare combination: plays BOTH the nuclear-fuel revival AND ex-China heavy rare-earth refining—with almost zero debt to protect the downside.' },
            compounder: { winner: 'Proven Profit Requirement', overridden: 'Irreplaceable Permit Moat', explanation: 'Compounder mode admires the zero-debt balance sheet and impossible-to-replicate mill license, but waits for consistent positive operating profit.' },
            value: { winner: 'Clean Balance Sheet + Strategic Asset Floor', overridden: 'Commodity Volatility', explanation: 'Holding hard uranium inventory plus a licensed U.S. chemical mill with no debt creates a real asset floor.' },
            visionary: { winner: 'Circular Midstream Refinery Archetype', overridden: 'Early Commercial Scale', explanation: 'White Mesa is the exact blueprint for future Western multi-mineral refining hubs.' },
            barbell: { winner: 'Prime 15% Asymmetric Sleeve', overridden: 'Core Stability', explanation: 'Volatile small-cap ($1.56B), but zero debt makes it one of the cleanest asymmetric tickets in minerals.' }
        },
        angles: {
            geopolitical: 'Directly rides two geopolitical tailwinds at once: Western bans on Russian uranium AND EU/U.S. urgency to secure non-Chinese heavy rare earths (highlighted by its late-2026 European magnet supply tie-up).',
            sovereign: 'Strong alignment with U.S. DOE critical-mineral separation grants, EU RESourceEU sourcing, and domestic nuclear-fuel stockpiling.',
            supplyChain: 'Midstream chemical separation bottleneck—trying to permit a brand-new radioactive-capable mineral mill in the U.S. today would take 15+ years.',
            financial: 'Virtually zero debt (~0.02 D/E) and ~$200M+ liquidity cushion protect against near-term dilution. Trading calmly near its 50/200-DMA.',
            bullCase: '1) Commercial-scale heavy rare-earth separation proves out at White Mesa; 2) Uranium contract deliveries lift revenue into sustained profit; 3) EU/U.S. joint-purchasing deal locks in multi-year offtake.',
            bearCase: 'Pre-Mortem: Heavy rare-earth feedstock supply faces delays in Africa/Australia; uranium spot prices slump; secondary share offerings fund Phase 2 buildout. Kill Switch: Rare-earth separation project stalls or debt spikes.'
        },
        influencedBy: [
            { symbol: 'CCJ', relation: 'Uranium Market Leader', why: 'Cameco’s uranium pricing and utility contract updates directly move UUUU’s fuel valuation.' },
            { symbol: 'MP', relation: 'U.S. Rare-Earth Benchmark', why: 'Policy announcements on U.S. rare-earth price floors move MP and UUUU together.' }
        ],
        influences: [
            { symbol: 'UEC', relation: 'U.S. Uranium Peer', why: 'Domestic uranium mining/processing volume updates read across to Uranium Energy Corp.' },
            { symbol: 'USAR', relation: 'Ex-China Magnet Ecosystem', why: 'Confirms whether U.S. midstream oxide supply can actually feed domestic magnet plants.' }
        ],
        emergingFields: [
            { field: 'Medical Radioisotopes (Cancer Therapy)', stage: 'Lab → Pilot', horizon: '4–8 yrs', tie: 'Bonus optionality: recovering scarce medical isotopes from mineral processing streams.' },
            { field: 'Monazite Byproduct Recovery', stage: 'Early Industrial', horizon: '2–5 yrs', tie: 'Extracting rare earths from existing heavy mineral sands without digging new mines.' }
        ]
    },
    {
        symbol: 'USAR',
        name: 'USA Rare Earth',
        sectorId: 'critical-minerals',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Moonshot / Venture Sleeve (Max 2–3%)',
        supplyChainLayer: 'Domestic Magnet Factory & Heavy REE Optionality',
        price: 11.40,
        changePct: 3.15,
        ma50: 12.60,
        ma200: 10.90,
        high52w: 22.80,
        low52w: 6.90,
        rsi: 46,
        marketCapB: 1.15,
        peTTM: null,
        forwardPE: null,
        evEbitda: null,
        revGrowthPct: 0.0,
        grossMarginPct: 0.0,
        opMarginPct: -85.0,
        roicPct: -22.0,
        debtToEquity: 0.35,
        fcfStatus: 'Pre-Revenue / Grant & Financing Dependent (Dilution Watch)',
        beta: 2.35,
        shortInterestPct: 16.5,
        analystConsensus: { buy: 3, hold: 2, sell: 0 },
        insiderSignal: 'Early-Stage Sponsor Ownership',
        nextCatalystDays: 60,
        nextCatalystLabel: 'Stillwater Oklahoma Magnet Line Commissioning & Commerce/DOE Financing Milestones (H1 2027)',
        horizonCode: 'moonshot',
        horizonLabel: '3–7+ Years (High-Risk Early Industrial Buildout)',
        factorScores: { moat: 60, catalyst: 84, value: 52, balanceSheet: 34, scurve: 86, tactical: 68 },
        plainSummary: 'An early-stage U.S. challenger building a sintered permanent magnet factory in Oklahoma with long-term plans for a Texas heavy rare-earth deposit—pure policy-backed upside paired with real cash-burn risk.',
        principleConflict: {
            upset: { winner: 'High-Torque Policy Optionality', overridden: 'Pre-Revenue Risk', explanation: 'Up to $1.6B in potential federal financing leverage gives explosive upset torque—but only if sized tiny with a strict Kill Switch.' },
            compounder: { winner: 'Cash-Flow Safety OVERRIDES Story', overridden: 'Domestic Magnet Potential', explanation: 'FAILS Fortress Compounder screen—pre-revenue companies with high cash burn belong nowhere near a conservative core.' },
            value: { winner: 'Zero Earnings Floor Warning', overridden: '50% Drawdown From Highs', explanation: 'A 50% drop is not automatically "value" when a business does not generate profits yet.' },
            visionary: { winner: '2046 Circular Magnet Challenger', overridden: 'Balance-Sheet Risk', explanation: 'Visionary mode tracks USAR closely—while flashing a bright Timing Trap / Dilution warning.' },
            barbell: { winner: 'Tiny Venture Slice Only', overridden: 'Core Safety', explanation: 'Textbook 1%–2% asymmetric lottery ticket inside the 15% sleeve—never bet the farm.' }
        },
        angles: {
            geopolitical: 'Pure play on U.S. decoupling from Chinese magnet monopolies and binding defense FEOC rules.',
            sovereign: 'Heavily dependent on converting proposed federal/Commerce funding packages into actual appropriated cash and loan guarantees.',
            supplyChain: 'Downstream magnet manufacturing (Oklahoma) aiming to scale ahead of its much slower upstream Texas mine.',
            financial: 'Pre-revenue with high short interest (16.5%) and high beta (2.35). Watch quarterly cash burn and share dilution closely.',
            bullCase: '1) Oklahoma magnet line ships qualified commercial batches in 2027; 2) Non-dilutive government loan/grant closes cleanly; 3) Defense prime signs multi-year magnet offtake.',
            bearCase: 'Pre-Mortem: Factory commissioning drags 18 months late while cash runs low, forcing brutal equity dilution. Kill Switch: Federal financing package collapses or commercial magnet output slips past 2028.'
        },
        influencedBy: [
            { symbol: 'MP', relation: 'Sector Valuation Anchor', why: 'MP Materials’ execution sets the market’s trust level for all U.S. magnet builders.' },
            { symbol: 'UUUU', relation: 'Feedstock Partner Potential', why: 'Non-Chinese oxide refining progress determines whether USAR has clean inputs.' }
        ],
        influences: [
            { symbol: 'NB', relation: 'U.S. Critical Mineral Juniors', why: 'Federal financing wins for USAR lift sentiment across early-stage domestic mineral developers.' }
        ],
        emergingFields: [
            { field: 'Domestic Defense Magnet Supply Chains', stage: 'Grant-Funded Prototype', horizon: '3–7 yrs', tie: 'Eliminating foreign rare-earth magnets from U.S. drones, missiles, and radar.' }
        ]
    },

    // ==================== SECTOR 3: ALLIED SHIPBUILDING & MARITIME ====================
    {
        symbol: 'HII',
        name: 'Huntington Ingalls Industries',
        sectorId: 'allied-maritime',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Largest U.S. Naval Shipbuilder + USV Autonomy Software',
        price: 236.40,
        changePct: 0.78,
        ma50: 242.50,
        ma200: 228.90,
        high52w: 292.40,
        low52w: 176.20,
        rsi: 49,
        marketCapB: 9.28,
        peTTM: 15.8,
        forwardPE: 14.2,
        evEbitda: 11.4,
        revGrowthPct: 6.5,
        grossMarginPct: 14.1,
        opMarginPct: 6.4,
        roicPct: 10.2,
        debtToEquity: 0.68,
        fcfStatus: 'Recovering Steadily (~$600M+ FCF + ~2.3% Dividend)',
        beta: 0.78,
        shortInterestPct: 2.6,
        analystConsensus: { buy: 8, hold: 5, sell: 1 },
        insiderSignal: 'Steady Dividend & Buyback Commitment',
        nextCatalystDays: 44,
        nextCatalystLabel: 'FY27 Defense Appropriations & Distributed Shipbuilding Rollout (Q1 2027)',
        horizonCode: 'tactical_secular',
        horizonLabel: '6–24 Months (Valuation Recovery + FY27 Budget) • 3–5 Yrs',
        factorScores: { moat: 90, catalyst: 84, value: 88, balanceSheet: 78, scurve: 72, tactical: 84 },
        plainSummary: 'America’s largest military shipbuilder (aircraft carriers, nuclear subs, destroyers) PLUS an underrated Mission Technologies division whose Odyssey autonomy software already runs on 35+ unmanned sea vessels.',
        principleConflict: {
            upset: { winner: 'Hidden Autonomy Layer Inside Cheap Legacy Stock', overridden: 'Slow Legacy Growth', explanation: 'Market prices HII like a sleepy 14x shipyard while ignoring its Odyssey USV software and the $59.9B FY27 NDAA tailwind.' },
            compounder: { winner: 'Impossible-to-Replicate Shipyard Moat', overridden: 'Modest Operating Margins', explanation: 'Nobody is building a competing nuclear aircraft carrier yard—plus low Beta (0.78) and a steady dividend anchor portfolios.' },
            value: { winner: 'True Deep Value (~14x Forward P/E)', overridden: 'Labor Headwinds', explanation: 'Trades at a steep discount to broader defense peers while sitting on a ~$48B+ multi-year backlog.' },
            visionary: { winner: 'Distributed Yards + USV Autonomy Bridge', overridden: 'Legacy Hull Base', explanation: 'Combines traditional naval steel with the exact software-defined sea drones mandated in FY27.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'Hyper-Growth', explanation: 'Rare pick that works in Fortress, Value, AND Barbell core sleeves simultaneously.' }
        },
        angles: {
            geopolitical: 'Direct backbone of U.S. Indo-Pacific naval deterrence and Red Sea sea-lane defense—strong bipartisan backing even in a divided Congress.',
            sovereign: 'Squarely positioned for the $59.9B+ FY27 NDAA shipbuilding package, Distributed Shipbuilding Sec. 1016, and USV autonomy Sec. 219.',
            supplyChain: 'Monopoly-grade final assembly shipyards + growing software/autonomy tier (Odyssey).',
            financial: 'Trades at just ~14.2x forward earnings and 11.4x EV/EBITDA with a ~2.3% dividend and low 0.78 beta. Calmly consolidating near its 50-DMA.',
            bullCase: '1) Older inflation-squeezed Navy contracts roll off into newly repriced higher-margin hulls; 2) Distributed module fabricators speed up yard throughput; 3) Mission Tech USV awards accelerate.',
            bearCase: 'Pre-Mortem: Chronic marine welder shortages keep delivery schedules delayed and compress shipyard margins; continuing budget resolutions stall new starts. Kill Switch: Shipbuilding operating margins drop below 4.5% for two straight quarters.'
        },
        influencedBy: [
            { symbol: 'GD', relation: 'Naval Sub Co-Producer', why: 'General Dynamics’ submarine supply-chain updates mirror HII’s yard labor and parts constraints.' },
            { symbol: 'BWXT', relation: 'Nuclear Reactor Supplier', why: 'BWXT builds the nuclear propulsion cores that go inside HII’s submarines and carriers.' },
            { symbol: 'ITA', relation: 'Defense Budget Sentiment', why: 'Congressional appropriations headlines move the entire defense ETF.' }
        ],
        influences: [
            { symbol: 'KTOS', relation: 'Unmanned Defense Sympathy', why: 'Navy unmanned maritime contract momentum validates attritable drone demand.' },
            { symbol: 'LHX', relation: 'Naval Sensors & Comms', why: 'Faster ship deliveries pull through L3Harris maritime electronics and radar.' }
        ],
        emergingFields: [
            { field: 'GPS-Denied Autonomous Sea Fleets (USVs/UUVs)', stage: 'Niche Industrial', horizon: '2–5 yrs', tie: 'Odyssey autonomy suite turns standard hulls into uncrewed smart vessels.' },
            { field: 'Robotic Modular Ship Fabrication', stage: 'Policy-Driven Overhaul', horizon: '3–7 yrs', tie: 'Inland automated factories snapping standardized ship modules together.' }
        ]
    },
    {
        symbol: 'GD',
        name: 'General Dynamics',
        sectorId: 'allied-maritime',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Submarine Yard Leader + Defense IT + Gulfstream',
        price: 304.20,
        changePct: 0.42,
        ma50: 309.80,
        ma200: 296.40,
        high52w: 332.50,
        low52w: 254.10,
        rsi: 48,
        marketCapB: 83.4,
        peTTM: 21.8,
        forwardPE: 18.6,
        evEbitda: 15.2,
        revGrowthPct: 9.2,
        grossMarginPct: 16.4,
        opMarginPct: 10.4,
        roicPct: 13.8,
        debtToEquity: 0.42,
        fcfStatus: 'Dividend Aristocrat ($4.2B+ FCF)',
        beta: 0.65,
        shortInterestPct: 1.1,
        analystConsensus: { buy: 16, hold: 6, sell: 0 },
        insiderSignal: 'Rock-Solid Dividend Growth',
        nextCatalystDays: 35,
        nextCatalystLabel: 'Q4 Marine Systems Margin & Virginia/Columbia Sub Deliveries (Jan 2027)',
        horizonCode: 'secular',
        horizonLabel: '1–5 Years (Low-Volatility Fortress Compounder)',
        factorScores: { moat: 91, catalyst: 74, value: 78, balanceSheet: 92, scurve: 52, tactical: 79 },
        plainSummary: 'The rock-steady naval and defense titan—owner of Electric Boat (America’s premier submarine builder), Bath Iron Works, Gulfstream jets, and massive defense IT contracts.',
        principleConflict: {
            upset: { winner: 'Steady Core', overridden: 'Explosive Upset', explanation: 'GD will not triple overnight—it shines in Fortress and Barbell modes rather than Upset Hunter.' },
            compounder: { winner: 'Dividend Aristocrat + Naval Moat', overridden: 'Hyper-Growth', explanation: 'Low 0.65 beta, ~$95B backlog, 0.42 debt/equity, and 30+ years of dividend hikes make GD a textbook Fortress Compounder.' },
            value: { winner: 'Reasonable 18.6x Forward Multiple', overridden: 'Deep Distress Discount', explanation: 'Fairly priced quality with solid margin of safety.' },
            visionary: { winner: 'Legacy Anchor', overridden: 'Early-Stage S-Curve', explanation: 'Provides stable cash flow while smaller peers chase autonomous sea tech.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'Speculative Upside', explanation: 'One of the calmest ballast stocks in the entire workbench.' }
        },
        angles: {
            geopolitical: 'Cornerstone of AUKUS allied submarine pact (U.S./UK/Australia) and NATO European land-defense restocking.',
            sovereign: 'Top recipient of multi-decade Navy submarine appropriations ($59.9B+ FY27 shipbuilding bill).',
            supplyChain: 'Unmatched submarine manufacturing moat; bottlenecked mainly by sub-tier parts suppliers now receiving federal DPA relief.',
            financial: '18.6x forward P/E, 0.42 debt/equity, 0.65 beta, $4B+ free cash flow. Calmly resting near its 50-DMA.',
            bullCase: '1) Marine Systems supply-chain fixes lift submarine margins; 2) Gulfstream G700/G800 deliveries boost cash flow; 3) Allied AUKUS funding adds decade-long visibility.',
            bearCase: 'Pre-Mortem: Defense budget efficiency reviews tighten fixed-price margins; corporate jet demand cools in a recession. Kill Switch: Marine backlog stalls AND Gulfstream margins roll over.'
        },
        influencedBy: [
            { symbol: 'BWXT', relation: 'Submarine Nuclear Cores', why: 'Submarine delivery schedules rely on BWXT reactor components.' },
            { symbol: 'HII', relation: 'Joint Submarine Partner', why: 'Shares Virginia-class submarine module production with HII.' }
        ],
        influences: [
            { symbol: 'HII', relation: 'Naval Peer', why: 'GD’s Marine Systems margin read-through sets expectations for HII.' },
            { symbol: 'LMT', relation: 'Prime Defense Peer', why: 'Signals broader Pentagon budget health across large defense primes.' }
        ],
        emergingFields: [
            { field: 'Undersea Autonomous Docking & Defense IT', stage: 'Niche Industrial', horizon: '3–7 yrs', tie: 'Submarines acting as motherships launching uncrewed undersea drones.' }
        ]
    },
    {
        symbol: 'BWXT',
        name: 'BWX Technologies',
        sectorId: 'allied-maritime',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Sole U.S. Naval Nuclear Reactor Monopoly + SMR Parts',
        price: 126.78,
        changePct: 2.98,
        ma50: 132.40,
        ma200: 138.90,
        high52w: 178.50,
        low52w: 109.20,
        rsi: 46,
        marketCapB: 11.61,
        peTTM: 37.8,
        forwardPE: 31.2,
        evEbitda: 24.4,
        revGrowthPct: 11.8,
        grossMarginPct: 25.4,
        opMarginPct: 15.6,
        roicPct: 16.4,
        debtToEquity: 1.05,
        fcfStatus: 'Reliable Government Cash Flow ($260M+ FCF)',
        beta: 0.92,
        shortInterestPct: 2.4,
        analystConsensus: { buy: 9, hold: 2, sell: 0 },
        insiderSignal: 'Stable Institutional Core',
        nextCatalystDays: 52,
        nextCatalystLabel: 'Q4 Naval + Commercial Nuclear Backlog Update (Feb 2027)',
        horizonCode: 'secular',
        horizonLabel: '1–5 Years (Dual Naval + Nuclear Renaissance Compounder)',
        factorScores: { moat: 96, catalyst: 84, value: 64, balanceSheet: 78, scurve: 82, tactical: 83 },
        plainSummary: 'The ONLY company licensed to manufacture nuclear reactors and fuel for U.S. Navy submarines and aircraft carriers—AND the top pick-and-shovel parts maker for commercial small nuclear reactors.',
        principleConflict: {
            upset: { winner: 'Double-Theme Monopoly + 27% Pullback', overridden: 'Rich Multiple', explanation: 'Rare bridge uniting Sector 3 (Naval Shipbuilding) AND Next-Wave 1 (Nuclear SMRs)—down ~27% YoY into a calm entry zone.' },
            compounder: { winner: '96/100 Monopoly Moat', overridden: 'Moderate Debt', explanation: 'Literally nobody else holds the security clearances and nuclear-grade factories to supply the U.S. Navy.' },
            value: { winner: 'Valuation Watch', overridden: 'Monopoly Moat', explanation: 'At ~31x forward P/E, Value mode respects the pullback from $178 highs but still sees moderate valuation stretch.' },
            visionary: { winner: 'Agnostic SMR Pick-and-Shovel', overridden: 'Single-Design Risk', explanation: 'Instead of guessing which tiny SMR startup survives, BWXT sells the precision nuclear parts to multiple winners.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'High Volatility', explanation: 'Low 0.92 beta with massive sovereign revenue visibility makes BWXT an elite anchor.' }
        },
        angles: {
            geopolitical: 'Direct beneficiary of AUKUS nuclear submarine builds AND Western nuclear power revival.',
            sovereign: 'Paid directly by the U.S. Navy and DOE—with multi-year appropriated funding and nuclear medical isotope contracts.',
            supplyChain: 'Extreme chokepoint: nuclear-grade fabrication takes decades of NRC/Navy licensing to replicate.',
            financial: 'Down ~27% from 2025/2026 highs ($178.50) to $126.78 while earnings keep compounding—one of the cleanest risk/reward pullbacks in nuclear & defense.',
            bullCase: '1) AUKUS submarine reactor orders stack on top of U.S. Columbia-class builds; 2) Commercial SMR component orders accelerate; 3) Nuclear medicine isotopes become a high-margin third leg.',
            bearCase: 'Pre-Mortem: Heavy capex for new commercial nuclear lines weighs on near-term free cash flow; Navy slows submarine build tempo. Kill Switch: Government Operations margins compress below 17%.'
        },
        influencedBy: [
            { symbol: 'GD', relation: 'Submarine Yard Pull-Through', why: 'General Dynamics’ submarine build cadence sets BWXT’s core government volumes.' },
            { symbol: 'CEG', relation: 'Commercial Nuclear Sentiment', why: 'Broad nuclear power rallies lift BWXT’s commercial SMR valuation.' }
        ],
        influences: [
            { symbol: 'OKLO', relation: 'SMR Supply-Chain Read-Through', why: 'BWXT’s commentary on commercial SMR parts orders shows whether startups are actually building hardware.' },
            { symbol: 'LEU', relation: 'Nuclear Fuel Peer', why: 'Moves alongside Centrus on DOE nuclear fuel and defense micro-reactor news.' }
        ],
        emergingFields: [
            { field: 'Space & Defense Micro-Reactors (Project Pele)', stage: 'Grant-Funded Prototype', horizon: '4–9 yrs', tie: 'Building transportable micro-nuclear reactors for remote military bases and lunar/space propulsion.' }
        ]
    },
    {
        symbol: 'KTOS',
        name: 'Kratos Defense & Security',
        sectorId: 'allied-maritime',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Asymmetric Sleeve (15% Sleeve)',
        supplyChainLayer: 'Low-Cost Attritable Drones, Hypersonics & Unmanned Systems',
        price: 33.65,
        changePct: 3.25,
        ma50: 36.80,
        ma200: 54.20,
        high52w: 134.00,
        low52w: 25.65,
        rsi: 62,
        marketCapB: 6.29,
        peTTM: 285.7,
        forwardPE: 58.0,
        evEbitda: 44.0,
        revGrowthPct: 16.5,
        grossMarginPct: 26.2,
        opMarginPct: 4.1,
        roicPct: 3.2,
        debtToEquity: 0.16,
        fcfStatus: 'Reinvesting Heavy Capex Into Drone Production',
        beta: 1.54,
        shortInterestPct: 7.4,
        analystConsensus: { buy: 10, hold: 4, sell: 0 },
        insiderSignal: 'Consistent Management Focus',
        nextCatalystDays: 32,
        nextCatalystLabel: 'Pentagon Drone Procurement Reviews & $400M Hypersonic Pipeline Update (Jan 2027)',
        horizonCode: 'catalyst',
        horizonLabel: '1–3 Years (Unmanned Production Scaling)',
        factorScores: { moat: 74, catalyst: 88, value: 44, balanceSheet: 78, scurve: 88, tactical: 76 },
        plainSummary: 'The builder of affordable, mass-producible unmanned military drones, jet engines for drones, and hypersonic test systems—down roughly 75% from its January hype peak even while sales keep climbing.',
        principleConflict: {
            upset: { winner: '75% Valuation Reset + Pentagon Drone Shift', overridden: 'Sky-High Trailing P/E', explanation: 'Classic post-hype reset: Kratos got way ahead of itself at $134, crashed back to ~$33 while revenue actually grew, and sits directly in the Pentagon’s shift to cheap unmanned systems.' },
            compounder: { winner: 'Profitability & Multiple Discipline', overridden: 'Unmanned Tech Edge', explanation: 'A 285x trailing P/E and 4% operating margin fail Fortress Compounder standards until full-rate production widens margins.' },
            value: { winner: 'Multiple Still Stretched', overridden: 'Huge Price Drop', explanation: 'Even down 75% from highs, ~58x forward P/E is NOT cheap on traditional value math—Value mode stays patient.' },
            visionary: { winner: 'Attritable Autonomous Warfare S-Curve', overridden: 'Near-Term Margin Noise', explanation: 'Modern warfare is shifting permanently from $100M crewed jets to swarms of $2M unmanned systems—Kratos is already flying real hardware.' },
            barbell: { winner: 'Asymmetric Sleeve (15% Sleeve)', overridden: 'Core Safety', explanation: 'Clean balance sheet (0.16 debt/equity) helps survival, but high valuation keeps it strictly in the asymmetric bucket.' }
        },
        angles: {
            geopolitical: 'Directly reflects lessons from Ukraine, the Red Sea, and Pacific deterrence: militaries need thousands of affordable unmanned systems fast.',
            sovereign: 'Aligned with FY27 NDAA unmanned/autonomy push and accelerating Pentagon "buy in weeks, not years" drone directives.',
            supplyChain: 'Builds both unmanned air/sea drone platforms AND the small jet turbines that power rival drones (pick-and-shovel engine edge).',
            financial: 'Low debt (0.16 D/E) and solid 16.5% revenue growth, but still expensive on earnings (~58x forward P/E) despite falling 75% off its January $134 spike.',
            bullCase: '1) Valkyrie or allied drone program converts from test batches into multi-hundred-unit production; 2) Hypersonic $400M+ pipeline ramps; 3) Operating margins double toward 10%+.',
            bearCase: 'Pre-Mortem: Defense software startups (Anduril/Shield AI) win key unmanned contracts instead; valuation compresses further toward normal defense multiples (~20x). Kill Switch: Unmanned division backlog shrinks or equity raised at lows.'
        },
        influencedBy: [
            { symbol: 'AVAV', relation: 'Unmanned Drone Peer', why: 'AeroVironment’s Pentagon contract wins or cuts immediately move KTOS.' },
            { symbol: 'PLTR', relation: 'Defense Tech Sentiment', why: 'Risk-on/risk-off swings in high-multiple defense tech stocks pull KTOS along.' }
        ],
        influences: [
            { symbol: 'AVAV', relation: 'Drone Ecosystem Sympathy', why: 'Kratos’ Pentagon production commentary reads straight across to unmanned peers.' },
            { symbol: 'LHX', relation: 'Defense Electronics Partner', why: 'Unmanned swarm adoption pulls through electronic warfare and secure comms.' }
        ],
        emergingFields: [
            { field: 'Autonomous Collaborative Combat Swarms', stage: 'Niche Industrial', horizon: '2–6 yrs', tie: 'AI-coordinated air and sea drones operating together without GPS.' }
        ]
    },
    {
        symbol: 'PLTR',
        name: 'Palantir Technologies',
        sectorId: 'allied-maritime',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'High-Valuation Visionary Sleeve',
        supplyChainLayer: 'Defense & Industrial AI Command-and-Control Software',
        price: 112.50,
        changePct: -1.10,
        ma50: 118.40,
        ma200: 96.80,
        high52w: 144.20,
        low52w: 62.10,
        rsi: 46,
        marketCapB: 256.0,
        peTTM: 185.0,
        forwardPE: 112.0,
        evEbitda: 128.0,
        revGrowthPct: 34.0,
        grossMarginPct: 81.2,
        opMarginPct: 24.5,
        roicPct: 22.0,
        debtToEquity: 0.04,
        fcfStatus: 'Cash Machine ($1.8B+ FCF, $5B+ Cash, Zero Debt)',
        beta: 2.15,
        shortInterestPct: 3.1,
        analystConsensus: { buy: 9, hold: 11, sell: 5 },
        insiderSignal: 'Routine Founder Planned Sales',
        nextCatalystDays: 43,
        nextCatalystLabel: 'Q4 U.S. Commercial AIP & Navy/DoD Software Awards (Feb 2027)',
        horizonCode: 'secular',
        horizonLabel: '3–7 Years (Platform Compounder — Valuation Sensitive)',
        factorScores: { moat: 90, catalyst: 84, value: 18, balanceSheet: 98, scurve: 94, tactical: 56 },
        plainSummary: 'The operating system for military decision-making and complex industrial supply chains—turning messy satellite, sensor, and factory data into real-time action for the Pentagon and Fortune 500 companies.',
        principleConflict: {
            upset: { winner: 'Software Monopoly vs. Crowded Price', overridden: 'Under-the-Radar Mispricing', explanation: 'Everyone knows Palantir now—its software moat is elite, but at >100x forward earnings it is no longer an overlooked upset.' },
            compounder: { winner: 'Valuation Guardrail vs. Elite Software Moat', overridden: 'Pure Growth Hype', explanation: '81% gross margins and zero debt are gorgeous, but paying 112x forward earnings lowers the Compounder score until valuation cools.' },
            value: { winner: 'Margin of Safety OVERRIDES Everything', overridden: 'AI Software Moat', explanation: 'Classic Deep Value warning: "World-class business, priced for perfection." Value mode waits for a major multiple reset.' },
            visionary: { winner: '2046 AI Operating System Archetype', overridden: 'Near-Term Valuation Multiple', explanation: 'Visionary mode scores PLTR near the top because it already looks like a 2046 household-name platform owner.' },
            barbell: { winner: 'Capped Growth Position', overridden: 'Value Floor', explanation: 'High valuation risk (Beta 2.15) means sizing carefully despite its zero-debt fortress balance sheet.' }
        },
        angles: {
            geopolitical: 'Direct winner from global fragmentation: allied militaries, NATO logistics, and reshoring factories all run on Palantir’s Gotham and Foundry platforms.',
            sovereign: 'Deeply embedded in U.S. Army, Navy maritime command, and intelligence budgets with sticky multi-year renewals.',
            supplyChain: 'The high-margin software brain sitting on top of physical ships, drones, factories, and power grids.',
            financial: '81% gross margins, zero debt, 34% revenue growth, $5B+ cash—yet priced at ~112x forward earnings, leaving little room for even a tiny growth wobble.',
            bullCase: '1) U.S. Commercial AIP becomes the default enterprise AI operating system; 2) Allied NATO defense contracts multiply; 3) High-margin software scales into massive free cash flow.',
            bearCase: 'Pre-Mortem: Growth slows from 34% to 20% and the stock drops 50% purely from multiple compression (from 112x to 50x) even while the business succeeds. Kill Switch: U.S. commercial customer growth stalls below 20% YoY.'
        },
        influencedBy: [
            { symbol: 'MSFT', relation: 'Cloud AI Partner & Rival', why: 'Enterprise AI software spending trends at Microsoft directly sway Palantir’s multiple.' },
            { symbol: 'NVDA', relation: 'AI Risk Appetite', why: 'Broad AI sentiment shifts hit high-multiple software stocks first.' }
        ],
        influences: [
            { symbol: 'KTOS', relation: 'Defense Tech Complex', why: 'Palantir’s Pentagon contract momentum sets valuation moods for unmanned defense tech.' },
            { symbol: 'AI', relation: 'Enterprise AI Software', why: 'Moves smaller enterprise AI software peers on earnings days.' }
        ],
        emergingFields: [
            { field: 'Software-Defined Autonomous Defense & Digital Twins', stage: 'Cost-Curve Crossover', horizon: '2–7 yrs', tie: 'Real-time AI twins of entire factories, fleets, and supply chains.' }
        ]
    },

    // ==================== NEXT WAVE 1: NUCLEAR & ENRICHMENT ====================
    {
        symbol: 'CEG',
        name: 'Constellation Energy',
        sectorId: 'nuclear-enrichment',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Largest U.S. 24/7 Carbon-Free Nuclear Fleet',
        price: 268.40,
        changePct: 1.35,
        ma50: 279.00,
        ma200: 294.50,
        high52w: 412.70,
        low52w: 228.63,
        rsi: 45,
        marketCapB: 84.1,
        peTTM: 26.8,
        forwardPE: 24.1,
        evEbitda: 17.5,
        revGrowthPct: 8.4,
        grossMarginPct: 28.5,
        opMarginPct: 19.2,
        roicPct: 14.5,
        debtToEquity: 0.69,
        fcfStatus: 'Strong Utility Cash Flow ($2.6B+ FCF)',
        beta: 1.28,
        shortInterestPct: 2.3,
        analystConsensus: { buy: 14, hold: 5, sell: 0 },
        insiderSignal: 'Steady Institutional Core',
        nextCatalystDays: 49,
        nextCatalystLabel: 'Hyperscaler Behind-the-Meter Power Rules & Q4 Guidance (Feb 2027)',
        horizonCode: 'tactical_secular',
        horizonLabel: '6–24 Months (Pullback Rebound) • 3–7 Yrs (Compounder)',
        factorScores: { moat: 93, catalyst: 85, value: 78, balanceSheet: 84, scurve: 72, tactical: 86 },
        plainSummary: 'America’s largest operator of already-built nuclear power plants—selling 24/7 zero-carbon electricity directly to utilities and AI data centers today, with zero "wait 10 years for a lab reactor" risk.',
        principleConflict: {
            upset: { winner: '35% Pullback on Proven Nuclear Assets', overridden: 'Utility Label', explanation: 'Down ~35% from $412 highs on regulatory noise over data-center hookups, while the physical scarcity of 24/7 clean power only gets tighter.' },
            compounder: { winner: 'Irreplaceable Fleet + ~24x P/E', overridden: 'Regulatory Headlines', explanation: 'You literally cannot build 20+ gigawatts of nuclear plants quickly—giving CEG one of the strongest physical moats in America.' },
            value: { winner: 'Pullback Valuation Floor', overridden: 'Power Price Volatility', explanation: 'At ~24x forward earnings with federal nuclear production tax credit floors, CEG now offers real Margin of Safety.' },
            visionary: { winner: 'Baseload Bridge to 2046', overridden: 'Pure SMR Startup', explanation: 'Delivers the nuclear renaissance today while SMRs are still in licensing.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'Moonshot Torque', explanation: 'Pairs perfectly with a tiny speculative slice of LEU or SMR.' }
        },
        angles: {
            geopolitical: '100% domestic baseload energy security—protected from global oil shocks and foreign tariff wars.',
            sovereign: 'Protected on the downside by federal Nuclear Production Tax Credits (PTC), acting like a government revenue floor.',
            supplyChain: 'Owns the finished 24/7 power generation asset that hyperscalers desperately need right now.',
            financial: 'Down ~35% from its 52-week high ($412.70) to ~$268 (~24x forward P/E) with strong free cash flow. Much cleaner tactical entry than chasing the 2025/2026 peak.',
            bullCase: '1) FERC clarifies rules enabling more co-located AI data centers at nuclear sites; 2) Additional 20-year Big Tech power contracts lock in premium pricing; 3) Calpine/gas-fleet integration boosts flexible capacity.',
            bearCase: 'Pre-Mortem: Regulators block behind-the-meter data-center deals to protect household electric bills; wholesale power prices dip. Kill Switch: Federal nuclear tax credit repealed AND power prices drop sharply.'
        },
        influencedBy: [
            { symbol: 'MSFT', relation: 'Anchor Nuclear Power Buyer', why: 'Microsoft’s Three Mile Island restart deal set the template for Big Tech nuclear pricing.' },
            { symbol: 'VST', relation: 'Independent Power Peer', why: 'Vistra’s power-auction pricing results move CEG immediately.' }
        ],
        influences: [
            { symbol: 'CCJ', relation: 'Uranium Fuel Supplier', why: 'Nuclear plant restarts and 20-year extensions directly increase long-term uranium demand.' },
            { symbol: 'OKLO', relation: 'Nuclear Theme Read-Through', why: 'CEG’s power-deal pricing signals how much Big Tech will pay for future SMRs.' }
        ],
        emergingFields: [
            { field: '24/7 Dedicated AI Power Campuses', stage: 'Cost-Curve Crossover', horizon: '1–5 yrs', tie: 'Pairing gigawatt-scale AI campuses directly next to nuclear and gas baseload generation.' }
        ]
    },
    {
        symbol: 'LEU',
        name: 'Centrus Energy',
        sectorId: 'nuclear-enrichment',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Asymmetric Sleeve (15% Sleeve)',
        supplyChainLayer: 'Only U.S.-Owned Uranium Enrichment (HALEU/LEU) License',
        price: 79.53,
        changePct: 4.12,
        ma50: 84.60,
        ma200: 142.00,
        high52w: 345.60,
        low52w: 66.59,
        rsi: 44,
        marketCapB: 1.48,
        peTTM: 19.4,
        forwardPE: 21.8,
        evEbitda: 14.8,
        revGrowthPct: 18.2,
        grossMarginPct: 26.8,
        opMarginPct: 17.5,
        roicPct: 18.0,
        debtToEquity: 0.72,
        fcfStatus: 'Profitable Broker + Expanding Ohio Centrifuge Plant',
        beta: 2.18,
        shortInterestPct: 12.8,
        analystConsensus: { buy: 6, hold: 2, sell: 0 },
        insiderSignal: 'Focused Institutional Accumulation',
        nextCatalystDays: 34,
        nextCatalystLabel: 'DOE Centrifuge Expansion Funding & Q1 2027 Supplier Cascade Milestones',
        horizonCode: 'catalyst',
        horizonLabel: '1–3 Years (Post-Crash Re-Rating & DOE Enrichment Buildout)',
        factorScores: { moat: 88, catalyst: 92, value: 84, balanceSheet: 70, scurve: 86, tactical: 88 },
        plainSummary: 'The ONLY U.S.-owned company licensed to enrich advanced nuclear fuel (HALEU) needed by next-gen reactors—crushed ~77% off its wild $345 bubble peak down to a profitable ~19x earnings with real DOE funding.',
        principleConflict: {
            upset: { winner: 'Massive Post-Bubble Reset + Sovereign Monopoly', overridden: 'Extreme Volatility', explanation: 'Rare setup: a profitable (~19.4x P/E) sole U.S. enrichment chokepoint trading near 52-week lows ($79 vs $345 high) right ahead of DOE centrifuge expansion updates.' },
            compounder: { winner: 'Volatility & Execution Caution', overridden: 'Unique License Moat', explanation: 'Beta of 2.18 and transition away from legacy Russian fuel brokerage keep Compounder mode cautious.' },
            value: { winner: '19x P/E + 77% Pullback Cushion', overridden: 'Capex Uncertainty', explanation: 'Unlike money-losing SMR startups, Centrus actually makes money today (~19x P/E) while building a strategic monopoly.' },
            visionary: { winner: 'Fuel Chokepoint for Every SMR', overridden: 'Short-Term Chart Pain', explanation: 'Almost every next-gen U.S. SMR needs HALEU fuel—Centrus is the ultimate pick-and-shovel gas station for 2046 nuclear.' },
            barbell: { winner: 'Top 15% Asymmetric Sleeve Pick', overridden: 'Low-Beta Safety', explanation: 'Wild price swings demand modest sizing, but the asymmetry at ~$79 is compelling.' }
        },
        angles: {
            geopolitical: 'Direct beneficiary of the U.S. ban on Russian enriched uranium (full cutoff in 2028)—Washington cannot build Western nuclear independence without domestic centrifuges.',
            sovereign: 'Already selected for multi-billion-dollar DOE HALEU and LEU enrichment task orders; watch Q1 2027 funding disbursement pace.',
            supplyChain: 'Extreme midstream chokepoint: even if you have plenty of mined uranium rock, reactors cannot burn it until centrifuges enrich it.',
            financial: 'Trades at ~19.4x trailing P/E ($1.48B mkt cap), down 77% from its euphoric $345 high, finding support above $66–$70 with 12.8% short interest.',
            bullCase: '1) DOE locks in multi-year centrifuge buildout funding; 2) Utility enrichment backlog exceeds $4B+; 3) Market realizes LEU is a profitable pick-and-shovel rather than a pre-revenue SMR.',
            bearCase: 'Pre-Mortem: Russian waiver cutoffs disrupt near-term brokerage profits before Ohio centrifuges scale; European rivals (Urenco/Orano) take more U.S. share. Kill Switch: DOE cancels or shrinks Centrus enrichment awards.'
        },
        influencedBy: [
            { symbol: 'CCJ', relation: 'Uranium Fuel Cycle Leader', why: 'Global nuclear fuel pricing and utility contracting cycles directly impact LEU.' },
            { symbol: 'OKLO', relation: 'Downstream HALEU Customer', why: 'Next-gen SMR funding news swings sentiment on future HALEU fuel demand.' }
        ],
        influences: [
            { symbol: 'SMR', relation: 'SMR Fuel Feasibility', why: 'Centrus’ HALEU output pace determines how fast advanced U.S. reactors can actually fuel up.' },
            { symbol: 'BWXT', relation: 'Nuclear Hardware Peer', why: 'Moves together on DOE nuclear renaissance announcements.' }
        ],
        emergingFields: [
            { field: 'HALEU Advanced Nuclear Fuel', stage: 'Grant-Funded Prototype → Early Industrial', horizon: '2–6 yrs', tie: 'High-Assay Low-Enriched Uranium—the mandatory fuel for almost all advanced SMRs.' }
        ]
    },
    {
        symbol: 'CCJ',
        name: 'Cameco Corporation',
        sectorId: 'nuclear-enrichment',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'Tier-1 Western Uranium Miner + 49% Westinghouse Owner',
        price: 94.20,
        changePct: 1.65,
        ma50: 99.50,
        ma200: 91.20,
        high52w: 135.24,
        low52w: 68.96,
        rsi: 47,
        marketCapB: 41.0,
        peTTM: 58.0,
        forwardPE: 42.5,
        evEbitda: 31.0,
        revGrowthPct: 22.0,
        grossMarginPct: 29.5,
        opMarginPct: 18.2,
        roicPct: 9.8,
        debtToEquity: 0.22,
        fcfStatus: 'Strong & Rising ($900M+ FCF)',
        beta: 1.35,
        shortInterestPct: 2.0,
        analystConsensus: { buy: 15, hold: 2, sell: 0 },
        insiderSignal: 'Conservative Disciplined Management',
        nextCatalystDays: 56,
        nextCatalystLabel: 'Q4 Utility Long-Term Contracting Volumes & Westinghouse Update (Feb 2027)',
        horizonCode: 'secular',
        horizonLabel: '1–5 Years (Global Nuclear Fuel Compounder)',
        factorScores: { moat: 92, catalyst: 83, value: 60, balanceSheet: 89, scurve: 76, tactical: 80 },
        plainSummary: 'The Western world’s premier uranium producer (ultra-high-grade Canadian mines) plus a 49% stake in Westinghouse—meaning Cameco gets paid on both nuclear fuel AND building/servicing reactors.',
        principleConflict: {
            upset: { winner: 'Western Supply Deficit', overridden: 'High Consensus Ownership', explanation: 'Widely recognized as the blue-chip uranium king—less hidden, but built on a structural global supply shortfall.' },
            compounder: { winner: 'Tier-1 Reserves + Westinghouse Moat', overridden: 'Elevated P/E', explanation: 'Low 0.22 debt/equity and decades of utility contracts make CCJ the safest way to own nuclear fuel.' },
            value: { winner: 'Multiple Discipline', overridden: 'Asset Scarcity', explanation: 'At ~42x forward earnings, Value mode prefers buying on 30%+ pullbacks.' },
            visionary: { winner: 'Nuclear Backbone', overridden: 'Early-Stage S-Curve', explanation: 'Essential fuel supplier to the entire 2046 nuclear buildout.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'Small-Cap Torque', explanation: 'Ideal core anchor paired with LEU or tiny SMR optionality.' }
        },
        angles: {
            geopolitical: 'Kazakhstan/Russia supply bottlenecks push U.S., European, and Asian utilities straight to safe Canadian jurisdiction.',
            sovereign: 'Benefits from 20+ nations pledging to triple nuclear capacity and Western bans on Russian fuel.',
            supplyChain: 'Owns both upstream high-grade uranium mines AND midstream conversion/Westinghouse reactor services.',
            financial: 'Low debt (0.22 D/E), strong FCF, resting right near its 200-DMA ($91.20) after pulling back ~30% off $135 highs.',
            bullCase: '1) Global utilities accelerate long-term uranium contracting above $85–$100/lb; 2) Westinghouse wins new European AP1000 reactor builds; 3) Supply deficits persist through 2030.',
            bearCase: 'Pre-Mortem: Kazakhstan ramps output faster than expected; major mine flood or outage hits Canadian production. Kill Switch: Long-term uranium contract prices drop sustainably below $60/lb.'
        },
        influencedBy: [
            { symbol: 'CEG', relation: 'U.S. Utility Buyer', why: 'Reactor life extensions and restarts create decades of new fuel demand.' },
            { symbol: 'URA', relation: 'Uranium ETF Flows', why: 'Institutional ETF allocations flow straight into Cameco as the #1 holding.' }
        ],
        influences: [
            { symbol: 'UUUU', relation: 'U.S. Uranium Producer', why: 'Cameco’s contract pricing sets the tide for every smaller uranium miner.' },
            { symbol: 'LEU', relation: 'Enrichment Partner', why: 'Higher utility fuel contracting lifts enrichment demand.' }
        ],
        emergingFields: [
            { field: 'AP300 Small Modular Reactors (Westinghouse)', stage: 'Early Licensing', horizon: '5–10 yrs', tie: '49% Westinghouse stake embeds proven-design SMR upside inside a profitable core.' }
        ]
    },
    {
        symbol: 'OKLO',
        name: 'Oklo Inc.',
        sectorId: 'nuclear-enrichment',
        tier: 'Speculative Watchlist',
        barbellRole: 'Moonshot / Timing-Trap Study (Max 1–2%)',
        supplyChainLayer: 'Pre-Revenue Fast-Fission Micro-Reactor Developer',
        price: 46.80,
        changePct: 4.80,
        ma50: 54.20,
        ma200: 82.50,
        high52w: 193.84,
        low52w: 36.61,
        rsi: 41,
        marketCapB: 6.42,
        peTTM: null,
        forwardPE: null,
        evEbitda: null,
        revGrowthPct: 0.0,
        grossMarginPct: 0.0,
        opMarginPct: -99.0,
        roicPct: -18.0,
        debtToEquity: 0.01,
        fcfStatus: 'Zero Revenue Until ~2028+ (Pure Cash-Burn / Regulatory Race)',
        beta: 2.85,
        shortInterestPct: 18.4,
        analystConsensus: { buy: 5, hold: 4, sell: 2 },
        insiderSignal: 'High-Profile Venture Backing',
        nextCatalystDays: 75,
        nextCatalystLabel: 'NRC Combined License Milestones & Binding Data-Center Power Contracts (2027)',
        horizonCode: 'moonshot',
        horizonLabel: '5–10+ Years (Moonshot / High Timing-Trap Risk)',
        factorScores: { moat: 58, catalyst: 76, value: 24, balanceSheet: 54, scurve: 90, tactical: 52 },
        plainSummary: 'A headline-grabbing small nuclear reactor startup backed by prominent AI founders—down ~76% from its $193 euphoria peak because it still has ZERO commercial revenue and faces years of nuclear safety licensing.',
        principleConflict: {
            upset: { winner: 'Timing-Trap Red-Team Guardrail', overridden: 'Huge TAM Story', explanation: 'Even after crashing 76%, a $6.4B valuation on $0 revenue is still a high-wire act—Upset mode prefers profitable LEU or BWXT first.' },
            compounder: { winner: 'Profitability & Cash Flow OVERRIDE Hype', overridden: '2046 Vision', explanation: 'HARD FAIL in Fortress mode—zero revenue and years of regulatory hurdles violate every Buffett rule.' },
            value: { winner: 'No Earnings Floor', overridden: '76% Drop From Highs', explanation: 'Value mode teaches a crucial lesson here: a stock down 76% can still drop another 50% if it has no profits.' },
            visionary: { winner: '2046 Micro-Reactor Archetype (WITH WARNING)', overridden: 'Near-Term Earnings', explanation: 'Visionary mode loves the fuel-recycling fast-reactor concept—while flashing a bright red "2040 reality with 2028 cash-burn risk" badge.' },
            barbell: { winner: 'Strictly Tiny Venture Slice (or Watchlist)', overridden: 'Core Safety', explanation: 'Never more than 1%–2% of a portfolio until NRC licensing and binding funded contracts clear.' }
        },
        angles: {
            geopolitical: 'Strong U.S. political cheerleading for "American nuclear renaissance," though NRC safety reviews cannot be rushed carelessly.',
            sovereign: 'Benefits from DOE pilot-site access (Idaho National Lab) and federal micro-reactor interest.',
            supplyChain: 'Depends heavily on HALEU fuel availability (watch Centrus LEU!) and NRC licensing speed.',
            financial: '$6.4B market cap on $0 current revenue, 18.4% short interest, Beta 2.85. Textbook lesson in why valuation and timing matter.',
            bullCase: '1) NRC fast-tracks first Aurora reactor license; 2) Non-binding data-center MOUs convert into binding prepaid power contracts; 3) Recycled nuclear fuel slashes long-term operating costs.',
            bearCase: 'Pre-Mortem: NRC licensing drags past 2030, HALEU fuel runs short, and multiple equity offerings dilute shareholders while gas/CEG capture AI demand. Kill Switch: NRC rejects or delays application past 2029.'
        },
        influencedBy: [
            { symbol: 'LEU', relation: 'Mandatory HALEU Fuel Supplier', why: 'Oklo’s reactors need advanced HALEU fuel—Centrus milestones directly impact feasibility.' },
            { symbol: 'NVDA', relation: 'AI Speculative Appetite', why: 'Moves violently with speculative AI-power retail sentiment.' }
        ],
        influences: [
            { symbol: 'SMR', relation: 'NuScale SMR Peer', why: 'Oklo’s licensing news immediately swings NuScale and nuclear startups.' }
        ],
        emergingFields: [
            { field: 'Closed-Loop Fast-Fission Micro-Reactors', stage: 'Grant-Funded Prototype', horizon: '6–12 yrs', tie: 'Compact reactors designed to recycle nuclear waste into clean 24/7 power.' }
        ]
    },

    // ==================== NEXT WAVE 2: GRID STORAGE ====================
    {
        symbol: 'FLNC',
        name: 'Fluence Energy',
        sectorId: 'grid-storage',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Asymmetric Sleeve (15% Sleeve)',
        supplyChainLayer: 'Utility-Scale Battery Systems + AI Bidding Software',
        price: 16.40,
        changePct: 2.15,
        ma50: 17.85,
        ma200: 18.40,
        high52w: 27.60,
        low52w: 11.90,
        rsi: 44,
        marketCapB: 2.96,
        peTTM: 32.0,
        forwardPE: 21.4,
        evEbitda: 15.8,
        revGrowthPct: 26.0,
        grossMarginPct: 14.2,
        opMarginPct: 4.5,
        roicPct: 9.2,
        debtToEquity: 0.12,
        fcfStatus: 'Turning Positive + $4.5B+ Order Backlog',
        beta: 2.05,
        shortInterestPct: 10.6,
        analystConsensus: { buy: 14, hold: 7, sell: 1 },
        insiderSignal: 'Backed by Siemens & AES Co-Founders',
        nextCatalystDays: 47,
        nextCatalystLabel: 'U.S. Domestic Battery Module Margin Expansion (Q1 2027)',
        horizonCode: 'catalyst',
        horizonLabel: '1–3 Years (Domestic Grid-Storage Scaling)',
        factorScores: { moat: 72, catalyst: 84, value: 80, balanceSheet: 78, scurve: 85, tactical: 81 },
        plainSummary: 'A joint spinout of Siemens and AES that builds giant utility battery parks and the AI software that buys cheap grid power and sells it back at peak prices—with a $4.5B+ backlog and a U.S.-made battery supply chain.',
        principleConflict: {
            upset: { winner: 'Cheaper Cells + U.S. Domestic Content Edge', overridden: 'Thin Hardware Margins', explanation: 'Market fears battery tariffs, overlooking Fluence’s U.S. domestic cell partnership and fast-growing high-margin software layer.' },
            compounder: { winner: 'Margin Caution', overridden: 'Strong Backlog', explanation: '14% gross margins are still thin compared to Eaton (38%)—Fortress mode wants higher recurring software share first.' },
            value: { winner: 'Reasonable ~21x Forward P/E on 26% Growth', overridden: 'Clean-Tech Sentiment', explanation: 'Trades ~40% below highs with low debt and $4.5B+ backlog—solid Value + Growth crossover.' },
            visionary: { winner: 'Grid Shock-Absorber S-Curve', overridden: 'Near-Term Tariff Noise', explanation: 'Grid-scale storage is climbing the vertical knee of its adoption curve globally.' },
            barbell: { winner: 'Asymmetric Clean-Grid Sleeve', overridden: 'Low Volatility', explanation: 'Low debt helps downside protection; high beta (2.05) keeps sizing moderate.' }
        },
        angles: {
            geopolitical: 'Early mover shifting to U.S.-made battery cells to dodge Chinese import tariffs and capture domestic-content tax bonuses.',
            sovereign: 'Benefits from utility clean-capacity mandates and U.S. manufacturing tax credits.',
            supplyChain: 'System integrator + AI energy-bidding software sitting between falling battery cell costs and power-hungry grids.',
            financial: 'Low 0.12 debt/equity, $4.5B+ backlog, ~21x forward P/E, down ~40% off highs with 10.6% short interest.',
            bullCase: '1) U.S. domestic-content modules win utility market share over Chinese rivals; 2) Recurring AI bidding software lifts gross margins toward 18%+; 3) Data-center backup storage orders surge.',
            bearCase: 'Pre-Mortem: Tesla Megapack crushes Fluence on price and scale; tariff chaos delays project deliveries. Kill Switch: Gross margins fall back below 10% AND backlog stalls.'
        },
        influencedBy: [
            { symbol: 'TSLA', relation: 'Top Grid-Storage Rival', why: 'Tesla’s Megapack growth proves demand—but also sets the competitive pricing bar.' },
            { symbol: 'NEE', relation: 'Major Utility Buyer', why: 'Utility renewable + battery deployment plans directly drive Fluence orders.' }
        ],
        influences: [
            { symbol: 'EOSE', relation: 'Long-Duration Storage Peer', why: 'Fluence’s utility contract pace signals grid-storage appetite for smaller LDES challengers.' }
        ],
        emergingFields: [
            { field: 'AI Autonomous Grid-Trading Software', stage: 'Cost-Curve Crossover', horizon: '2–5 yrs', tie: 'Software that automatically bids battery power into wholesale electric markets every 5 minutes.' }
        ]
    },

    // ==================== NEXT WAVE 3: PHYSICAL AI & ROBOTICS ====================
    {
        symbol: 'SYM',
        name: 'Symbotic Inc.',
        sectorId: 'physical-ai',
        tier: 'Asymmetric Catalyst',
        barbellRole: 'Asymmetric Growth Sleeve (15% Sleeve)',
        supplyChainLayer: 'AI-Powered Autonomous Warehouse Robotics Platform',
        price: 34.80,
        changePct: 1.95,
        ma50: 37.20,
        ma200: 35.90,
        high52w: 56.40,
        low52w: 21.80,
        rsi: 46,
        marketCapB: 20.4,
        peTTM: 92.0,
        forwardPE: 48.0,
        evEbitda: 38.0,
        revGrowthPct: 36.0,
        grossMarginPct: 21.8,
        opMarginPct: 4.8,
        roicPct: 11.2,
        debtToEquity: 0.0,
        fcfStatus: 'Zero Debt + ~$800M Cash + $22B+ Committed Backlog',
        beta: 2.10,
        shortInterestPct: 14.8,
        analystConsensus: { buy: 12, hold: 4, sell: 1 },
        insiderSignal: 'Walmart Strategic Equity Partner',
        nextCatalystDays: 41,
        nextCatalystLabel: 'Non-Walmart New Customer Deployment Rollout (Feb 2027)',
        horizonCode: 'secular',
        horizonLabel: '2–5 Years (Physical AI Warehouse Scaling)',
        factorScores: { moat: 82, catalyst: 85, value: 48, balanceSheet: 88, scurve: 92, tactical: 77 },
        plainSummary: 'Builds swarms of AI-guided warehouse robots that unpack, sort, and stack pallets at superhuman speed—backed by a massive $22B+ contract backlog anchored by Walmart, Target, and Albertsons.',
        principleConflict: {
            upset: { winner: 'Real Physical AI Revenue + $22B Backlog', overridden: 'Customer Concentration', explanation: 'Unlike sci-fi humanoid demos, Symbotic already has $22B in signed contracts and zero debt—with 14.8% short interest skeptical about execution.' },
            compounder: { winner: 'Customer Concentration Caution', overridden: 'Zero-Debt Balance Sheet', explanation: 'Heavy reliance on Walmart keeps Compounder mode cautious until third-party customer revenue diversifies.' },
            value: { winner: 'Valuation Caution', overridden: 'Huge Backlog', explanation: '48x forward earnings requires rapid software margin expansion to look cheap.' },
            visionary: { winner: 'Real-World Physical AI Leader', overridden: 'Near-Term Margin Noise', explanation: 'Ranks near the top in 20-Year Visionary mode as the leading commercial blueprint for autonomous physical logistics.' },
            barbell: { winner: 'High-Conviction Asymmetric Sleeve', overridden: 'Low Volatility', explanation: 'Zero debt + $22B backlog soften downside, while 2.10 beta demands asymmetric sizing.' }
        },
        angles: {
            geopolitical: 'U.S. labor shortages and supply-chain reshoring push big-box retailers and distributors to automate warehouses permanently.',
            sovereign: 'Primarily private commercial capex rather than government grants—adding nice diversification to your macro watchlist.',
            supplyChain: 'Full-stack AI software + robotic fleet + physical racking system with massive switching costs once installed inside a distribution center.',
            financial: 'Zero debt, ~$800M cash, 36% revenue growth, $22B+ backlog. Pulled back ~38% off highs into a reasonable consolidation range.',
            bullCase: '1) Signs 2–3 major non-Walmart global logistics clients; 2) High-margin recurring software/maintenance revenue compounds; 3) GreenBox warehouse-as-a-service joint venture scales.',
            bearCase: 'Pre-Mortem: Installation hiccups or accounting delays spook investors; Walmart slows rollout pace. Kill Switch: Backlog cancels or gross margins stall below 18%.'
        },
        influencedBy: [
            { symbol: 'WMT', relation: 'Anchor Customer & Investor', why: 'Walmart represents the bulk of near-term deployments and holds a major stake.' },
            { symbol: 'AMZN', relation: 'Warehouse Automation Pace-Setter', why: 'Amazon’s aggressive robotics push forces rival grocers and retailers to hire Symbotic.' }
        ],
        influences: [
            { symbol: 'ROK', relation: 'Factory Automation Peer', why: 'Validates broader enterprise willingness to spend capex on physical AI.' },
            { symbol: 'TER', relation: 'Robotics Ecosystem', why: 'Signals warehouse and collaborative robot adoption curves.' }
        ],
        emergingFields: [
            { field: 'Warehouse-as-a-Service Autonomous Logistics', stage: 'Cost-Curve Crossover', horizon: '2–6 yrs', tie: 'Mid-sized brands renting robotic fulfillment capacity instead of building their own.' }
        ]
    },
    {
        symbol: 'ROK',
        name: 'Rockwell Automation',
        sectorId: 'physical-ai',
        tier: 'Core Anchor',
        barbellRole: 'Core Anchor (85% Sleeve)',
        supplyChainLayer: 'North American Factory Automation & Industrial Software',
        price: 294.50,
        changePct: 0.55,
        ma50: 298.10,
        ma200: 284.30,
        high52w: 326.80,
        low52w: 242.50,
        rsi: 50,
        marketCapB: 33.4,
        peTTM: 29.5,
        forwardPE: 25.4,
        evEbitda: 20.8,
        revGrowthPct: 7.2,
        grossMarginPct: 40.5,
        opMarginPct: 18.8,
        roicPct: 19.4,
        debtToEquity: 0.92,
        fcfStatus: 'Strong Dividend Payer ($1.1B+ FCF)',
        beta: 1.32,
        shortInterestPct: 2.5,
        analystConsensus: { buy: 10, hold: 11, sell: 2 },
        insiderSignal: 'Steady Institutional Core',
        nextCatalystDays: 46,
        nextCatalystLabel: 'Q1 FY27 U.S. Reshoring Order Recovery (Feb 2027)',
        horizonCode: 'secular',
        horizonLabel: '1–4 Years (Reshoring Factory Capex Cycle)',
        factorScores: { moat: 88, catalyst: 76, value: 72, balanceSheet: 82, scurve: 74, tactical: 79 },
        plainSummary: 'The dominant U.S. factory-brain company—selling the controllers, sensors, and software that run automated assembly lines across North America, sitting right in the path of American factory reshoring.',
        principleConflict: {
            upset: { winner: 'Steady Reshoring Proxy', overridden: 'Explosive Upset', explanation: 'Rockwell is a steady quality compounder rather than a 3x overnight upset.' },
            compounder: { winner: '40% Gross Margins + Sticky Factory Lock-In', overridden: 'Cyclical Order Swings', explanation: 'Once a factory wires its assembly lines on Rockwell controllers, switching to a rival is a nightmare—giving 19%+ ROIC.' },
            value: { winner: 'Fair Quality Price (~25x Forward)', overridden: 'Deep Bargain', explanation: 'Reasonably priced for an elite industrial software/hardware franchise.' },
            visionary: { winner: 'Physical AI Factory Distribution', overridden: 'Pure Startup Growth', explanation: 'Partnering with Nvidia to embed AI vision directly onto existing U.S. factory floors.' },
            barbell: { winner: 'Core Anchor (85% Sleeve)', overridden: 'Moonshot Upside', explanation: 'Durable industrial automation core to balance higher-beta robotics bets like SYM.' }
        },
        angles: {
            geopolitical: 'Top beneficiary of U.S. tariff-driven manufacturing reshoring—new U.S. factories cannot compete with cheap overseas wages without heavy automation.',
            sovereign: 'Indirect winner from CHIPS, defense manufacturing, and domestic pharma/battery plant incentives.',
            supplyChain: 'High-switching-cost control layer running inside factories across auto, food, pharma, and semiconductors.',
            financial: '40.5% gross margins, 19.4% ROIC, ~25.4x forward P/E, calmly trading right near its 50-DMA.',
            bullCase: '1) U.S. ISM manufacturing orders rebound cleanly in 2027; 2) Reshoring mega-projects move from concrete pouring to automation ordering; 3) High-margin software ARR expands.',
            bearCase: 'Pre-Mortem: Prolonged tariff uncertainty freezes corporate factory spending; Siemens gains U.S. market share. Kill Switch: Organic orders stay negative YoY through mid-2027.'
        },
        influencedBy: [
            { symbol: 'CAT', relation: 'Industrial Capex Bellwether', why: 'Broad U.S. manufacturing and capital-spending sentiment moves both together.' },
            { symbol: 'NVDA', relation: 'Industrial AI Partner', why: 'AI-enabled factory robotics partnerships boost Rockwell’s software multiple.' }
        ],
        influences: [
            { symbol: 'EMR', relation: 'Automation Peer', why: 'Rockwell’s order-book inflection immediately reads through to Emerson Electric.' },
            { symbol: 'TER', relation: 'Robotics Ecosystem', why: 'Factory automation recovery lifts collaborative robotics suppliers.' }
        ],
        emergingFields: [
            { field: 'AI-Orchestrated Lights-Out Factories', stage: 'Niche Industrial', horizon: '3–8 yrs', tie: 'Self-diagnosing manufacturing plants that adjust automatically to part shortages.' }
        ]
    }
];

export const BASELINE_PREDICTIONS = [
    {
        id: 'pred-2026-grid-1',
        dateLogged: '2026-12-22',
        sector: 'Grid Hardware',
        ticker: 'GEV / ETN',
        call: 'U.S. large power transformer lead times remain above 24 months and transformer PPI stays positive YoY through Q3 2027.',
        logic: 'New domestic plants (Eaton SC, Hitachi VA) do not hit full output until late 2027–2028 while AI and utility orders keep compounding.',
        checkInDate: '2027-10-01',
        status: 'pending',
        outcome: '',
        lesson: ''
    },
    {
        id: 'pred-2026-grid-2',
        dateLogged: '2026-12-22',
        sector: 'Grid / Politics',
        ticker: 'CEG / PWR',
        call: 'At least 2 major U.S. states or federal regulators introduce formal rules requiring hyperscale AI data centers to pay dedicated grid-upgrade tariffs in 2027.',
        logic: 'Household electricity affordability became a bipartisan voter flashpoint after the Nov 2026 midterms.',
        checkInDate: '2027-12-15',
        status: 'pending',
        outcome: '',
        lesson: ''
    },
    {
        id: 'pred-2026-minerals-3',
        dateLogged: '2026-12-22',
        sector: 'Critical Minerals',
        ticker: 'MP / UUUU',
        call: 'Either the U.S. or EU announces a binding minimum price-floor or strategic stockpile purchase specifically for ex-China rare-earth magnets or gallium/germanium in 2027.',
        logic: 'Reversible Chinese export licensing has proven private investors will not fund Western refining without downside price protection.',
        checkInDate: '2027-12-15',
        status: 'pending',
        outcome: '',
        lesson: ''
    },
    {
        id: 'pred-2026-maritime-4',
        dateLogged: '2026-12-22',
        sector: 'Maritime / USVs',
        ticker: 'HII / KTOS',
        call: 'The U.S. Navy announces its first multi-hull operational procurement contract (beyond single prototypes) for GPS-denied unmanned surface vessels in 2027.',
        logic: 'FY27 NDAA Sec. 219 explicitly mandates comms/GPS-denied USV autonomy alongside urgent Red Sea and Pacific force-multiplier needs.',
        checkInDate: '2027-12-15',
        status: 'pending',
        outcome: '',
        lesson: ''
    }
];
