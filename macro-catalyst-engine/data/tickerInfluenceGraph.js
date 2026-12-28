/**
 * EXTENDED TICKER X-RAY & PRICE-INFLUENCE KNOWLEDGE GRAPH
 * Covers major household tickers (NVDA, AAPL, MSFT, AMZN, GOOGL, META, TSLA, AMD,
 * AVGO, TSM, ASML, LMT, RTX, NEE, CAT, JPM, XOM, LLY, COST, WMT, F) PLUS
 * an intelligent sector-aware synthesizer so typing ANY US ticker produces
 * connected sectors, upstream price influencers, downstream sympathy movers,
 * related 2046 emerging fields, and a full Hedge Fund / Analyst checklist.
 */

export const EXTRA_TICKER_GRAPH = {
    'META': {
        name: 'Meta Platforms, Inc.',
        sectorName: 'Social Media, Behavioral Advertising & AI',
        connectedSectors: ['Digital Advertising & Attention Economy', 'AI Data Centers (Power Pull-Through)', 'VR / AR Hardware', 'Youth Online Safety & Antitrust Policy'],
        plainSummary: 'The owner of Facebook, Instagram, and WhatsApp, an extraordinarily profitable behavioral-advertising machine ($160B+ sales) that scores low on our Planet & Human Environment Audit due to addictive feed mechanics, youth mental-health harm, surveillance tracking, and outrage/propaganda amplification.',
        snapshot: { price: 618.40, changePct: -0.45, ma50: 604.20, ma200: 552.80, high52w: 654.00, low52w: 442.10, marketCapB: 1560, peTTM: 28.4, forwardPE: 24.6, evEbitda: 17.8, revGrowthPct: 19.2, grossMarginPct: 81.4, opMarginPct: 41.8, roicPct: 29.4, debtToEquity: 0.24, beta: 1.34, shortInterestPct: 1.1 },
        horizonLabel: '1–5 Years (High-Margin Ad Giant, Heavy Regulatory & Ethical Risk)',
        influencedBy: [
            { symbol: 'NVDA', relation: 'AI Capex Supplier', why: 'Meta spends $50B+/yr buying Nvidia AI clusters to train ad-targeting and Llama models.' },
            { symbol: 'GOOGL', relation: 'Digital Ad Duopoly Peer', why: 'Advertising budgets shifting across digital platforms move Meta and Alphabet together.' },
            { symbol: 'AAPL', relation: 'Mobile Privacy Gatekeeper', why: 'iOS privacy rules directly affect how much personal behavior Meta can track across apps.' }
        ],
        influences: [
            { symbol: 'VRT', relation: 'AI Data-Center Cooling', why: 'Meta’s giant AI data-center capex raises lift Vertiv and grid-power suppliers.' },
            { symbol: 'GEV', relation: 'Grid & Power Demand', why: 'New gigawatt Meta AI campuses directly tighten U.S. electricity and transformer supply.' },
            { symbol: 'SNAP', relation: 'Social Ad Sympathy', why: 'Meta’s quarterly ad-pricing commentary immediately swings Snap and Pinterest.' }
        ],
        emergingFields: [
            { field: 'Open-Weight AI Models & Smart Glasses (AR)', stage: 'Early Commercial', horizon: '3–8 yrs', tie: 'Trying to own the next post-smartphone wearable interface so Apple cannot gatekeep its tracking.' }
        ],
        causalProxy: {
            signal: 'Global Digital Ad-Price (CPM) Surveys + Hyperscaler Capex Guidance + U.S./EU Online Safety & Antitrust Rulings',
            whereToCheck: 'Quarterly digital-ad agency CPM trackers, FTC antitrust docket, and EU Digital Services Act (DSA) fines',
            causalChain: 'Rising ad prices + AI-driven time-spent boosts revenue fast, while EU/U.S. privacy or youth-safety laws threaten the behavioral-targeting engine.'
        },
        sovereignNote: 'Faces active FTC antitrust scrutiny, bipartisan U.S. youth mental-health lawsuits, and strict EU Digital Services Act penalties for disinformation and behavioral tracking.',
        bullCase: '1) AI ad-ranking keeps raising ad prices and 40%+ operating margins; 2) WhatsApp business messaging scales globally; 3) Trades at a modest ~24.6x forward P/E relative to Big Tech peers.',
        bearCase: 'Pre-Mortem: Binding U.S./EU youth-safety laws and behavioral-ad bans crack its core targeting moat while $60B+/yr AI capex eats free cash flow. Kill Switch: Ad impressions or average price-per-ad drops for two consecutive quarters alongside major regulatory divestiture orders.'
    },
    'GOOGL': {
        name: 'Alphabet Inc. (Google)',
        sectorName: 'Search, YouTube, Cloud & AI',
        connectedSectors: ['Search & Digital Advertising', 'Cloud Infrastructure (GCP)', 'Autonomous Robotaxis (Waymo)', 'Quantum & Scientific AI'],
        plainSummary: 'The parent company of Google Search, YouTube, Android, Google Cloud, and Waymo, combining high-utility everyday tools with a massive surveillance-ad business facing antitrust and AI-search disruption.',
        snapshot: { price: 194.20, changePct: 0.88, ma50: 186.50, ma200: 174.10, high52w: 206.80, low52w: 148.20, marketCapB: 2380, peTTM: 24.8, forwardPE: 21.4, evEbitda: 15.6, revGrowthPct: 14.2, grossMarginPct: 58.1, opMarginPct: 32.4, roicPct: 26.8, debtToEquity: 0.09, beta: 1.06, shortInterestPct: 0.8 },
        horizonLabel: '2–5 Years (Reasonably Priced Tech Giant, Watch AI Search & Antitrust)',
        influencedBy: [
            { symbol: 'MSFT', relation: 'Cloud & AI Search Rival', why: 'Azure and OpenAI search adoption test Google’s traditional search ad monopoly.' },
            { symbol: 'META', relation: 'Digital Ad Market Pulse', why: 'Macro ad-spend strength moves Meta and Google together.' }
        ],
        influences: [
            { symbol: 'AAPL', relation: '$20B Search Payment Partner', why: 'Antitrust remedies affecting Google’s default Safari payment directly impact Apple Services.' },
            { symbol: 'AVGO', relation: 'Custom TPU Chip Partner', why: 'Google’s custom AI TPU buildout drives huge revenue for Broadcom.' },
            { symbol: 'UBER', relation: 'Waymo Robotaxi Shift', why: 'Waymo’s real-world autonomous ride expansion reshapes rideshare economics.' }
        ],
        emergingFields: [
            { field: 'Commercial Autonomous Robotaxis (Waymo)', stage: 'Early Commercial Scale', horizon: '2–6 yrs', tie: 'Already operating hundreds of thousands of paid driverless rides weekly across major U.S. cities.' },
            { field: 'AI Protein Folding & Quantum Computing', stage: 'Lab → Early Industrial', horizon: '5–12 yrs', tie: 'DeepMind AlphaFold and Willow quantum chips create deep scientific optionality.' }
        ],
        causalProxy: {
            signal: 'Global Search Market Share + Waymo Weekly Paid Ride Counts + DOJ Antitrust Remedy Rulings',
            whereToCheck: 'StatCounter search share, Waymo public ride milestones, and federal court antitrust docket',
            causalChain: 'Steady search share + surging Google Cloud margins disprove "AI killed Google" fears, while antitrust rulings set structural limits.'
        },
        sovereignNote: 'Active DOJ antitrust remedies targeting Search and AdTech monopolies alongside EU Digital Markets Act compliance.',
        bullCase: '1) Google Cloud and YouTube scale into twin profit engines; 2) Waymo leads real-world autonomous mobility; 3) Cheapest valuation (~21x forward P/E) among the major AI hyperscalers.',
        bearCase: 'Pre-Mortem: AI answer engines erode high-margin search clicks while DOJ breaks up key distribution agreements. Kill Switch: Core Google Search revenue growth slows under 5% YoY.'
    },
    'NVDA': {
        name: 'NVIDIA Corporation',
        sectorName: 'AI Semiconductors & Compute Infrastructure',
        connectedSectors: ['AI Compute & Data Centers', 'Grid Bottleneck Hardware (Power Pull-Through)', 'Physical AI & Robotics', 'Autonomous Vehicles'],
        plainSummary: 'The undisputed picks-and-shovels king of AI computing, designing the GPU chips and CUDA software platform that virtually every AI lab and cloud giant depends on.',
        snapshot: { price: 148.60, changePct: 1.42, ma50: 141.20, ma200: 126.50, high52w: 164.80, low52w: 98.40, marketCapB: 3640, peTTM: 48.2, forwardPE: 31.5, evEbitda: 38.4, revGrowthPct: 58.0, grossMarginPct: 73.5, opMarginPct: 61.2, roicPct: 74.0, debtToEquity: 0.14, beta: 1.72, shortInterestPct: 1.1 },
        horizonLabel: '1–5 Years (Secular AI Platform, Watch Capex Cycles)',
        influencedBy: [
            { symbol: 'TSM', relation: 'Sole Advanced Foundry', why: 'TSMC physically manufactures Nvidia’s top chips, any Taiwan geopolitics or wafer bottleneck hits NVDA instantly.' },
            { symbol: 'MSFT', relation: 'Top Hyperscaler Buyer', why: 'Microsoft’s quarterly capex guidance tells Wall Street whether AI chip spending is still accelerating.' },
            { symbol: 'META', relation: 'Mega GPU Customer', why: 'Meta’s AI cluster budgets directly confirm hyperscaler demand.' },
            { symbol: 'ASML', relation: 'Lithography Chokepoint', why: 'ASML builds the extreme-ultraviolet machines TSMC needs to print Nvidia chips.' }
        ],
        influences: [
            { symbol: 'GEV', relation: 'Grid & Turbine Demand', why: 'More Nvidia chips shipped = gigawatts more electricity needed for data centers.' },
            { symbol: 'VRT', relation: 'Liquid Cooling Sympathy', why: 'Nvidia’s hottest new server racks directly force liquid-cooling orders at Vertiv.' },
            { symbol: 'AMD', relation: 'Direct GPU Rival', why: 'Nvidia’s margin and demand tone sets expectations for rival AI chipmakers.' },
            { symbol: 'AVGO', relation: 'AI Networking & Custom Chips', why: 'Moves sharply on Nvidia’s AI data-center spending outlook.' }
        ],
        emergingFields: [
            { field: 'Physical AI & Humanoid Robotics (Isaac/Omniverse)', stage: 'Early Industrial', horizon: '3–10 yrs', tie: 'Nvidia’s simulation twins train factory and humanoid robots before they touch the real world.' },
            { field: 'Sovereign National AI Clouds', stage: 'Cost-Curve Crossover', horizon: '2–6 yrs', tie: 'Governments buying domestic AI compute clusters for national security.' },
            { field: 'AI-Accelerated Drug Discovery', stage: 'Early Industrial', horizon: '4–10 yrs', tie: 'Using GPU clusters to simulate protein folding and bio-manufacturing.' }
        ],
        causalProxy: {
            signal: "TSMC Monthly Revenue Releases (10th of Every Month!) + Hyperscaler Quarterly Capex Guidance",
            whereToCheck: "TSMC Investor Relations monthly sales bulletin (free on the 10th of each month) & Taiwan server export data",
            causalChain: "TSMC reports monthly chip sales + Taiwan customs reports monthly AI server exports → Gives a live physical read on Nvidia shipments 4–6 weeks before NVDA earnings!"
        },
        sovereignNote: 'Caught directly in U.S.–China semiconductor export controls (high geopolitical sensitivity), while simultaneously winning sovereign AI cloud orders from allied governments.',
        bullCase: '1) Next-gen architectures keep CUDA software lock-in intact; 2) Sovereign AI and enterprise adoption replace hyperscaler concentration; 3) Physical AI robotics opens a second multi-trillion market.',
        bearCase: 'Pre-Mortem: Hyperscalers cut AI capex by 30% to prove ROI, while custom in-house chips (Google TPUs / Amazon Trainium) nibble at 73% gross margins. Kill Switch: Data-center gross margins drop below 65% alongside slowing cloud capex.'
    },
    'MSFT': {
        name: 'Microsoft Corporation',
        sectorName: 'Cloud Hyperscaler & Enterprise Software',
        connectedSectors: ['Cloud Infrastructure & AI', 'Nuclear Baseload Power (Buyer)', 'Cybersecurity', 'Enterprise Productivity'],
        plainSummary: 'The fortress operating system of global business, combining Azure cloud infrastructure, Office/Copilot enterprise software, and massive AI data-center buildouts.',
        snapshot: { price: 462.30, changePct: 0.55, ma50: 451.00, ma200: 434.20, high52w: 489.50, low52w: 385.10, marketCapB: 3435, peTTM: 33.4, forwardPE: 28.9, evEbitda: 23.1, revGrowthPct: 14.8, grossMarginPct: 69.2, opMarginPct: 44.5, roicPct: 27.8, debtToEquity: 0.24, beta: 0.94, shortInterestPct: 0.7 },
        horizonLabel: '3–7+ Years (Ultra-Durable Fortress Compounder)',
        influencedBy: [
            { symbol: 'NVDA', relation: 'AI Hardware Supply', why: 'GPU availability and pricing directly shape Azure’s AI margins and capital spending.' },
            { symbol: 'CEG', relation: '24/7 Power Availability', why: 'Access to nuclear and grid power determines how fast Microsoft can bring new AI campuses online.' },
            { symbol: 'AMZN', relation: 'AWS Cloud Rival', why: 'AWS growth rates set the benchmark for cloud demand across Wall Street.' }
        ],
        influences: [
            { symbol: 'GEV', relation: 'Power Grid Spend', why: 'Microsoft’s $80B+ capex trajectory directly drives grid transformer and turbine backlogs.' },
            { symbol: 'ETN', relation: 'Data-Center Gear', why: 'Azure construction ramps flow straight into Eaton switchgear and Vertiv cooling.' },
            { symbol: 'PLTR', relation: 'Enterprise AI Appetite', why: 'Azure AI adoption metrics validate whether corporate software buyers are paying up for AI.' }
        ],
        emergingFields: [
            { field: 'Quantum Computing (Topological Qubits)', stage: 'Lab → Prototype', horizon: '8–15 yrs', tie: 'Long-term cloud quantum leadership via Azure Quantum.' },
            { field: 'Dedicated Nuclear-Powered AI Campuses', stage: 'Early Commercial', horizon: '2–6 yrs', tie: 'Pioneering 20-year nuclear power deals (like Three Mile Island) to lock in clean baseload.' }
        ],
        causalProxy: {
            signal: "Enterprise Cloud Job Postings + Data-Center Utility Power Permit Filings",
            whereToCheck: "Regional utility interconnection filings (Virginia/Ohio/Texas) & cloud developer seat growth trackers",
            causalChain: "Accelerating regional power-hookup filings confirm real Azure AI capacity buildouts rather than empty press releases."
        },
        sovereignNote: 'Huge federal cloud and defense cybersecurity contractor (DoD/intelligence), while facing antitrust and electricity-affordability oversight from Congress.',
        bullCase: '1) Azure cloud growth re-accelerates on AI workloads; 2) Enterprise Copilot upgrades lift recurring revenue per worker; 3) AAA-grade balance sheet compounds through any recession.',
        bearCase: 'Pre-Mortem: Heavy $80B+ annual AI capex depresses free cash flow for years before enterprise AI software pays back. Kill Switch: Azure growth slows under 20% while capital spending keeps climbing.'
    },
    'AAPL': {
        name: 'Apple Inc.',
        sectorName: 'Consumer Ecosystem & Edge AI Devices',
        connectedSectors: ['Consumer Hardware & Services', 'Edge AI Semiconductors', 'China/India Supply-Chain Rerouting'],
        plainSummary: 'The world’s stickiest consumer hardware and services ecosystem, over 2.2 billion active devices throwing off high-margin recurring services cash flow.',
        snapshot: { price: 244.80, changePct: 0.38, ma50: 238.90, ma200: 221.40, high52w: 258.40, low52w: 184.20, marketCapB: 3680, peTTM: 33.8, forwardPE: 29.6, evEbitda: 25.4, revGrowthPct: 6.4, grossMarginPct: 46.5, opMarginPct: 31.8, roicPct: 54.0, debtToEquity: 1.45, beta: 1.18, shortInterestPct: 0.8 },
        horizonLabel: '3–7 Years (Ecosystem Cash Compounder)',
        influencedBy: [
            { symbol: 'TSM', relation: 'Silicon Manufacturer', why: 'TSMC makes every Apple M-series and A-series chip.' },
            { symbol: 'GOOGL', relation: 'Search Licensing Partner', why: 'Antitrust rulings on Google’s ~$20B/yr default-search payment directly affect Apple Services profit.' },
            { symbol: 'QCOM', relation: 'Modem Transition', why: 'Cellular chip costs and Apple’s in-house modem shift affect iPhone margins.' }
        ],
        influences: [
            { symbol: 'AVGO', relation: 'RF & Wireless Supplier', why: 'iPhone shipment forecasts move Broadcom and wireless component makers.' },
            { symbol: 'SWKS', relation: 'Component Supplier', why: 'Skyworks relies heavily on Apple hardware cycles.' },
            { symbol: 'SPY', relation: 'Broad Market Weight', why: 'As a top index weight, Apple moves the entire S&P 500.' }
        ],
        emergingFields: [
            { field: 'On-Device Private Edge AI', stage: 'Cost-Curve Crossover', horizon: '1–5 yrs', tie: 'Running personal AI models locally on phones/wearables with zero cloud privacy leaks.' },
            { field: 'Spatial Computing & Wearable Health Sensors', stage: 'Early Niche', horizon: '4–10 yrs', tie: 'Turning glasses, watches, and rings into continuous preventative health monitors.' }
        ],
        causalProxy: {
            signal: "Foxconn (Hon Hai) Monthly Revenue Reports + India/China Smartphone Export Customs Data",
            whereToCheck: "Hon Hai monthly sales releases (5th of each month) & App Store global spending trackers",
            causalChain: "Foxconn builds the vast majority of iPhones, its monthly factory shipment numbers preview Apple’s holiday/quarterly volume weeks early."
        },
        sovereignNote: 'Heavily exposed to U.S.–China tariff crossfire and EU Digital Markets Act rules, pushing rapid assembly diversification into India and Vietnam.',
        bullCase: '1) Services revenue crosses $115B+ at 70%+ gross margins; 2) Edge-AI features trigger a multi-year iPhone/Mac upgrade cycle; 3) Massive share buybacks lift EPS steadily.',
        bearCase: 'Pre-Mortem: U.S. tariffs on China/India squeeze hardware margins while regulators force App Store fee cuts. Kill Switch: Services growth drops under 8% YoY.'
    },
    'TSLA': {
        name: 'Tesla, Inc.',
        sectorName: 'EVs, Grid Battery Storage & Autonomous Physical AI',
        connectedSectors: ['Electric Vehicles', 'Grid-Scale Energy Storage (Megapack)', 'Physical AI & Humanoid Robotics', 'Autonomous Mobility'],
        plainSummary: 'No longer just a carmaker, Tesla is a volatile three-headed bet on electric vehicles, booming Megapack utility grid batteries, and future autonomous robotaxis & Optimus humanoid robots.',
        snapshot: { price: 382.50, changePct: 2.65, ma50: 364.00, ma200: 312.00, high52w: 448.00, low52w: 214.00, marketCapB: 1225, peTTM: 112.0, forwardPE: 88.0, evEbitda: 68.0, revGrowthPct: 11.5, grossMarginPct: 18.4, opMarginPct: 8.6, roicPct: 11.5, debtToEquity: 0.17, beta: 2.28, shortInterestPct: 2.9 },
        horizonLabel: '3–10+ Years (High-Volatility Visionary Option)',
        influencedBy: [
            { symbol: 'NVDA', relation: 'AI Training Compute', why: 'Full Self-Driving and Optimus training clusters consume huge amounts of AI compute.' },
            { symbol: 'ALB', relation: 'Lithium & Battery Inputs', why: 'Lithium carbonate prices swing battery pack economics.' },
            { symbol: 'BYDDY', relation: 'Global EV Competitor', why: 'Chinese EV pricing wars set global car margin pressure.' }
        ],
        influences: [
            { symbol: 'FLNC', relation: 'Grid-Storage Competitor', why: 'Tesla Megapack deployment growth signals utility battery demand, and competitive pressure, for Fluence.' },
            { symbol: 'MP', relation: 'Rare-Earth Magnet Debate', why: 'Tesla’s commentary on rare-earth-free motors swings magnet-maker stocks.' },
            { symbol: 'UBER', relation: 'Robotaxi Threat', why: 'Tesla autonomous ride-hail milestones immediately move rideshare stocks.' }
        ],
        emergingFields: [
            { field: 'Autonomous Robotaxi Fleets', stage: 'Niche Pilot → Regulatory Test', horizon: '2–6 yrs', tie: 'Turning personal cars into high-margin autonomous software fleets.' },
            { field: 'General-Purpose Humanoid Robots (Optimus)', stage: 'Prototype', horizon: '5–12 yrs', tie: 'Solving global factory and service labor shortages.' },
            { field: 'Grid-Scale Battery Storage (Megapack)', stage: 'Cost-Curve Crossover', horizon: '1–5 yrs', tie: 'Tesla’s fastest-growing high-margin business right now.' }
        ],
        causalProxy: {
            signal: "Weekly China EV Insurance Registrations + Lithium Carbonate Spot Prices + California/Texas Robotaxi Permit Logs",
            whereToCheck: "Weekly China EV registration trackers, CME Lithium futures, and California DMV autonomous mileage reports",
            causalChain: "Weekly vehicle registrations and Megapack utility announcements act as live physical scoreboards ahead of quarterly delivery reports."
        },
        sovereignNote: 'Highly sensitive to federal EV tax-credit policy, autonomous-driving safety rules (NHTSA), and U.S.–China trade dynamics.',
        bullCase: '1) Megapack energy storage grows 50%+ YoY into a massive profit engine; 2) Unsupervised robotaxi rollout unlocks software-like margins; 3) Optimus scales inside factories.',
        bearCase: 'Pre-Mortem: Unsupervised autonomy takes 5 years longer than promised while core car margins shrink, causing a steep valuation reset from ~88x forward earnings. Kill Switch: Energy storage growth stalls AND autonomy timelines slip repeatedly.'
    },
    'AMZN': {
        name: 'Amazon.com, Inc.',
        sectorName: 'Cloud Hyperscaler, Logistics & Warehouse Robotics',
        connectedSectors: ['Cloud Computing (AWS)', 'Physical AI & Warehouse Robotics', 'Digital Advertising', 'Global E-Commerce'],
        plainSummary: 'The world’s biggest cloud landlord (AWS), a high-margin digital ad giant, and an increasingly robot-run retail delivery machine.',
        snapshot: { price: 224.40, changePct: 0.72, ma50: 218.60, ma200: 199.50, high52w: 242.10, low52w: 166.30, marketCapB: 2360, peTTM: 41.2, forwardPE: 32.4, evEbitda: 19.8, revGrowthPct: 11.8, grossMarginPct: 48.6, opMarginPct: 11.2, roicPct: 18.4, debtToEquity: 0.48, beta: 1.19, shortInterestPct: 0.8 },
        horizonLabel: '2–5+ Years (Multi-Engine Compounder)',
        influencedBy: [
            { symbol: 'NVDA', relation: 'Cloud Chip Supplier', why: 'Balances Nvidia GPUs with its own custom Trainium AI chips.' },
            { symbol: 'MSFT', relation: 'Cloud Rival', why: 'Azure vs. AWS market-share shifts drive Amazon’s valuation.' },
            { symbol: 'CEG', relation: 'Nuclear Power Supply', why: 'AWS is signing direct nuclear and grid power deals to feed AI clusters.' }
        ],
        influences: [
            { symbol: 'ETN', relation: 'Data-Center Gear', why: 'AWS capex budgets pull through Eaton switchgear and Vertiv cooling.' },
            { symbol: 'SYM', relation: 'Warehouse Automation Race', why: 'Amazon’s internal robotics speed forces Walmart and rivals to buy Symbotic.' },
            { symbol: 'UPS', relation: 'Parcel Delivery Volume', why: 'Amazon’s in-house delivery fleet directly impacts legacy carriers.' }
        ],
        emergingFields: [
            { field: 'Low-Earth-Orbit Satellite Broadband (Project Kuiper)', stage: 'Early Deployment', horizon: '3–7 yrs', tie: 'Competing with Starlink for global rural and enterprise connectivity.' },
            { field: 'Autonomous Warehouse & Drone Fulfillment', stage: 'Early Industrial', horizon: '2–6 yrs', tie: 'Cutting cost-to-serve per package every year via physical robotics.' }
        ],
        causalProxy: {
            signal: "U.S. Freight / Parcel Shipping Volumes + Monthly Retail E-Commerce Sales + Cloud Capex Filings",
            whereToCheck: "U.S. Census Monthly Retail Trade Report & Cass Freight Index",
            causalChain: "Real-time retail parcel volume and AWS data-center power leases signal revenue velocity before quarterly earnings."
        },
        sovereignNote: 'Major U.S. intelligence/defense cloud provider (AWS GovCloud) while facing FTC scrutiny and tariff impacts on third-party imported retail goods.',
        bullCase: '1) AWS + Advertising expand operating margins toward 14%+; 2) Custom Trainium chips lower AI compute costs; 3) Warehouse robotics steadily boost retail profit.',
        bearCase: 'Pre-Mortem: Tariffs on imported consumer goods crimp retail volumes while massive capex holds down free cash flow. Kill Switch: AWS growth decelerates meaningfully behind Azure/GCP.'
    },
    'LMT': {
        name: 'Lockheed Martin',
        sectorId: 'allied-maritime',
        sectorName: 'Prime Aerospace, Missile Defense & Space Systems',
        connectedSectors: ['Defense & Deterrence', 'Hypersonics & Missile Defense', 'Space Logistics', 'Allied Maritime Systems'],
        plainSummary: 'The world’s largest defense contractor, maker of the F-35 jet, Aegis naval combat systems, and Patriot/PAC-3 interceptor missiles backed by a ~$165B+ backlog.',
        snapshot: { price: 486.20, changePct: 0.35, ma50: 498.40, ma200: 512.00, high52w: 618.95, low52w: 448.10, marketCapB: 114.8, peTTM: 17.6, forwardPE: 16.4, evEbitda: 13.8, revGrowthPct: 5.2, grossMarginPct: 12.6, opMarginPct: 11.4, roicPct: 19.2, debtToEquity: 2.85, beta: 0.52, shortInterestPct: 1.2 },
        horizonLabel: '1–5 Years (Defensive Income & Backlog Compounder)',
        influencedBy: [
            { symbol: 'RTX', relation: 'Defense Prime Peer', why: 'Pentagon budget and missile-restocking trends move defense primes together.' },
            { symbol: 'MP', relation: 'Rare-Earth Magnet Supply', why: 'Every F-35 uses ~900 lbs of rare-earth materials, making ex-China mineral supply vital.' }
        ],
        influences: [
            { symbol: 'HII', relation: 'Naval Combat Integration', why: 'Lockheed’s Aegis combat systems go directly onto HII and GD destroyers.' },
            { symbol: 'LHX', relation: 'Defense Sub-Tier Supplier', why: 'Missile and jet build rates pull through L3Harris propulsion and sensors.' }
        ],
        emergingFields: [
            { field: 'Hypersonic Defense & Cislunar Space Systems', stage: 'Grant-Funded Prototype', horizon: '4–10 yrs', tie: 'Counter-hypersonic interceptors and space-based missile tracking.' }
        ],
        causalProxy: {
            signal: "Daily 5:00 PM ET Pentagon Contract Awards + Allied Missile Restocking Appropriations",
            whereToCheck: "Defense.gov Daily Contracts feed & DSCA Foreign Military Sales announcements",
            causalChain: "Foreign military sales notices publish publicly months before revenue hits Lockheed’s income statement."
        },
        sovereignNote: 'Literally tied to U.S. and NATO defense budgets, strong bipartisan missile-restocking tailwind, offset by Pentagon scrutiny on legacy fighter cost overruns.',
        bullCase: '1) Allied missile restocking fills multi-year factory lines; 2) Cheap ~16.4x forward P/E + ~2.7% dividend offer defensive shelter; 3) Low 0.52 beta cushions market drops.',
        bearCase: 'Pre-Mortem: Shift toward cheap autonomous drones eats into legacy manned-aircraft budgets over the next decade. Kill Switch: F-35 production rates get permanently slashed in appropriations.'
    },
    'TSM': {
        name: 'Taiwan Semiconductor (TSMC)',
        sectorName: 'Global Leading-Edge Semiconductor Foundry',
        connectedSectors: ['AI Semiconductors', 'Geopolitical Supply-Chain Chokepoint', 'U.S. CHIPS Reshoring'],
        plainSummary: 'The single most important factory company on Earth, manufacturing roughly 90% of the world’s most advanced AI and smartphone chips for Nvidia, Apple, and AMD.',
        snapshot: { price: 204.50, changePct: 1.15, ma50: 196.40, ma200: 178.20, high52w: 224.80, low52w: 138.60, marketCapB: 1060, peTTM: 28.4, forwardPE: 21.8, evEbitda: 14.9, revGrowthPct: 31.0, grossMarginPct: 57.2, opMarginPct: 45.8, roicPct: 26.4, debtToEquity: 0.25, beta: 1.38, shortInterestPct: 0.6 },
        horizonLabel: '2–5 Years (Ultimate Pick-and-Shovel, With Taiwan Geopolitical Risk)',
        influencedBy: [
            { symbol: 'ASML', relation: 'Lithography Machine Supplier', why: 'TSMC depends on ASML’s EUV machines to shrink next-generation transistors.' },
            { symbol: 'NVDA', relation: 'Fastest-Growing Customer', why: 'AI GPU wafer demand drives TSMC’s highest-margin nodes.' },
            { symbol: 'AAPL', relation: 'Largest Customer', why: 'Apple anchors TSMC’s leading-edge factory utilization.' }
        ],
        influences: [
            { symbol: 'NVDA', relation: 'Chip Output Bottleneck', why: 'TSMC’s CoWoS packaging capacity sets the ceiling on how many AI GPUs Nvidia can ship.' },
            { symbol: 'AMD', relation: 'Foundry Capacity', why: 'AMD relies on TSMC for its competing data-center CPUs and GPUs.' },
            { symbol: 'INTC', relation: 'Foundry Rival', why: 'TSMC’s Arizona plant execution determines whether Intel can win foundry share.' }
        ],
        emergingFields: [
            { field: '3D Chiplets & Silicon Photonics', stage: 'Early Industrial', horizon: '3–7 yrs', tie: 'Using light instead of copper wires between chips to slash AI energy consumption.' }
        ],
        causalProxy: {
            signal: "TSMC’s Own Official Monthly Revenue Report + ASML Lithography Tool Bookings",
            whereToCheck: "TSMC.com monthly revenue page (published ~10th of every month) & Taiwan semiconductor export figures",
            causalChain: "Unlike U.S. firms that report every 90 days, Taiwanese law requires TSMC to publish actual monthly revenue, a built-in real-time causal proxy!"
        },
        sovereignNote: 'Received $6.6B+ in U.S. CHIPS Act grants to build Arizona fabs, yet Taiwan Strait geopolitical risk remains the single biggest wildcard in global markets.',
        bullCase: '1) Agnostic winner of the entire AI chip war at ~22x forward P/E; 2) Arizona and Japan fabs reduce single-island risk; 3) 57%+ gross margins reflect total monopoly pricing power.',
        bearCase: 'Pre-Mortem: A Taiwan Strait crisis or blockade disrupts global chip shipments overnight, classic low-probability, catastrophic tail risk. Kill Switch: Sharp escalation in cross-strait military blockades.'
    },
    'AMD': {
        name: 'Advanced Micro Devices',
        sectorName: 'AI & Data-Center Semiconductors',
        connectedSectors: ['AI Compute Challengers', 'Enterprise Servers', 'Edge Computing'],
        plainSummary: 'The #2 challenger to Nvidia in AI data-center chips and the dominant share-gainer against Intel in cloud server processors.',
        snapshot: { price: 142.80, changePct: 1.65, ma50: 148.20, ma200: 151.40, high52w: 212.00, low52w: 118.40, marketCapB: 231.5, peTTM: 56.0, forwardPE: 27.4, evEbitda: 29.2, revGrowthPct: 18.5, grossMarginPct: 52.8, opMarginPct: 21.4, roicPct: 11.2, debtToEquity: 0.04, beta: 1.84, shortInterestPct: 2.7 },
        horizonLabel: '1–3 Years (Challenger Catch-Up & Multiple Reset)',
        influencedBy: [
            { symbol: 'NVDA', relation: 'Dominant AI Rival', why: 'Nvidia’s product cadence sets the bar AMD must beat to win cloud budgets.' },
            { symbol: 'TSM', relation: 'Chip Foundry', why: 'Relies on TSMC for wafer and advanced packaging supply.' },
            { symbol: 'MSFT', relation: 'Key Cloud Buyer', why: 'Hyperscalers want a credible #2 supplier to keep Nvidia’s prices in check.' }
        ],
        influences: [
            { symbol: 'INTC', relation: 'Server CPU Rival', why: 'AMD’s EPYC server share gains directly pressure Intel’s core business.' },
            { symbol: 'MU', relation: 'HBM Memory Supplier', why: 'AMD’s MI-series AI accelerators pull through high-bandwidth memory demand.' }
        ],
        emergingFields: [
            { field: 'Open-Source AI Software Ecosystems (ROCm)', stage: 'Niche Industrial', horizon: '2–5 yrs', tie: 'Breaking single-vendor software lock-in across enterprise AI clusters.' }
        ],
        causalProxy: {
            signal: "Taiwan Server Motherboard Shipments + Hyperscaler Custom-Chip vs. GPU Mix Disclosures",
            whereToCheck: "Taiwan monthly tech export statistics & TSMC 3nm/4nm wafer allocation reports",
            causalChain: "Upstream wafer allocation and server-chassis shipment surges confirm whether AMD’s MI-series AI chips are gaining real cloud traction."
        },
        sovereignNote: 'Subject to U.S. AI chip export controls to China; zero-debt balance sheet offers resilience.',
        bullCase: '1) Hyperscalers shift 15%–20% of AI inference to AMD to cut costs; 2) Server CPU dominance continues; 3) Trading at ~27x forward P/E after a 33% pullback off highs.',
        bearCase: 'Pre-Mortem: Custom cloud chips (Broadcom/Marvell) squeeze out the #2 merchant GPU slot while Nvidia holds the #1 spot. Kill Switch: Data-center AI GPU revenue guidance misses expectations two quarters straight.'
    }
};

/**
 * Industry fallback maps so ANY arbitrary US ticker returned by Finnhub
 * automatically gets smart connected sectors, upstream/downstream tickers,
 * and related 2046 emerging fields with zero blank sections!
 */
export const INDUSTRY_FALLBACK_MAP = [
    {
        match: /semiconductor|chip|tech|software|internet|cloud/i,
        causalProxy: {
            signal: "TSMC Monthly Sales + Taiwan Server Exports + 10-Year Treasury Yield",
            whereToCheck: "TSMC monthly revenue bulletin (10th of month) & FRED 10-Year Treasury rate",
            causalChain: "Physical silicon shipments confirm real hardware demand while interest-rate shifts move tech valuation multiples immediately."
        },
        connectedSectors: ['AI Compute & Cloud Infrastructure', 'Grid Power Bottlenecks (Downstream Pull)', 'Cybersecurity & Enterprise Automation'],
        influencedBy: [
            { symbol: 'NVDA', relation: 'Tech/AI Risk Bellwether', why: 'Sets broad institutional appetite and capital-spending expectations across tech.' },
            { symbol: 'TSM', relation: 'Global Chip Supply', why: 'Advanced silicon availability underpins hardware and cloud capacity.' },
            { symbol: 'QQQ', relation: 'Rate & Growth Multiple Proxy', why: '10-year Treasury yields and Nasdaq flows directly move tech valuation multiples.' }
        ],
        influences: [
            { symbol: 'GEV', relation: 'Data-Center Power Demand', why: 'Digital compute growth steadily pulls through grid and electricity demand.' },
            { symbol: 'VRT', relation: 'Server Thermal & Power', why: 'Higher compute density increases infrastructure cooling needs.' }
        ],
        emergingFields: [
            { field: 'Agentic AI & Autonomous Workflows', stage: 'Cost-Curve Crossover', horizon: '1–5 yrs', tie: 'Software moving from passive dashboards to autonomous task execution.' },
            { field: 'Edge AI & Sovereign Cloud Infrastructure', stage: 'Early Industrial', horizon: '3–8 yrs', tie: 'Localized, privacy-first computing embedded directly into devices and national grids.' }
        ]
    },
    {
        match: /energy|oil|gas|utilit|power|electric|solar|nuclear/i,
        causalProxy: {
            signal: "NOAA 14-Day Weather Anomalies (HDD/CDD) + Weekly EIA Energy Inventories + Regional Grid Load",
            whereToCheck: "EIA Wednesday 10:30 AM ET inventory report, NOAA temperature maps, and Henry Hub/WTI futures",
            causalChain: "Weather extremes and physical inventory draws move oil, gas, and electricity futures weeks before earnings reports confirm the windfall."
        },
        connectedSectors: ['Grid Bottleneck Hardware', 'Nuclear Baseload & Enrichment', 'Grid-Scale Energy Storage'],
        influencedBy: [
            { symbol: 'GEV', relation: 'Power Equipment Supply', why: 'Turbine and transformer waitlists affect how fast new generation comes online.' },
            { symbol: 'XLE', relation: 'Energy Commodity Backdrop', why: 'Natural gas and crude prices anchor wholesale electricity margins.' },
            { symbol: 'CEG', relation: 'Clean Baseload Pricing', why: 'Hyperscaler 24/7 power deals set the new benchmark for energy assets.' }
        ],
        influences: [
            { symbol: 'PWR', relation: 'Grid Construction Demand', why: 'Utility capital spending flows straight to high-voltage line builders.' },
            { symbol: 'FLNC', relation: 'Storage Attachment', why: 'Grid congestion pulls through utility-scale battery deployments.' }
        ],
        emergingFields: [
            { field: 'Long-Duration Energy Storage (LDES)', stage: 'Early Industrial', horizon: '2–6 yrs', tie: 'Multi-day batteries smoothing out renewable and data-center demand swings.' },
            { field: 'Solid-State Power Conversion', stage: 'Prototype → Niche', horizon: '3–7 yrs', tie: 'Next-gen smart transformers unlocking faster grid interconnections.' }
        ]
    },
    {
        match: /defense|aerospace|industrial|machinery|ship|manufactur|steel|metal|mining|material/i,
        causalProxy: {
            signal: "ISM Manufacturing New Orders + Daily Pentagon Contract Awards + Commodity Spot Futures",
            whereToCheck: "ISM Report (1st business day monthly), Defense.gov 5 PM contracts, and CME metal futures",
            causalChain: "Factory order surveys, raw-metal futures, and federal contract awards predict industrial revenue 1–3 quarters ahead."
        },
        connectedSectors: ['Allied Defense & Autonomous Systems', 'Ex-China Critical Minerals', 'Physical AI & Factory Reshoring'],
        influencedBy: [
            { symbol: 'CAT', relation: 'Global Industrial Cycle', why: 'Tracks global construction, mining, and factory capital spending.' },
            { symbol: 'CLF', relation: 'Domestic Steel & Tariff Proxy', why: 'U.S. tariff rulings and industrial metal costs ripple across manufacturers.' },
            { symbol: 'MP', relation: 'Critical Mineral Inputs', why: 'Rare-earth magnet and specialty metal availability affects defense and motor production.' }
        ],
        influences: [
            { symbol: 'ROK', relation: 'Factory Automation Demand', why: 'Industrial expansion drives spending on robotics and factory control software.' },
            { symbol: 'HII', relation: 'Defense Industrial Base', why: 'Shared skilled-labor and sub-tier supplier constraints across heavy manufacturing.' }
        ],
        emergingFields: [
            { field: 'Physical AI & Robotic Fabrication', stage: 'Early Industrial', horizon: '2–6 yrs', tie: 'Automated welding, assembly, and logistics bridging the skilled-labor shortage.' },
            { field: 'Closed-Loop Urban & Industrial Refining', stage: 'Grant-Funded Prototype', horizon: '3–8 yrs', tie: 'Recovering scarce metals domestically from industrial waste streams.' }
        ]
    },
    {
        match: /health|bio|pharma|med/i,
        causalProxy: {
            signal: "FDA PDUFA Approval Calendar + Weekly Prescription Volume Trackers + NIH/DARPA Grant Flows",
            whereToCheck: "FDA.gov calendar & ClinicalTrials.gov readout dates",
            causalChain: "Binary clinical-trial dates and real-world prescription counts drive healthcare stocks far more than macro weather."
        },
        connectedSectors: ['Healthcare & Biotech', 'Bio-Manufacturing (2040+)', 'AI-Accelerated Drug Discovery'],
        influencedBy: [
            { symbol: 'LLY', relation: 'Pharma Innovation Leader', why: 'Sets commercial pricing and R&D expectations across big pharma and biotech.' },
            { symbol: 'XBI', relation: 'Biotech Funding Window', why: 'Interest rates and biotech ETF appetite dictate capital costs for R&D pipelines.' }
        ],
        influences: [
            { symbol: 'NVDA', relation: 'Bio-Compute Demand', why: 'Computational biology workloads expand AI data-center demand.' },
            { symbol: 'TMO', relation: 'Lab Pick-and-Shovel', why: 'Biotech R&D budgets flow directly to lab-instrument suppliers.' }
        ],
        emergingFields: [
            { field: 'Precision Bio-Manufacturing & AI Protein Design', stage: 'Grant-Funded Prototype', horizon: '5–15 yrs', tie: 'Using AI to design custom enzymes, targeted therapies, and domestic bio-materials.' },
            { field: 'Preventative Longevity & Continuous Diagnostics', stage: 'Niche Commercial', horizon: '4–10 yrs', tie: 'Shifting healthcare from late-stage treatment to early molecular detection.' }
        ]
    },
    {
        match: /bank|financ|insur|reit|real estate|credit/i,
        causalProxy: {
            signal: "2-Year vs. 10-Year Yield Curve Spread + Weekly Fed Bank Lending & Credit-Card Delinquency Data",
            whereToCheck: "FRED Yield Curve (T10Y2Y) & High-Yield Credit Spreads (BAMLH0A0HYM2)",
            causalChain: "Steepening yield curves and calm credit spreads directly expand bank lending profits before quarterly calls."
        },
        connectedSectors: ['Financials & Capital Flows', 'Private Credit & Infrastructure Financing', 'Tokenized / On-Chain Settlement'],
        influencedBy: [
            { symbol: 'JPM', relation: 'Banking Sector Bellwether', why: 'Sets credit-quality, net-interest-margin, and M&A deal-flow tone.' },
            { symbol: 'TLT', relation: 'Long-Term Interest Rates', why: 'Bond yields directly reshape bank lending margins and real-estate valuations.' }
        ],
        influences: [
            { symbol: 'XLI', relation: 'Industrial Credit Availability', why: 'Tighter or looser bank lending controls how fast factories and grid projects get financed.' },
            { symbol: 'PWR', relation: 'Infrastructure Project Finance', why: 'Capital costs determine utility and energy buildout velocity.' }
        ],
        emergingFields: [
            { field: 'Tokenized Real-World Assets & 24/7 Settlement', stage: 'Niche Industrial', horizon: '3–8 yrs', tie: 'Instant programmable settlement for bonds, private credit, and infrastructure debt.' }
        ]
    }
];

export const DEFAULT_INDUSTRY_FALLBACK = {
    causalProxy: {
        signal: "U.S. Consumer Spending, Freight Rates, Interest Rates & Industry Input Costs",
        whereToCheck: "FRED economic releases, Cass Freight Index, and sector commodity spot curves",
        causalChain: "Tracking real-world customer traffic, freight costs, and input prices previews margin squeezes or surges ahead of quarterly earnings."
    },
    connectedSectors: ['Broad U.S. Equities', 'Macro Interest-Rate & Consumer Cycle', 'Supply-Chain & Tariff Sensitivity'],
    influencedBy: [
        { symbol: 'SPY', relation: 'Broad Market Liquidity', why: 'Overall market risk appetite and Federal Reserve liquidity drive daily beta swings.' },
        { symbol: 'AMZN', relation: 'Consumer & Logistics Pulse', why: 'Tracks U.S. consumer demand, freight costs, and digital spend.' },
        { symbol: 'JPM', relation: 'Credit & Macro Health', why: 'Signals whether consumers and businesses are borrowing and spending confidently.' }
    ],
    influences: [
        { symbol: 'XLY', relation: 'Consumer Sector Read-Through', why: 'Earnings commentary on pricing power and inflation ripples across peer groups.' },
        { symbol: 'SYM', relation: 'Automation Investment', why: 'Wage and margin pressure pushes large operators toward warehouse and AI automation.' }
    ],
    emergingFields: [
        { field: 'Enterprise AI Productivity & Supply-Chain Twins', stage: 'Cost-Curve Crossover', horizon: '2–6 yrs', tie: 'Using real-time AI forecasting to cut inventory waste and widen operating margins.' }
    ]
};
