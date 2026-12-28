/**
 * UNIVERSAL INDUSTRY CAUSAL-PROXY ENGINE ("THE WEATHER TO EVERY INDUSTRY'S OIL")
 *
 * Core Strategy Behind Eduardo Saverin's Scene in The Social Network:
 * Quarterly earnings reports tell you what happened 3 months AGO. Every real-world
 * industry has 1 to 3 observable, physical, or economic "determining factors" that
 * cause revenue and stock prices to move BEFORE Wall Street's earnings report arrives.
 *
 * Pick ANY of the 16 industries below, or type ANY custom industry/topic, and this
 * engine identifies the exact governing determining factor, explains the strategy in
 * direct everyday terms, shows where to check it free, and maps key tickers.
 */

export const UNIVERSAL_INDUSTRIES = [
    {
        id: 'semiconductors-ai',
        name: 'Semiconductors & AI Chips',
        emoji: '⚡',
        matchRegex: /semi|chip|gpu|ai compute|foundry|silicon|nvidia|amd/i,
        analogyShort: 'TSMC Monthly Chip Sales & Big Tech Capex → Predicts AI Chip Stocks',
        determiningFactor: 'TSMC Official Monthly Revenue (10th of every month) + Hyperscaler Data-Center Capex Budgets + Packaging Waitlists',
        whyItWorksPlain: 'Unlike U.S. companies that only report sales every 90 days, Taiwan law forces TSMC (the factory that builds almost all top AI and phone chips) to publish actual sales every single month. Watching TSMC’s monthly factory sales plus Microsoft/Meta/Google spending plans shows you whether chip demand is speeding up or slowing down weeks before U.S. earnings reports come out.',
        whereToCheckFree: 'TSMC Investor Relations Monthly Revenue (published ~10th of each month) & Taiwan Monthly Server Export Data',
        late2026Pulse: 'ISM manufacturing hit its 11th straight expansion month (55.4%) on AI investment, though markets are watching AI debt/funding closely.',
        keyTickers: { core: 'TSM', proxy: 'NVDA', challenger: 'AMD', hedge: 'GEV' },
        supplyChainLayers: [
            { layer: '1. Raw Inputs & Machines', who: 'Ultra-pure silicon wafers, rare gases, and ASML’s $350M EUV light machines (monopoly bottleneck).' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Advanced chip foundries (TSMC) and CoWoS 3D-packaging lines that every chip designer has to wait in line for.' },
            { layer: '3. Infrastructure & Power', who: 'Liquid cooling (Vertiv), high-speed networking (Broadcom), and power transformers (GE Vernova).' },
            { layer: '4. Famous Brands', who: 'Nvidia, AMD, Apple, and cloud giants (Microsoft, Amazon, Google).' }
        ],
        sovereignContext: 'Heavily shaped by U.S. CHIPS Act factory grants (real cash building Arizona/Ohio fabs) colliding with strict U.S.–China export bans and Taiwan Strait security risk.',
        consensusLine: 'Everyone agrees AI is huge, so Wall Street obsesses over whether Big Tech is overspending on chips before profits show up.',
        mispricingThesis: 'Even if individual chatbot apps rise and fall, physical foundry bottlenecks and sovereign government AI clouds keep leading-edge wafer capacity sold out.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'TSMC monthly sales and hyperscaler capex budgets confirm AI server buildouts are still growing in 2027.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Enterprise software and physical robotics start generating clear cash returns on AI spending, calming bubble fears.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'U.S. and allied Arizona/Japan fabs hit high chip yields, lowering single-island geopolitical panic.' }
        ],
        preMortem: [
            'Big Tech CEOs slash AI data-center budgets by 30% to protect cash flow, leaving chip inventories piled up.',
            'Custom in-house chips built by Google and Amazon eat into Nvidia’s 70%+ profit margins.',
            'A geopolitical flare-up around Taiwan disrupts global chip shipments overnight.'
        ],
        killSwitch: 'TSMC monthly revenue growth turns negative year-over-year for 2 straight months AND two major cloud giants cut capex guidance.',
        horizonLabel: '1–4 Years (Fast Cycles, Watch Monthly Sales Closely)',
        sCurveStage: 'Vertical Mass Adoption (Core AI) → Early Industrial (Physical AI)'
    },
    {
        id: 'housing-real-estate',
        name: 'Housing, Homebuilders & Real Estate',
        emoji: '🏠',
        matchRegex: /hous|real estate|homebuild|mortgage|reit|lumber|rent|property|construct/i,
        analogyShort: '30-Year Mortgage Rates & Monthly Permits → Predicts Homebuilders & Real Estate',
        determiningFactor: 'Weekly 30-Year Fixed Mortgage Rates + Weekly MBA Mortgage Purchase Applications + Monthly U.S. Building Permits & Lumber Futures',
        whyItWorksPlain: 'Almost nobody buys a house with cash, they buy a monthly payment. When 30-year mortgage rates climb above 7%, buyers freeze up immediately; when rates drop toward 6%, sidelined families rush back in within weeks. Watching weekly mortgage rates and monthly building permits tells you whether homebuilder profits are about to boom or stall months before quarterly earnings.',
        whereToCheckFree: 'Freddie Mac PMMS (free every Thursday), U.S. Census Housing Starts/Permits (monthly), and CME Lumber Futures',
        late2026Pulse: 'With the Fed lifting rates to 4.15% in Dec 2026, 30-year mortgages sit near 7.15%–7.32% and Nov housing starts dipped 7.1% to 1.19M, classic rate-choked squeeze.',
        keyTickers: { core: 'DHI', proxy: 'LEN', challenger: 'HD', hedge: 'BLDR' },
        supplyChainLayers: [
            { layer: '1. Raw Inputs', who: 'Timber/lumber mills, copper wiring, concrete, and developable zoned land.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Building-materials distributors (Builders FirstSource), HVAC/plumbing suppliers, and title/inspection services.' },
            { layer: '3. Builders & Lenders', who: 'Scale homebuilders (D.R. Horton, Lennar) who can afford to buy down customer mortgage rates.' },
            { layer: '4. Consumer Interfaces', who: 'Home Depot, Lowe’s, and online real estate portals (Zillow).' }
        ],
        sovereignContext: 'Controlled indirectly by Federal Reserve interest-rate policy, local zoning/permitting laws, and tariffs on Canadian lumber and imported appliances.',
        consensusLine: 'With 7%+ mortgage rates and the Fed still fighting ~3.7% inflation, investors think housing is stuck in the mud.',
        mispricingThesis: 'America still faces a multi-million-home physical shortage, so big builders with cheap financing programs take market share from frozen existing-home sellers and soar the moment rates ease.',
        catalysts: [
            { leg: 'Leg 1', prob: 'Medium', text: 'Inflation cools enough for the Fed to pause rate hikes, letting 30-year mortgage rates drift back toward 6.25%–6.5%.' },
            { leg: 'Leg 2', prob: 'High', text: 'Large national builders keep capturing share because existing homeowners refuse to give up their old 3% mortgages.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'State and federal zoning reforms speed up new multi-family and starter-home building permits.' }
        ],
        preMortem: [
            'Stubborn inflation pushes 30-year mortgage rates past 8%, freezing even rate-buydown home sales.',
            'A jump in unemployment forces families to cancel home contracts and drives unsold inventory up.',
            'Tariffs on lumber, steel, and appliances squeeze builder profit margins.'
        ],
        killSwitch: '30-year mortgage rates climb above 7.8% AND national homebuilder cancellation rates jump past 20%.',
        horizonLabel: '6 Months – 3 Years (Highly Interest-Rate Sensitive)',
        sCurveStage: 'Mature Cyclical Industry Driven by Rate Cycles'
    },
    {
        id: 'airlines-travel',
        name: 'Airlines, Travel & Hospitality',
        emoji: '✈️',
        matchRegex: /airlin|travel|hotel|cruise|flight|tourism|aviation|vacation/i,
        analogyShort: 'Daily TSA Passenger Counts & Jet Fuel Prices → Predicts Airline Profits',
        determiningFactor: 'Daily TSA Airport Checkpoint Passenger Numbers + Jet Fuel / Refining Crack Spreads + Airline Seat Capacity Growth',
        whyItWorksPlain: 'Airlines run on thin margins where two physical numbers decide almost everything: how full the planes are (demand) and what jet fuel costs (their biggest variable bill). The U.S. government publishes exact daily TSA airport passenger counts for free! Pair daily passenger traffic against jet fuel prices and you can see an airline’s profit squeeze or surge weeks before earnings.',
        whereToCheckFree: 'TSA.gov Daily Checkpoint Travel Numbers (free daily!), EIA Gulf Coast Jet Fuel Spot Prices, and FAA flight trackers',
        late2026Pulse: 'Middle East geopolitical tension is keeping energy/jet-fuel costs volatile while strong U.S. GDP (~2.9%) keeps premium cabin demand resilient.',
        keyTickers: { core: 'DAL', proxy: 'UAL', challenger: 'BKNG', hedge: 'XOM' },
        supplyChainLayers: [
            { layer: '1. Fuel & Planes', who: 'Jet fuel refiners and the Boeing / Airbus aircraft duopoly (massive multi-year delivery backlogs).' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Jet-engine maintenance & spare parts (GE Aerospace, Heico) that airlines legally MUST buy to stay flying.' },
            { layer: '3. Carriers & Cruise Lines', who: 'Delta, United, Royal Caribbean, fighting over profitable loyalty credit-card programs.' },
            { layer: '4. Booking Platforms', who: 'Booking Holdings and Expedia capturing high-margin travel search fees.' }
        ],
        sovereignContext: 'Shaped by FAA aircraft safety/production caps, airport slot rules, international airspace closures, and energy sanctions driving fuel prices.',
        consensusLine: 'Investors treat airlines as risky, fuel-sensitive stocks that always get hurt when oil spikes or consumers cut back.',
        mispricingThesis: 'Aircraft delivery backlogs at Boeing/Airbus physically cap how many seats airlines can add, preventing the old price wars, while loyalty credit cards turn top airlines into steady cash machines.',
        catalysts: [
            { leg: 'Leg 1', prob: 'Medium', text: 'Middle East tensions ease and crude/jet-fuel crack spreads drop 15%+, dropping straight into airline profit margins.' },
            { leg: 'Leg 2', prob: 'High', text: 'TSA daily passenger counts keep hitting record highs on business and international travel.' },
            { leg: 'Leg 3', prob: 'High', text: 'Industry seat-supply shortages keep ticket prices firm instead of sparking discount wars.' }
        ],
        preMortem: [
            'Crude oil spikes past $100/barrel on conflict escalation, wiping out airline operating profits.',
            'Consumer budgets crack under 3.7% inflation and high rates, cutting leisure trips first.',
            'Severe weather disruptions or air-traffic-control delays spike crew overtime costs.'
        ],
        killSwitch: 'TSA passenger volume drops year-over-year for 4 straight weeks WHILE jet fuel prices stay elevated.',
        horizonLabel: '3–18 Months (Tactical Fuel & Travel Cycle)',
        sCurveStage: 'Mature Cyclical, Pick-and-Shovel Parts Outperform Carriers Long Term'
    },
    {
        id: 'agriculture-food',
        name: 'Agriculture, Food & Farming',
        emoji: '🌾',
        matchRegex: /agri|farm|food|crop|grain|corn|wheat|fertilizer|grocer|coffee|cocoa|meat/i,
        analogyShort: 'Midwest/Brazil Rainfall & Fertilizer Costs → Predicts Grain, Farm Gear & Food Stocks',
        determiningFactor: 'U.S. Drought Monitor & Brazil Rainfall Maps + Natural Gas / Fertilizer Prices + Monthly USDA WASDE Crop Reports',
        whyItWorksPlain: 'This is the cousin of Saverin’s weather-to-oil trade: weather literally grows the world’s food. A two-week drought in Iowa or Brazil shrinks corn and soybean harvests, lifting crop prices, which gives farmers extra cash to buy tractors and fertilizer, while squeezing packaged-food brands whose ingredient costs jump.',
        whereToCheckFree: 'U.S. Drought Monitor (free weekly), USDA Monthly WASDE Crop Report, and CME Corn/Soybean/Wheat Futures',
        late2026Pulse: 'Tariff skirmishes create export friction for U.S. crops, while elevated energy/natural gas prices raise nitrogen fertilizer production costs.',
        keyTickers: { core: 'DE', proxy: 'NTR', challenger: 'CF', hedge: 'COST' },
        supplyChainLayers: [
            { layer: '1. Weather, Seeds & Fertilizer', who: 'Nitrogen/potash producers (CF Industries, Nutrien) and gene-edited seed makers (Corteva).' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Precision autonomous farm machinery & GPS software (Deere & Co.) and grain-storage/shipping handlers (ADM, Bunge).' },
            { layer: '3. Food Processors', who: 'Meat, dairy, and packaged-food brands battling grocery shelf space.' },
            { layer: '4. Grocery Retailers', who: 'Costco and Walmart holding massive volume pricing power.' }
        ],
        sovereignContext: 'Heavily impacted by USDA farm subsidies, biofuel/ethanol blending mandates, and retaliatory foreign tariffs on U.S. soybean and grain exports.',
        consensusLine: 'Wall Street views farming equipment and fertilizer as boring, stuck-in-a-slump cyclical sectors.',
        mispricingThesis: 'Global grain inventories stay tight relative to growing populations, and AI-guided precision sprayers/tractors are turning legacy farm gear into high-margin recurring software platforms.',
        catalysts: [
            { leg: 'Leg 1', prob: 'Medium', text: 'El Niño / La Niña weather shifts tighten global grain harvests, lifting farmer incomes off cyclical lows.' },
            { leg: 'Leg 2', prob: 'High', text: 'Precision-ag subscription software (autonomous planting/weeding) expands margins for top equipment makers.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Global trade agreements stabilize U.S. agricultural export volumes.' }
        ],
        preMortem: [
            'Bumper global harvests crush crop prices, causing farmers to delay buying new tractors for 2 more years.',
            'Retaliatory trade tariffs lock U.S. crops out of major Asian buyers.',
            'High interest rates make financing $500K farm equipment too expensive.'
        ],
        killSwitch: 'Corn and soybean futures drop to multi-year lows while dealer used-tractor inventories keep piling up.',
        horizonLabel: '6 Months – 3 Years (Weather & Crop Cycle)',
        sCurveStage: 'Mature Physical Market Upgrading to Autonomous Precision Ag'
    },
    {
        id: 'shipping-logistics',
        name: 'Ocean Shipping, Trucking & Global Logistics',
        emoji: '🚢',
        matchRegex: /ship|freight|truck|cargo|logist|rail|port|container|supply chain|ups|fedex/i,
        analogyShort: 'Container Freight Rates & Canal Delays → Predicts Shipping & Supply-Chain Inflation',
        determiningFactor: 'Weekly Drewry World Container Index + Baltic Dry Index + Red Sea / Panama Canal Transit Delays + Cass Freight Index',
        whyItWorksPlain: 'Over 80% of everything you own rode on a ship or a truck. When canal droughts or Red Sea attacks force ships to sail 14 extra days around Africa, it eats up global ship supply and makes container shipping prices double or triple overnight, showing up in shipping-company profits and retail inflation months later.',
        whereToCheckFree: 'Drewry World Container Index (weekly free summary), FreightWaves SONAR public briefs, and Cass Freight Index',
        late2026Pulse: 'ISM reported 13 of 14 manufacturing industries saw slower supplier deliveries (91-day lead times) amid tariffs and ongoing Middle East maritime tension.',
        keyTickers: { core: 'UNP', proxy: 'ZIM', challenger: 'UPS', hedge: 'HII' },
        supplyChainLayers: [
            { layer: '1. Sea Lanes & Energy', who: 'Maritime chokepoints (Suez, Panama, Strait of Hormuz) and marine bunker fuel.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Class I freight railroads (Union Pacific, CSX) with impossible-to-rebuild continental tracks, plus port automation gear.' },
            { layer: '3. Ocean & Parcel Carriers', who: 'Container shipping lines and parcel networks (UPS, FedEx).' },
            { layer: '4. Warehouse Automation', who: 'Robotic fulfillment platforms (Symbotic) cutting labor bottlenecks.' }
        ],
        sovereignContext: 'Directly whipsawed by U.S. Section 301 tariffs (causing pre-tariff shipping rushes followed by air pockets) and naval escort budgets.',
        consensusLine: 'Investors fear tariffs will shrink global trade volumes and hurt freight companies.',
        mispricingThesis: 'Tariffs don’t kill trade, they reroute it across longer, messier paths (Vietnam, India, Mexico), creating higher logistics complexity and steady domestic rail/intermodal volume.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Prolonged ISM manufacturing expansion (55%+) lifts U.S. trucking and rail carload volumes.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Canal or sea-lane bottlenecks keep ocean container spot rates well above break-even.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Nearshoring factories in North America boost cross-border rail freight.' }
        ],
        preMortem: [
            'A wave of brand-new container ships delivered from Asian yards floods ocean capacity, crashing freight rates.',
            'Steep tariffs trigger a sharp drop in consumer import volumes.',
            'High diesel prices and union wage hikes squeeze trucking and parcel margins.'
        ],
        killSwitch: 'Spot container freight rates and U.S. rail carloads both fall steadily for 3 consecutive months.',
        horizonLabel: '3–18 Months (Fast Freight Rate Cycles)',
        sCurveStage: 'Mature Physical Backbone, Watch Spot Rates, Don’t Buy Peaks'
    },
    {
        id: 'banking-credit',
        name: 'Banking, Credit & Financial Services',
        emoji: '🏦',
        matchRegex: /bank|credit|financ|loan|fintech|insur|jpm|visa|payment|interest rate/i,
        analogyShort: 'Yield Curve Spread & Credit Delinquencies → Predicts Bank Profits',
        determiningFactor: '2-Year vs. 10-Year Treasury Yield Curve Spread + High-Yield Credit Spreads + Weekly Fed Bank Lending & Credit-Card Delinquencies',
        whyItWorksPlain: 'Banks make their core money borrowing cheap short-term money (your savings account) and lending it out at higher long-term rates (mortgages and business loans). Watch two free dials: if long-term rates sit nicely above short-term rates, bank profits widen; if credit-card and corporate loan delinquencies jump, banks have to set aside cash for bad loans.',
        whereToCheckFree: 'FRED Yield Curve (T10Y2Y), FRED High-Yield Credit Spreads (BAMLH0A0HYM2), and Fed H.8 Weekly Bank Data',
        late2026Pulse: 'Fed pushed reserve rates to 4.15% in Dec 2026 with strong 2.9% GDP growth, keeping net interest income healthy while making credit-spread monitoring critical.',
        keyTickers: { core: 'JPM', proxy: 'GS', challenger: 'V', hedge: 'BRK.B' },
        supplyChainLayers: [
            { layer: '1. Central Bank Gravity', who: 'Federal Reserve interest rates and global liquidity conditions.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Payment rails (Visa, Mastercard), credit bureaus (FICO), and exchange/clearinghouses (CME, ICE) that collect tiny toll fees with zero loan-default risk.' },
            { layer: '3. Money-Center Banks', who: 'JPMorgan, Bank of America, Goldman Sachs, profiting from lending, trading, and M&A.' },
            { layer: '4. Consumer Fintechs', who: 'Digital wallets and buy-now-pay-later apps fighting for everyday users.' }
        ],
        sovereignContext: 'Tightly governed by Federal Reserve capital rules, stress tests, and deregulation vs. consumer-protection swings in Washington.',
        consensusLine: 'Markets worry higher-for-longer rates will eventually crack commercial real estate and lower-income borrowers.',
        mispricingThesis: 'Giant fortress banks (like JPM) and payment-rail toll collectors actually thrive in a 4%+ interest-rate world while smaller over-leveraged rivals lose deposits to them.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'A positively sloped yield curve plus 2.5%+ GDP growth keeps bank net interest income strong.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Corporate M&A and IPO deal-making rebounds, boosting Wall Street investment-banking fees.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Bank capital-requirement relief frees up billions for dividend hikes and share buybacks.' }
        ],
        preMortem: [
            'Higher Fed rates finally trigger a sharp spike in credit-card, auto, and private-credit defaults.',
            'An inverted yield curve returns and squeezes lending margins.',
            'Sudden deposit flight hits regional banks again during a market panic.'
        ],
        killSwitch: 'High-yield credit spreads blow out above 5.5% AND major bank loan-loss provisions jump sharply.',
        horizonLabel: '6 Months – 4 Years (Rate & Credit Cycle)',
        sCurveStage: 'Mature Core Economy, Payment Rails & Tokenized Settlement Evolving'
    },
    {
        id: 'pharma-biotech',
        name: 'Pharma, Biotech & Healthcare',
        emoji: '🧬',
        matchRegex: /pharma|biotech|health|drug|med|hospital|glp|cancer|fda|therap|longev/i,
        analogyShort: 'FDA Approval Dates & Weekly Prescriptions → Predicts Drug & Biotech Stocks',
        determiningFactor: 'FDA PDUFA Decision Calendar + Clinical Trial Readout Dates + Weekly Prescription Volume (TRx) + NIH/DARPA Grants',
        whyItWorksPlain: 'Weather and oil prices barely matter to a cancer or weight-loss drug. What moves healthcare stocks are hard scientific proof and government green lights: Phase 3 trial data, exact FDA approval dates (called PDUFA dates), and how fast doctors actually write weekly prescriptions once a drug launches.',
        whereToCheckFree: 'FDA.gov PDUFA Calendar, ClinicalTrials.gov (free public database), and NIH RePORTER grant tracker',
        late2026Pulse: 'High interest rates punish cash-burning early biotechs, pushing capital toward profitable pharma innovators and lab pick-and-shovel suppliers.',
        keyTickers: { core: 'LLY', proxy: 'ISRG', challenger: 'TMO', hedge: 'UNH' },
        supplyChainLayers: [
            { layer: '1. Research & Grants', who: 'University labs, NIH/DARPA grants, and AI protein-folding compute clusters.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Lab instruments, testing gear, and surgical robotics (Thermo Fisher, Intuitive Surgical) that get paid whether Drug A or Drug B wins.' },
            { layer: '3. Drug Developers', who: 'Big Pharma (Eli Lilly) and clinical biotechs risking billions to clear FDA Phase 3 trials.' },
            { layer: '4. Insurers & Pharmacies', who: 'Health insurers and pharmacy networks negotiating drug reimbursement.' }
        ],
        sovereignContext: 'Dominated by FDA approval standards, Medicare drug-price negotiations, and bipartisan U.S. Biosecure rules shifting drug manufacturing out of China.',
        consensusLine: 'Investors crowd into headline weight-loss winners while avoiding smaller biotechs because high interest rates make R&D expensive.',
        mispricingThesis: 'The quiet pick-and-shovel winners, robotic surgery platforms and domestic lab/biomanufacturing suppliers, compound steadily without single-drug FDA binary gamble risk.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Robotic surgery and preventative diagnostic adoption keeps growing double digits across hospitals.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Big Pharma patent cliffs force a wave of cash buyouts of proven mid-sized biotechs.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'AI-designed drug candidates cut early trial failure rates and speed up FDA timelines.' }
        ],
        preMortem: [
            'Congress expands strict government price caps across blockbuster drugs, cutting pharma profit margins.',
            'A Phase 3 clinical trial misses its safety target, cutting a single-drug biotech stock by 70% overnight.',
            'High interest rates starve pre-revenue biotechs of funding, forcing heavy share dilution.'
        ],
        killSwitch: 'Primary Phase 3 clinical trial fails OR Medicare price cuts slash gross margins across flagship therapies.',
        horizonLabel: '1–5 Years (Pick-and-Shovel MedTech) • Binary Events (Clinical Biotech)',
        sCurveStage: 'Mature Healthcare Merging with AI Drug Discovery & Precision Bio'
    },
    {
        id: 'autos-evs',
        name: 'Autos, Electric Vehicles & Autonomous Mobility',
        emoji: '🚗',
        matchRegex: /auto|car|ev\b|electric vehicle|tesla|ford|gm|mobility|robotaxi|battery/i,
        analogyShort: 'Auto Loan Rates, Dealer Inventory & Battery Spot Prices → Predicts Auto/EV Stocks',
        determiningFactor: 'Average New-Car Loan APR + Dealer Days-of-Inventory Supply + Lithium/Battery Pack Spot Prices + Weekly China EV Registrations',
        whyItWorksPlain: 'Just like houses, most people finance cars. When auto loan rates sit high and dealer lots stack up past 75+ days of unsold cars, automakers are forced to slash prices (crushing profits). Meanwhile, falling lithium battery spot prices steadily make EVs cheaper to build, crossing the Wright’s Law cost line against gas cars.',
        whereToCheckFree: 'Cox Automotive Dealer Inventory summaries, FRED Auto Loan Rates, CME Lithium Futures, and monthly U.S. SAAR auto sales',
        late2026Pulse: 'Layered U.S. tariffs shield domestic auto assembly from ultra-cheap Chinese EVs, while ~7%+ financing keeps everyday car buyers picky.',
        keyTickers: { core: 'GM', proxy: 'TSLA', challenger: 'F', hedge: 'MP' },
        supplyChainLayers: [
            { layer: '1. Raw Inputs', who: 'Lithium, rare-earth magnets (MP Materials), aluminum, and flat-rolled steel (Cleveland-Cliffs).' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Power semiconductors, thermal pumps, autonomous lidar/vision chips, and charging switchgear.' },
            { layer: '3. Automakers', who: 'Tesla, GM, Ford, Toyota battling between profitable hybrids, EVs, and robotaxis.' },
            { layer: '4. Dealers & Parts Aftermarket', who: 'AutoZone / O’Reilly (actually thrive when high car prices force people to repair old cars!).' }
        ],
        sovereignContext: 'Ground zero for U.S. tariffs, FEOC battery/magnet sourcing bans, EV tax credit debates, and NHTSA autonomous-driving safety rules.',
        consensusLine: 'Market thinks legacy automakers are dinosaurs while pricing pure autonomy/robotaxi dreams at sky-high multiples.',
        mispricingThesis: 'The real physical bottlenecks (rare-earth magnets, battery storage, and automotive power chips) and aftermarket repair chains earn steadier returns than brutal car-factory price wars.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Battery pack costs drop further below $100/kWh, unlocking profitable sub-$30K EVs without subsidies.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'City-by-city regulatory approvals unlock commercial autonomous robotaxi fleets.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Lower auto-loan rates release pent-up demand from the oldest average U.S. car fleet in history (~12.6 years).' }
        ],
        preMortem: [
            'Global EV price war crushes factory margins across both legacy and EV makers.',
            'Unsupervised self-driving approvals drag 5 years longer than hype promises.',
            'Tariffs on Mexican/Canadian auto parts raise assembly costs overnight.'
        ],
        killSwitch: 'Dealer unsold inventory climbs past 85 days while average vehicle incentives/discounts surge.',
        horizonLabel: '1–3 Years (Auto Cycle) • 3–10 Years (Autonomous Robotaxis)',
        sCurveStage: 'Cost-Curve Crossover (EVs/Hybrids) → Early Pilot (Robotaxis)'
    },
    {
        id: 'retail-consumer',
        name: 'Retail, E-Commerce & Consumer Brands',
        emoji: '🛒',
        matchRegex: /retail|consumer|shop|store|e-comm|apparel|brand|walmart|amazon|costco|restaurant/i,
        analogyShort: 'Real Wage Growth, Credit-Card Spend & Foot Traffic → Predicts Retail Winners',
        determiningFactor: 'Wage Growth Minus Inflation (Real Purchasing Power) + Monthly U.S. Retail Sales + Store Foot-Traffic & Import Tariff Schedules',
        whyItWorksPlain: 'Retail comes down to one simple question: do regular families have extra money left after paying rent, electricity, and groceries? When inflation runs hot (like ~3.7% right now), shoppers trade DOWN to giant value clubs (Costco, Walmart) and cut back on pricey luxury or middle-tier mall brands, visible immediately in monthly retail sales and foot-traffic trackers.',
        whereToCheckFree: 'U.S. Census Monthly Retail Sales Report, BLS CPI vs. Wage Growth, and Walmart/Costco monthly comp-sales updates',
        late2026Pulse: '3.7% inflation and Section 301 import tariffs reward giant scale retailers with domestic supply chains and automated warehouses while squeezing small importers.',
        keyTickers: { core: 'WMT', proxy: 'AMZN', challenger: 'COST', hedge: 'SYM' },
        supplyChainLayers: [
            { layer: '1. Overseas & Domestic Factories', who: 'Apparel, electronics, and food factories exposed directly to U.S. tariff schedules.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Automated warehouse robotics (Symbotic), parcel logistics, and retail ad-tech networks.' },
            { layer: '3. Scale Value Giants', who: 'Walmart, Costco, Amazon using massive buying scale to beat rivals on price.' },
            { layer: '4. Specialty Brands', who: 'Discretionary apparel and restaurant chains highly sensitive to consumer moods.' }
        ],
        sovereignContext: 'Directly hit by U.S. import tariffs (10%–35% across Asian manufacturing hubs) and consumer-affordability political pressure.',
        consensusLine: 'Everyone assumes tariffs and inflation hurt all retail equally.',
        mispricingThesis: 'Inflation actually helps giant membership/value retailers steal permanent market share from weaker chains, while high-margin digital ads and robotic warehouses silently expand their profits.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Value-focused shoppers keep shifting grocery and essentials spending to scale leaders.' },
            { leg: 'Leg 2', prob: 'High', text: 'High-margin retail advertising and membership fees grow much faster than physical store sales.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Automated robotic fulfillment cuts labor and shipping cost per order every year.' }
        ],
        preMortem: [
            'Sharp tariff hikes force sudden shelf-price jumps that cause shoppers to cut discretionary spending.',
            'Rising unemployment hits credit-card spending hard.',
            'Rich 35x–50x valuations on defensive staples like Costco/Walmart compress if rates stay elevated.'
        ],
        killSwitch: 'Same-store customer traffic turns negative AND gross margins shrink from tariff absorption.',
        horizonLabel: '6 Months – 4 Years (Steady Compounders, Watch Valuation)',
        sCurveStage: 'Mature Industry Transforming via Robotic Logistics & Retail Media'
    },
    {
        id: 'software-cyber',
        name: 'Cloud Software, SaaS & Cybersecurity',
        emoji: '🛡️',
        matchRegex: /software|saas|cyber|cloud|tech|internet|security|data|palantir|microsoft/i,
        analogyShort: 'Enterprise IT Budgets, Cyber Breach Waves & 10-Year Treasury Yield → Predicts Software Stocks',
        determiningFactor: '10-Year U.S. Treasury Yield (Valuation Gravity) + Enterprise CIO IT Budget Surveys + Major Corporate/Government Cyber Breach Events',
        whyItWorksPlain: 'Software companies have almost zero physical factory costs (75%–85% gross margins!), so weather and oil don’t touch them. Instead, two invisible dials run the show: (1) Interest rates (higher 10-year bond yields shrink what Wall Street will pay for future software profits), and (2) Corporate IT budgets & high-profile hacks, because no CEO ever gets fired for boosting cybersecurity spend after a rival gets hacked.',
        whereToCheckFree: 'FRED 10-Year Treasury Yield (DGS10), CISA Known Exploited Vulnerabilities Alerts (free), and quarterly cloud hyperscaler growth',
        late2026Pulse: 'Rising Fed rates (~4.15%) punish overpriced hype software, forcing investors to demand real AI monetization, free cash flow, and mission-critical lock-in.',
        keyTickers: { core: 'MSFT', proxy: 'CRWD', challenger: 'PLTR', hedge: 'PANW' },
        supplyChainLayers: [
            { layer: '1. Physical Compute & Power', who: 'AI chips (Nvidia), cloud data centers (AWS/Azure), and electricity.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Mission-critical identity, cloud cybersecurity (CrowdStrike, Palo Alto), and core data infrastructure that companies cannot turn off without shutting down.' },
            { layer: '3. AI Operating Systems', who: 'Palantir and Microsoft embedding autonomous AI agents directly into company workflows.' },
            { layer: '4. Point-Solution Apps', who: 'Single-feature SaaS tools vulnerable to being replaced by AI agents.' }
        ],
        sovereignContext: 'Driven by strict government cybersecurity rules (CISA, Pentagon Zero-Trust mandates) and defense AI software modernization.',
        consensusLine: 'Market fears AI agents will kill traditional per-seat software subscriptions.',
        mispricingThesis: 'AI agents actually multiply cybersecurity attack surfaces and data-governance complexity, making security and core AI operating systems MORE indispensable, not less.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Rising AI-driven cyberattacks force boards to keep cybersecurity as the #1 protected IT budget line.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Usage-based AI agent pricing replaces stalled per-seat software billing.' },
            { leg: 'Leg 3', prob: 'Medium', text: '10-year Treasury yields stabilize, easing valuation pressure on high-cash-flow software leaders.' }
        ],
        preMortem: [
            'AI coding tools let companies build cheap internal software, eroding legacy SaaS pricing power.',
            '10-year bond yields push past 5%, compressing 50x–100x software multiples sharply even while sales grow.',
            'A major software outage damages customer trust overnight.'
        ],
        killSwitch: 'Net Dollar Retention (existing customer renewal + expansion rate) drops below 100% across flagship software leaders.',
        horizonLabel: '1–5 Years (High-Margin Compounders, Extremely Valuation Sensitive)',
        sCurveStage: 'Cost-Curve Crossover (Agentic AI & Zero-Trust Security)'
    },
    {
        id: 'weather-energy-proxies',
        name: 'Oil, Natural Gas, LNG & Weather-Driven Power',
        emoji: '⛈️',
        matchRegex: /oil|gas|lng|energy|weather|hurricane|petroleum|refin|power|utilit/i,
        analogyShort: 'Weather Forecasts (HDD/CDD), Hurricanes & Weekly EIA Draws → Predicts Oil, LNG & Power',
        determiningFactor: 'NOAA/ECMWF 14-Day Weather Maps (Heating/Cooling Degree Days) + Gulf Hurricane Tracks + Wednesday EIA Energy Inventories + EU Gas Storage %',
        whyItWorksPlain: 'This is the classic Eduardo Saverin trade from The Social Network, upgraded for 2026! Physical energy runs on razor-thin storage buffers. When a polar vortex freezes Europe, a brutal heatwave roasts Texas, or a hurricane aims at Gulf refineries, real-world fuel and electricity supplies tighten instantly, moving futures and energy stocks weeks before quarterly earnings.',
        whereToCheckFree: 'NOAA 14-Day Forecasts, EIA Weekly Petroleum & Gas Reports (Wed 10:30 AM / Thu 10:30 AM ET), AGSI+ EU Gas Storage, and ERCOT Live Grid',
        late2026Pulse: 'Ongoing Middle East/Iran conflict (10th month) keeps global energy risk elevated while AI data centers add brand-new baseline electricity demand underneath seasonal weather swings.',
        keyTickers: { core: 'XOM', proxy: 'LNG', challenger: 'VST', hedge: 'CEG' },
        supplyChainLayers: [
            { layer: '1. Weather, Reserves & Geopolitics', who: 'NOAA weather systems, OPEC supply discipline, and sea-lane security (Strait of Hormuz).' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'LNG export liquefaction terminals (Cheniere), pipelines, and Gulf Coast refineries that take a decade to permit and build.' },
            { layer: '3. Integrated Supermajors & Power', who: 'Exxon Mobil (crude + refining) and Vistra/Constellation (merchant gas + nuclear power).' },
            { layer: '4. Everyday Fuel & Utilities', who: 'Gas stations, airlines (hurt when fuel spikes), and local electric utilities.' }
        ],
        sovereignContext: 'Shaped by U.S. LNG export permits, Strategic Petroleum Reserve refills, Middle East sanctions, and nuclear power production tax credits.',
        consensusLine: 'Casual investors treat energy stocks as unpredictable coin flips rather than physical systems governed by weather, storage, and chokepoints.',
        mispricingThesis: 'Pairing cheap cash-flow multiples (~13x–19x) with real-time weather/inventory dials creates an inflation-proof edge that often rallies when tech stocks stumble.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Peak winter cold snaps or summer heatwaves drain gas storage and spike wholesale electricity spreads.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Middle East chokepoint friction or Gulf storms keep oil futures and refining crack spreads firm.' },
            { leg: 'Leg 3', prob: 'High', text: '20-year AI data-center power deals and U.S. LNG exports lock in structural cash flow underneath seasonal swings.' }
        ],
        preMortem: [
            'Unusually mild weather leaves gas and oil storage overflowing, crashing futures quickly.',
            'OPEC breaks production discipline and floods cheap crude during a global slowdown.',
            'Chasing a stock AFTER a hurricane headline already pushed it +12% above its 50-day average.'
        ],
        killSwitch: 'Global energy inventories swell well above 5-year averages while OPEC adds supply and mild weather persists.',
        horizonLabel: '2 Weeks – 9 Months (Weather/Inventory Swing) • 2–5 Yrs (Cash/Dividend Core)',
        sCurveStage: 'Mature Physical Core + AI Power Load Revival'
    },
    {
        id: 'grid-hardware',
        name: 'Grid Bottleneck Hardware & Solid-State Power',
        emoji: '🔌',
        matchRegex: /grid|transformer|electrical|switchgear|voltage|cooling|substation/i,
        analogyShort: 'Transformer Waitlists & Wholesale PPI → Predicts Grid Hardware Leaders',
        determiningFactor: 'U.S. Transformer Producer Price Index (FRED PPI) + 2-to-4 Year Factory Lead Times + Utility Interconnection Queues',
        whyItWorksPlain: 'You cannot plug an AI data center or new factory into a wall outlet, it needs giant custom power transformers and switchgear. Because U.S. transformer waitlists are stuck at 2–4 years and factory prices jumped 88%, watching the free government PPI price chart and backlog updates tells you whether equipment makers still hold total pricing power.',
        whereToCheckFree: 'FRED Transformer PPI (PCU335311), EIA Grid Monitor, and quarterly backlog updates from GEV / Eaton / Powell',
        late2026Pulse: 'GE Vernova’s electrification backlog topped $42.2B (+60% YoY) while rising household electric bills became a bipartisan post-midterm political priority.',
        keyTickers: { core: 'GEV', proxy: 'POWL', challenger: 'ETN', hedge: 'CLF' },
        supplyChainLayers: [
            { layer: '1. Specialty Steel & Copper', who: 'Grain-Oriented Electrical Steel (Cleveland-Cliffs sole U.S. monopoly) and copper mines.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Large power transformers, switchgear, and liquid cooling (GE Vernova, Eaton, Powell, Vertiv).' },
            { layer: '3. Grid Builders', who: 'Licensed high-voltage line crews (Quanta Services) physically stringing the wires.' },
            { layer: '4. End Buyers', who: 'AI hyperscalers (Microsoft, Amazon, Google) and local electric utilities.' }
        ],
        sovereignContext: 'Supported by bipartisan grid-resilience funding, state rules pushing Big Tech to co-fund grid upgrades, and potential Defense Production Act transformer relief.',
        consensusLine: 'Investors obsess over AI chips and treat electrical hardware as slow, boring industrial gear.',
        mispricingThesis: 'Physical transformer deficits stretch through 2030, giving boring electrical suppliers multi-year waitlists and tech-like profit growth.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Hyperscalers sign multi-year take-or-pay grid hardware contracts to jump power queues.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Bipartisan tariff carve-outs or DPA grants fund domestic transformer and electrical-steel plants.' },
            { leg: 'Leg 3', prob: 'Medium-Low', text: 'Solid-state transformers hit first commercial AI campus rollout, opening an S-curve upgrade wave.' }
        ],
        preMortem: [
            'An abrupt AI capex freeze cancels data-center power orders right as new 2027–2028 factories open.',
            'Tariffs on imported copper and steel squeeze equipment profit margins.',
            'Solid-state transformers stay stuck in expensive lab trials for another decade.'
        ],
        killSwitch: 'Large transformer lead times fall below 12 months AND GEV/Eaton electrification backlogs shrink 2 quarters straight.',
        horizonLabel: '6–24 Months (Backlog Execution) • 3–5 Years (Grid Modernization)',
        sCurveStage: 'Capacity Crunch (Legacy) → Early Industrial (Solid-State)'
    },
    {
        id: 'critical-minerals',
        name: 'Ex-China Critical Minerals & Waste-to-Metals',
        emoji: '🧲',
        matchRegex: /mineral|rare earth|magnet|mining|lithium|cobalt|gallium|copper|metal|steel/i,
        analogyShort: 'China Export-License Approvals & Spot Oxide Prices → Predicts Western Refiners',
        determiningFactor: 'China Export-License Approval Rates + NdPr Rare-Earth Oxide Spot Prices + U.S. DOE / EU RESourceEU Offtake Awards',
        whyItWorksPlain: 'China refines ~90% of the world’s rare-earth magnets needed for fighter jets, EVs, and robots, and uses reversible export permits as leverage. Every time Beijing slows permit approvals or Western governments announce binding non-China price floors, Western refiners and magnet plants re-rate sharply.',
        whereToCheckFree: 'Asian Metal / SMM NdPr Spot Trackers, DOE MESC Award Announcements, and EU Critical Raw Materials Act bulletins',
        late2026Pulse: '$500M+ in DOE supply-chain awards (Aug 2026), $70M PROSPECT grants (Dec 2026), and >€2B committed via EU RESourceEU are actively funding non-China midstream plants.',
        keyTickers: { core: 'MP', proxy: 'UUUU', challenger: 'USAR', hedge: 'CLF' },
        supplyChainLayers: [
            { layer: '1. Raw Mines & Industrial Waste', who: 'Existing mines (Mountain Pass) plus coal ash, mine tailings, and scrap magnets.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Midstream chemical separation and refining mills (MP Materials, Energy Fuels’ White Mesa), the real bottleneck China dominates.' },
            { layer: '3. Finished Magnets & Traceability', who: 'U.S./EU permanent-magnet factories and FEOC compliance software.' },
            { layer: '4. End Buyers', who: 'Defense primes (Lockheed), robotics builders, and automakers (GM, Tesla).' }
        ],
        sovereignContext: 'Direct bipartisan national-security priority: binding EU magnet rules (Nov 2026), U.S. FEOC bans, and active DOE/EU funding pools.',
        consensusLine: 'Wall Street thinks Western mineral companies always go broke when China dumps cheap supply.',
        mispricingThesis: 'Binding government sourcing laws and sovereign price floors are turning Western refining from a free-market gamble into a protected national-security utility.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Beijing re-tightens heavy rare-earth export permits during 2027 trade talks.' },
            { leg: 'Leg 2', prob: 'High', text: 'U.S. DOE or EU RESourceEU locks in binding minimum price-floor offtake contracts.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Waste-to-metals and magnet-recycling pilots prove commercial profitability faster than 15-year greenfield mines.' }
        ],
        preMortem: [
            'China floods cheap rare earths to starve Western plants before binding price floors kick in.',
            'Waste-to-metals chemistry works in small labs but breaks down at industrial factory volume.',
            'Automakers shift faster to magnet-free motors, cutting non-defense demand.'
        ],
        killSwitch: 'U.S. and EU waive FEOC/CRMA domestic-sourcing deadlines AND Beijing permanently drops export licensing.',
        horizonLabel: '1–3 Years (MP/UUUU Commercial Ramp) • 3–7 Years (Waste-to-Metals)',
        sCurveStage: 'Grant-Funded Prototype → Early Industrial Scale'
    },
    {
        id: 'allied-maritime',
        name: 'Defense, Shipbuilding & Autonomous Sea Drones',
        emoji: '⚓',
        matchRegex: /defense|ship|maritime|navy|drone|usv|military|weapon|aerospace/i,
        analogyShort: 'Daily 5 PM Pentagon Contracts & Red Sea Alerts → Predicts Defense & Autonomy Stocks',
        determiningFactor: 'Daily 5:00 PM ET Pentagon Contract Awards Wire + Congressional Defense Appropriations Votes + Maritime Chokepoint Security Alerts',
        whyItWorksPlain: 'Unlike secret corporate deals, the Pentagon literally posts every major defense contract award publicly every weekday at 5:00 PM ET! Combining that free contract wire with actual Congressional appropriations (real money, not just authorized bills) and global sea-lane flashpoints shows you exactly where defense revenue is inflecting.',
        whereToCheckFree: 'Defense.gov Daily Contracts (5 PM ET weekdays), USASpending.gov, and Congress.gov Appropriations tracker',
        late2026Pulse: 'Finalized FY2027 NDAA authorizes $59.9B+ in shipbuilding and legally mandates Distributed Modular Shipbuilding plus GPS-denied autonomous sea vessels (USVs).',
        keyTickers: { core: 'HII', proxy: 'KTOS', challenger: 'BWXT', hedge: 'GD' },
        supplyChainLayers: [
            { layer: '1. Specialty Steel & Propulsion', who: 'Naval nuclear reactors (BWXT sole monopoly) and military-grade armor steel.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'GPS-denied autonomy software (HII Odyssey, Palantir), maritime sensors (L3Harris), and modular fabricators.' },
            { layer: '3. Shipyards & Drone Builders', who: 'Huntington Ingalls, General Dynamics, and Kratos attritable drones.' },
            { layer: '4. Sovereign Customers', who: 'U.S. Navy, AUKUS allies (UK/Australia), NATO, and Indo-Pacific partners.' }
        ],
        sovereignContext: 'Bipartisan survival priority even under a divided Congress, watch actual FY27 Defense Appropriations and the $30B+ DPA request.',
        consensusLine: 'Investors dismiss shipbuilding as slow, low-margin, and perpetually behind schedule.',
        mispricingThesis: 'Legally mandating modular distributed shipbuilding and mass-produced autonomous sea drones opens a fast-growing software & fabrication lane inside an old industry.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Congress passes full FY27 shipbuilding appropriations and expanded DPA funding.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'Navy awards its first multi-hull operational contracts for GPS-denied unmanned sea fleets.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Red Sea and undersea-cable threats push European/Asian allies to co-fund shared autonomous patrols.' }
        ],
        preMortem: [
            'Divided-Congress budget standoffs trigger continuing resolutions that freeze brand-new autonomy starts.',
            'Severe marine-welder labor shortages cap ship module output regardless of budget size.',
            'Harsh saltwater and electronic jamming make sea drones far costlier to maintain than promised.'
        ],
        killSwitch: 'FY27–FY28 appropriations cut unmanned maritime lines AND Navy delays distributed shipbuilding rules past 2028.',
        horizonLabel: '6–24 Months (Appropriations & Valuation) • 2–5 Years (USV Fleet Scale)',
        sCurveStage: 'Niche Industrial (USVs) / Policy-Driven Overhaul (Distributed Yards)'
    },
    {
        id: 'nuclear-enrichment',
        name: 'Nuclear Baseload, Uranium & Enrichment',
        emoji: '☢️',
        matchRegex: /nuclear|uranium|smr|reactor|enrich|haleu|fission/i,
        analogyShort: 'Uranium & Enrichment (SWU) Spot Prices + Power Auctions → Predicts Nuclear Stocks',
        determiningFactor: 'Weekly Uranium (U3O8) & Enrichment (SWU) Spot Prices + PJM Electricity Capacity Auctions + Russian Import Ban Deadlines',
        whyItWorksPlain: 'A nuclear plant cannot burn raw rocks, uranium has to be mined, converted, and enriched in specialized centrifuges. Because Russia used to supply a huge chunk of Western enrichment and the U.S. legal ban tightens toward 2028, watching weekly uranium/SWU spot prices and regional power-auction clearing prices shows you the exact profit pressure pushing utilities to sign 20-year contracts.',
        whereToCheckFree: 'Numerco / TradingEconomics Uranium Spot, UxC SWU Market Summaries, and PJM Capacity Auction Results',
        late2026Pulse: 'Speculative pre-revenue SMR startups fell 50%–76% in 2026, creating a dramatic contrast with profitable operating nuclear fleets (CEG) and domestic fuel bottlenecks (LEU, CCJ).',
        keyTickers: { core: 'CEG', proxy: 'LEU', challenger: 'CCJ', hedge: 'BWXT' },
        supplyChainLayers: [
            { layer: '1. High-Grade Mines', who: 'Safe Western uranium reserves in Canada/Australia (Cameco).' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Domestic uranium enrichment centrifuges (Centrus Energy) and nuclear-grade reactor parts (BWXT).' },
            { layer: '3. Operating 24/7 Fleets', who: 'Constellation Energy and Vistra selling real zero-carbon electricity today.' },
            { layer: '4. Future Startups', who: 'Pre-revenue SMR developers (Oklo, NuScale), watch closely, don’t confuse 2032 dreams with 2027 cash.' }
        ],
        sovereignContext: 'Protected by federal Nuclear Production Tax Credits (revenue floor), Russian uranium import bans, and billions in DOE domestic enrichment funding.',
        consensusLine: 'After the 2026 SMR stock crash, skeptics assume nuclear is "always 10 years away."',
        mispricingThesis: 'Existing nuclear fleets and U.S. uranium enrichment are NOT 10 years away, they are profitable, sold-out physical bottlenecks needed right now.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Additional 20-year hyperscaler nuclear power contracts lock in premium electricity pricing.' },
            { leg: 'Leg 2', prob: 'High', text: 'DOE disburses domestic enrichment funding as Russian import waivers tighten.' },
            { leg: 'Leg 3', prob: 'Medium-Low', text: 'First NRC commercial SMR approval de-risks next-decade reactor buildouts.' }
        ],
        preMortem: [
            'Regulators restrict behind-the-meter AI nuclear deals to shield household electric bills.',
            'Kazakhstan or new mines flood uranium supply faster than forecast.',
            'A nuclear safety scare anywhere in the world stalls political support overnight.'
        ],
        killSwitch: 'Long-term uranium contract prices drop under $60/lb AND federal nuclear production tax credits get repealed.',
        horizonLabel: '1–3 Years (Operating Fleets & Fuel) • 5–10+ Years (SMRs)',
        sCurveStage: 'Commercial Revival (Fleets/Fuel) → Early Licensing (SMRs)'
    },
    {
        id: 'physical-ai',
        name: 'Physical AI, Warehouse & Factory Robotics',
        emoji: '🤖',
        matchRegex: /robot|physical ai|automat|factory|manufactur|humanoid|warehouse/i,
        analogyShort: 'ISM New Orders PMI & Skilled-Labor Wages → Predicts Robotics & Automation Stocks',
        determiningFactor: 'Monthly ISM Manufacturing New Orders Index (above 50 = growth!) + Skilled-Worker Wage Inflation + U.S. Factory Reshoring Permits',
        whyItWorksPlain: 'Factories and warehouses buy robots for simple math: when factories get busy (ISM New Orders above 50) AND human labor stays scarce and expensive, buying a robot pays for itself fast. The monthly ISM Manufacturing report drops on the 1st business day of every month at 10 AM ET, giving you an early green light for automation orders.',
        whereToCheckFree: 'ISM Manufacturing Report (1st business day monthly, 10 AM ET) & BLS Wage Inflation tracker',
        late2026Pulse: 'November 2026 ISM Manufacturing PMI hit 55.4% with New Orders surging to 56.9%, an 11-month expansion streak pushing factories straight toward automation.',
        keyTickers: { core: 'ROK', proxy: 'SYM', challenger: 'TER', hedge: 'ISRG' },
        supplyChainLayers: [
            { layer: '1. Actuators, Magnets & Vision Chips', who: 'Rare-earth magnets (MP), AI simulation/edge chips (Nvidia), and precision sensors.' },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: 'Factory control brains & software (Rockwell Automation) with huge switching costs once wired into an assembly line.' },
            { layer: '3. Autonomous Fleet Platforms', who: 'AI warehouse robot systems (Symbotic) backed by multi-billion retail backlogs.' },
            { layer: '4. Sci-Fi Humanoids', who: 'General-purpose humanoid prototypes still 5–10 years from mass household scale.' }
        ],
        sovereignContext: 'Powered indirectly by U.S. tariffs forcing manufacturing reshoring into a country with a structural shortage of skilled welders and factory workers.',
        consensusLine: 'Tech headlines obsess over viral humanoid robot videos while ignoring profitable industrial automation leaders.',
        mispricingThesis: 'Every tariff that pulls a factory back to America forces companies to buy industrial automation because U.S. labor cannot fill the gap alone.',
        catalysts: [
            { leg: 'Leg 1', prob: 'High', text: 'Sustained ISM New Orders above 55% converts reshoring blueprints into real automation orders.' },
            { leg: 'Leg 2', prob: 'Medium', text: 'AI vision models cut robot setup time dramatically, opening mid-sized factories as customers.' },
            { leg: 'Leg 3', prob: 'Medium', text: 'Major retail/logistics operators sign multi-billion robotic warehouse rollouts.' }
        ],
        preMortem: [
            'Prolonged tariff/rate uncertainty causes manufacturers to freeze big factory upgrade budgets.',
            'Low-cost Asian robotics makers undercut Western automation margins.',
            'Customer concentration hiccups slow deployment schedules.'
        ],
        killSwitch: 'ISM Manufacturing New Orders drops back below 47 for 3 straight months AND automation backlogs shrink.',
        horizonLabel: '1–5 Years (Factory/Warehouse Automation) • 5–10 Years (Humanoids)',
        sCurveStage: 'Niche Industrial → Early Cost-Curve Crossover'
    }
];

/**
 * Matches ANY user-entered industry/topic string (or sector ID) to the best
 * Universal Industry Causal Proxy blueprint, and if it's a brand-new niche topic
 * (like "Coffee", "Space", "Video Games"), builds a clean tailored Causal Proxy
 * blueprint on the fly so the user NEVER hits a dead end!
 */
export function resolveIndustryCausalBlueprint(queryOrId) {
    const raw = String(queryOrId || '').trim();
    if (!raw) return UNIVERSAL_INDUSTRIES[0];

    const exactId = UNIVERSAL_INDUSTRIES.find(ind => ind.id === raw.toLowerCase());
    if (exactId) return exactId;

    const exactName = UNIVERSAL_INDUSTRIES.find(ind => ind.name.toLowerCase() === raw.toLowerCase());
    if (exactName) return exactName;

    const regexMatch = UNIVERSAL_INDUSTRIES.find(ind => ind.matchRegex.test(raw));
    if (regexMatch) return regexMatch;

    // Smart custom synthesizer for literally any niche industry typed by the user
    const niceName = raw.replace(/\b\w/g, c => c.toUpperCase());
    return {
        id: 'custom-' + raw.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: niceName,
        emoji: '🧭',
        isCustomSynthesized: true,
        analogyShort: `Real-World Input Cost + Customer Demand Signal → Predicts ${niceName}`,
        determiningFactor: `Physical Input/Supply Bottleneck + Leading Customer Activity Metric + Regulatory/Tariff Triggers for ${niceName}`,
        whyItWorksPlain: `Even for a specialized niche like ${niceName}, the "Weather → Oil" strategy works the exact same way: ask what physical constraint limits supply (raw inputs, permits, labor, or factories) and what public real-world number moves BEFORE companies publish quarterly earnings (monthly trade volume, wholesale prices, foot traffic, or government contracts).`,
        whereToCheckFree: `FRED Wholesale PPI for ${niceName}, U.S. Census Monthly Trade Data, USASpending.gov awards, and industry spot-price trackers`,
        late2026Pulse: `Late-2026 macro backdrop: Fed rates at 4.15%, inflation ~3.7%, U.S. manufacturing expanding (ISM 55.4%), and active tariff/supply-chain reshoring.`,
        keyTickers: { core: 'SPY', proxy: 'GEV', challenger: 'MSFT', hedge: 'XOM' },
        supplyChainLayers: [
            { layer: '1. Raw Inputs & Energy', who: `The basic commodities, energy, or data required to make ${niceName} possible.` },
            { layer: '2. Boring Chokepoint (★ Pick-and-Shovel)', who: `The specialized parts, compliance software, testing gear, or equipment suppliers every ${niceName} company must buy from.` },
            { layer: '3. Operators & Platforms', who: `The core businesses turning inputs into products or services in ${niceName}.` },
            { layer: '4. Famous Consumer Brands', who: `The household-name brands fighting loudly over marketing and customer attention.` }
        ],
        sovereignContext: `Check whether federal grants (DOE, DoD, NSF, USDA), tariffs, or safety regulations are pushing real appropriated cash into, or putting friction on, ${niceName}.`,
        consensusLine: `Most everyday investors only hear about ${niceName} after big headlines hit social media or TV.`,
        mispricingThesis: `Instead of guessing which headline brand wins ${niceName}, look one layer deeper for the unsexy supplier with long waitlists and high switching costs.`,
        catalysts: [
            { leg: 'Leg 1', prob: 'Medium', text: `Real-world demand indicator (monthly orders, permits, or spot pricing) turns upward ahead of quarterly earnings.` },
            { leg: 'Leg 2', prob: 'Medium', text: `A supply bottleneck or policy shift gives the strongest ${niceName} suppliers real pricing power.` },
            { leg: 'Leg 3', prob: 'Medium', text: `Institutional capital rotates from crowded headlines into profitable ${niceName} enablers.` }
        ],
        preMortem: [
            `Higher interest rates (~4.15% Fed rate) squeeze customer financing or slow growth in ${niceName}.`,
            `New competitors flood the market once high profits show up, crushing margins.`,
            `A promising future story runs into a "right about 2040, out of cash in 2028" timing trap.`
        ],
        killSwitch: `Leading real-world demand drops for 2 straight quarters while profit margins shrink and debt climbs.`,
        horizonLabel: '1–3 Years (Verify S-Curve Stage Before Sizing Up)',
        sCurveStage: 'Custom Topic, Run Step 02 Forensics to Verify S-Curve Stage'
    };
}
