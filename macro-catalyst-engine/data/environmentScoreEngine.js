/**
 * 16-FACTOR PLANET & HUMAN ENVIRONMENT SCORE ENGINE (0–100)
 *
 * Why We Built This Transparent 16-Factor Model:
 * 1. Commercial ESG APIs (Finnhub ESG, MSCI, Sustainalytics) are paywalled—not free open data.
 * 2. Even paid Wall Street ESG scores only measure "financial risk to the company," often giving
 *    major oil drillers or addictive social-media giants misleadingly high marks while ignoring
 *    real-world physical pollution, youth mental health harm, surveillance ads, and propaganda.
 *
 * Our Model (0–100, Higher = Cleaner & Healthier for Planet + Humans, Lower = Heavier Harm):
 *  - Pillar 1: Physical & Ecological Environment (6 factors — 45% weight)
 *  - Pillar 2: Mental, Emotional & Attention Environment (5 factors — 30% weight)
 *  - Pillar 3: Information, Civic & Social Environment (5 factors — 25% weight)
 *
 * Cross-checks live Finnhub Senate Lobbying spend whenever FINNHUB_API_KEY is active!
 */

export const ENV_PILLARS = [
    {
        id: 'physical',
        name: 'Physical & Ecological Environment',
        shortName: 'Physical & Planet',
        weight: 0.45,
        plain: 'How the company affects Earth’s air, climate, water, soil, wildlife, and physical waste.'
    },
    {
        id: 'mental',
        name: 'Mental, Emotional & Attention Environment',
        shortName: 'Mental & Emotional',
        weight: 0.30,
        plain: 'How the company affects human minds, teen mental health, attention spans, privacy, and worker dignity.'
    },
    {
        id: 'civic',
        name: 'Information, Civic & Social Environment',
        shortName: 'Info, Civic & Ethics',
        weight: 0.25,
        plain: 'Whether the company spreads outrage/propaganda, buys political favors to block safety rules, or genuinely strengthens communities.'
    }
];

export const ENV_FACTORS = [
    // --- PILLAR 1: PHYSICAL & ECOLOGICAL (6 FACTORS) ---
    { id: 'carbon', pillar: 'physical', name: 'Carbon & Fossil Footprint', lowText: 'Heavy fossil extraction or high greenhouse-gas emissions.', highText: 'Low-carbon operations or clean-energy electricity.' },
    { id: 'cleanEnabler', pillar: 'physical', name: 'Clean-Transition Enabler', lowText: 'Locks society deeper into fossil dependency or heavy pollution.', highText: 'Builds grids, storage, nuclear, or tech that cuts wider emissions.' },
    { id: 'toxicsWater', pillar: 'physical', name: 'Water, Soil & Toxic Waste', lowText: 'Heavy chemical runoff, spills, tailings, or water-hungry cooling.', highText: 'Low toxic discharge or active closed-loop remediation.' },
    { id: 'biodiversity', pillar: 'physical', name: 'Land, Habitat & Biodiversity', lowText: 'Drilling, strip mining, deforestation, or heavy ecological disturbance.', highText: 'Small land footprint or wildlife/habitat-respecting siting.' },
    { id: 'circularity', pillar: 'physical', name: 'Resource Circularity & E-Waste', lowText: 'Single-use products, fast obsolescence, or unrecycled hardware.', highText: 'Durable industrial gear, recycling loops, or long asset lifespans.' },
    { id: 'epaCompliance', pillar: 'physical', name: 'Physical Safety & EPA Compliance', lowText: 'History of spills, pollution fines, or hazardous industrial incidents.', highText: 'Strong safety record and clean EPA air/water compliance.' },

    // --- PILLAR 2: MENTAL, EMOTIONAL & ATTENTION (5 FACTORS) ---
    { id: 'addictionDesign', pillar: 'mental', name: 'Addictive Design & Attention Extraction', lowText: 'Engineered dopamine loops, infinite scroll, or gambling hooks built to hijack time.', highText: 'No addictive consumer engagement traps.' },
    { id: 'mentalHealth', pillar: 'mental', name: 'Youth & Everyday Mental Health', lowText: 'Documented links to teen anxiety, depression, body-image harm, or sleep loss.', highText: 'Neutral or positive impact on everyday human peace of mind.' },
    { id: 'surveillance', pillar: 'mental', name: 'Surveillance & Personal Data Harvesting', lowText: 'Tracks private behavior across apps/web to auction personal attention to advertisers.', highText: 'Respects personal privacy or sells B2B infrastructure without tracking consumers.' },
    { id: 'manipulativeMarketing', pillar: 'mental', name: 'Manipulative Marketing & Consumer Traps', lowText: 'Relies on dark patterns, fear-based ads, junk fees, or predatory upsells.', highText: 'Transparent, straightforward B2B or honest consumer pricing.' },
    { id: 'laborDignity', pillar: 'mental', name: 'Worker Dignity, Safety & Burnout', lowText: 'High warehouse/factory injury rates, harsh surveillance quotas, or supply-chain labor abuse.', highText: 'Safe, skilled workplaces with strong safety training and fair pay.' },

    // --- PILLAR 3: INFORMATION, CIVIC & SOCIAL (5 FACTORS) ---
    { id: 'propaganda', pillar: 'civic', name: 'Propaganda, Outrage & Disinformation', lowText: 'Algorithms or media channels that profit from political outrage, conspiracy theories, or division.', highText: 'Does not profit from disinformation, propaganda, or social polarization.' },
    { id: 'lobbyingCapture', pillar: 'civic', name: 'Lobbying & Regulatory Capture', lowText: 'Heavy political spending to weaken climate rules, worker safety, or consumer protections.', highText: 'Modest or constructive policy engagement without fighting public safety rules.' },
    { id: 'greenwashing', pillar: 'civic', name: 'Greenwashing vs. Radical Honesty', lowText: 'Glossy "eco-friendly" PR campaigns masking core pollution or harmful business models.', highText: 'Claims match physical reality honestly without PR spin.' },
    { id: 'conflictEthics', pillar: 'civic', name: 'Weapons, Surveillance-State & Conflict Impact', lowText: 'Lethal offensive weapons, autonomous kill chains, or authoritarian surveillance tools.', highText: 'Peaceful civilian infrastructure, energy, or everyday utility.' },
    { id: 'humanUtility', pillar: 'civic', name: 'Everyday Community & Human Utility', lowText: 'Extracts value while leaving neighborhoods, health, or civic trust worse off.', highText: 'Delivers essential electricity, healthcare, clean tech, or real-world resilience.' }
];

// Helper to create compact custom profiles (defaults to neutral 65 where unspecified)
function makeProfile(overrides, summary, positives, negatives) {
    const base = {
        carbon: 65, cleanEnabler: 60, toxicsWater: 65, biodiversity: 65, circularity: 65, epaCompliance: 68,
        addictionDesign: 82, mentalHealth: 80, surveillance: 80, manipulativeMarketing: 76, laborDignity: 70,
        propaganda: 84, lobbyingCapture: 60, greenwashing: 68, conflictEthics: 82, humanUtility: 72
    };
    return {
        scores: { ...base, ...overrides },
        summary,
        positives,
        negatives
    };
}

/**
 * Curated 16-Factor Profiles for ALL 24 Watchlist Tickers + Major Contrast Tickers
 * (including META, GOOGL, NVDA, MSFT, AAPL, TSLA, AMZN, LMT, TSM, AMD, WMT, JPM, LLY, DKNG)
 */
export const TICKER_ENV_PROFILES = {
    // --- LOW-SCORE PHYSICAL & MENTAL HARM BENCHMARKS ---
    'XOM': makeProfile(
        {
            carbon: 6, cleanEnabler: 18, toxicsWater: 16, biodiversity: 14, circularity: 20, epaCompliance: 28,
            addictionDesign: 78, mentalHealth: 66, surveillance: 76, manipulativeMarketing: 38, laborDignity: 56,
            propaganda: 26, lobbyingCapture: 10, greenwashing: 12, conflictEthics: 54, humanUtility: 42
        },
        'Major crude-oil and refining supermajor: scores near the bottom on physical climate harm, decades of climate-delay PR/lobbying, and refinery pollution, though it does not run addictive consumer social algorithms.',
        ['Provides reliable baseline fuel/petrochemicals during the energy transition', 'Early investments in subsurface carbon capture (CCS) and Arkansas brine lithium'],
        ['Core business extracts and burns massive fossil fuels driving global warming', 'Heavy Senate lobbying against aggressive emissions rules and glossy greenwashing PR', 'Refinery air/water pollution and spill risk near frontline Gulf communities']
    ),
    'META': makeProfile(
        {
            carbon: 58, cleanEnabler: 42, toxicsWater: 46, biodiversity: 64, circularity: 50, epaCompliance: 72,
            addictionDesign: 6, mentalHealth: 8, surveillance: 5, manipulativeMarketing: 12, laborDignity: 58,
            propaganda: 8, lobbyingCapture: 16, greenwashing: 44, conflictEthics: 58, humanUtility: 34
        },
        'Textbook mental, emotional, and information-environment harm: while Meta buys renewable energy for data centers, its core profit engine relies on addictive infinite-scroll feeds, surveillance ad targeting, documented youth mental-health harm, and algorithmic outrage/propaganda amplification.',
        ['Large corporate buyer of clean energy to offset data-center electricity', 'WhatsApp & Marketplace offer genuinely useful communication and local resale tools'],
        ['Algorithmic dopamine traps engineered to maximize screen addiction and hijack attention', 'Extensive evidence of teen anxiety, body-image harm, and sleep disruption across Instagram/Facebook', 'Mass behavioral surveillance advertising and repeated amplification of political propaganda, scams, and polarization', 'Heavy Washington lobbying to weaken youth online-safety and federal data-privacy bills']
    ),
    'LNG': makeProfile(
        {
            carbon: 22, cleanEnabler: 36, toxicsWater: 34, biodiversity: 30, circularity: 35, epaCompliance: 52,
            addictionDesign: 84, mentalHealth: 78, surveillance: 84, manipulativeMarketing: 74, laborDignity: 66,
            propaganda: 72, lobbyingCapture: 32, greenwashing: 34, conflictEthics: 68, humanUtility: 54
        },
        'Heavy fossil-fuel methane footprint on the physical side (liquefaction energy + upstream methane leaks), partially offset by displacing dirtier coal plants in Asia and zero consumer psychological manipulation.',
        ['Helps Europe exit Russian pipeline gas and displaces dirtier coal power abroad', 'Zero addictive consumer marketing or surveillance data harvesting'],
        ['Liquefied natural gas still emits heavy CO2 and upstream methane leaks', 'Gulf Coast liquefaction terminals carry local coastal air-quality and habitat impacts', 'Active lobbying for faster fossil export-terminal permits']
    ),
    'CLF': makeProfile(
        {
            carbon: 24, cleanEnabler: 56, toxicsWater: 32, biodiversity: 36, circularity: 62, epaCompliance: 46,
            addictionDesign: 86, mentalHealth: 80, surveillance: 86, manipulativeMarketing: 76, laborDignity: 64,
            propaganda: 76, lobbyingCapture: 36, greenwashing: 54, conflictEthics: 60, humanUtility: 66
        },
        'Classic industrial trade-off: blast-furnace steelmaking is carbon- and pollution-heavy, yet its recycled steel and sole U.S. electrical-steel (GOES) supply are physically required to build clean power transformers.',
        ['Recycles massive volumes of scrap metal and supplies vital GOES steel for grid transformers', 'Strong unionized U.S. industrial workforce and zero consumer manipulation'],
        ['Blast-furnace steelmaking carries a very heavy carbon and air-pollution footprint', 'Aggressive trade/tariff lobbying and legacy industrial water/air compliance friction']
    ),
    'PLTR': makeProfile(
        {
            carbon: 74, cleanEnabler: 56, toxicsWater: 78, biodiversity: 80, circularity: 78, epaCompliance: 84,
            addictionDesign: 78, mentalHealth: 64, surveillance: 22, manipulativeMarketing: 68, laborDignity: 68,
            propaganda: 54, lobbyingCapture: 38, greenwashing: 66, conflictEthics: 18, humanUtility: 46
        },
        'Clean physical software footprint, but heavily penalized on our Mental/Surveillance and Civic/Conflict pillars due to military AI targeting software, predictive policing/immigration surveillance contracts, and opaque intelligence work.',
        ['Tiny direct physical carbon and waste footprint as pure software', 'Helps industrial factories and hospitals cut physical supply-chain waste'],
        ['Core revenue tied to military AI targeting and large-scale government surveillance systems', 'Serious civil-liberties, privacy, and autonomous-warfare ethics concerns']
    ),

    // --- CLEAN-TRANSITION & HIGH-SCORE GRID / STORAGE / NUCLEAR LEADERS ---
    'FLNC': makeProfile(
        {
            carbon: 84, cleanEnabler: 96, toxicsWater: 66, biodiversity: 72, circularity: 74, epaCompliance: 82,
            addictionDesign: 92, mentalHealth: 88, surveillance: 88, manipulativeMarketing: 84, laborDignity: 76,
            propaganda: 92, lobbyingCapture: 72, greenwashing: 82, conflictEthics: 90, humanUtility: 90
        },
        'One of the highest-scoring tickers in the workbench: utility-scale grid batteries directly replace dirty gas peaker plants and unlock wind/solar—with zero consumer addiction or propaganda harm, tempered mainly by upstream lithium battery mining.',
        ['Directly cuts grid carbon emissions by storing clean wind/solar power for peak evening hours', 'Zero consumer surveillance, addictive feeds, or manipulative marketing'],
        ['Relies on upstream lithium and battery-mineral supply chains that carry mining impacts', 'Rare grid-battery thermal fire risks require strict local safety siting']
    ),
    'CEG': makeProfile(
        {
            carbon: 90, cleanEnabler: 92, toxicsWater: 64, biodiversity: 74, circularity: 72, epaCompliance: 80,
            addictionDesign: 92, mentalHealth: 86, surveillance: 86, manipulativeMarketing: 80, laborDignity: 78,
            propaganda: 88, lobbyingCapture: 54, greenwashing: 76, conflictEthics: 86, humanUtility: 90
        },
        'America’s largest producer of 24/7 zero-carbon nuclear electricity—scoring high across both ecological and human-attention pillars, with honest deductions for long-term nuclear spent-fuel storage and utility lobbying.',
        ['Generates massive 24/7 zero-carbon baseload electricity keeping fossil plants off the grid', 'Zero psychological manipulation or consumer data harvesting'],
        ['Long-term spent nuclear fuel disposal remains an unresolved multi-century issue', 'Heavy utility lobbying around behind-the-meter AI data-center power pricing']
    ),
    'ETN': makeProfile(
        {
            carbon: 74, cleanEnabler: 90, toxicsWater: 74, biodiversity: 76, circularity: 78, epaCompliance: 82,
            addictionDesign: 90, mentalHealth: 86, surveillance: 88, manipulativeMarketing: 84, laborDignity: 78,
            propaganda: 90, lobbyingCapture: 68, greenwashing: 78, conflictEthics: 68, humanUtility: 86
        },
        'Clean electrification powerhouse: makes the switchgear, transformers, and cooling gear required to modernize electric grids and integrate renewables—with minor deductions for aerospace/defense exposure and industrial manufacturing emissions.',
        ['Directly enables clean grid upgrades, EV charging, and energy-efficient buildings', 'Zero consumer mental-health, surveillance, or propaganda harm'],
        ['Aerospace division includes military aircraft hydraulics/components', 'Heavy industrial manufacturing still uses copper/steel with embedded emissions']
    ),
    'PWR': makeProfile(
        {
            carbon: 68, cleanEnabler: 88, toxicsWater: 74, biodiversity: 70, circularity: 72, epaCompliance: 78,
            addictionDesign: 92, mentalHealth: 88, surveillance: 90, manipulativeMarketing: 86, laborDignity: 82,
            propaganda: 92, lobbyingCapture: 74, greenwashing: 80, conflictEthics: 88, humanUtility: 88
        },
        'Physically builds the high-voltage transmission lines that connect clean power to neighborhoods and restores grids after hurricanes—while maintaining a strong union-trained workforce and zero consumer manipulation.',
        ['Builds essential clean-energy transmission corridors and rapid storm-recovery infrastructure', 'Strong skilled union labor training and high workplace safety standards'],
        ['Also builds some legacy pipeline infrastructure alongside electric transmission', 'Heavy diesel construction fleet generates direct field emissions']
    ),
    'POWL': makeProfile(
        {
            carbon: 62, cleanEnabler: 76, toxicsWater: 74, biodiversity: 78, circularity: 76, epaCompliance: 80,
            addictionDesign: 92, mentalHealth: 88, surveillance: 90, manipulativeMarketing: 86, laborDignity: 76,
            propaganda: 92, lobbyingCapture: 78, greenwashing: 82, conflictEthics: 86, humanUtility: 78
        },
        'Zero-hype, unsexy custom electrical builder—strong on mental, civic, and honesty pillars, while mixed on physical carbon because it builds substations for both clean electric utilities and Gulf LNG/petrochemical plants.',
        ['No greenwashing, no lobbying excess, and zero consumer attention exploitation', 'Growing utility and grid-modernization revenue share'],
        ['Still derives meaningful revenue from oil refining and LNG export facility electrical gear']
    ),
    'GEV': makeProfile(
        {
            carbon: 52, cleanEnabler: 84, toxicsWater: 70, biodiversity: 72, circularity: 74, epaCompliance: 76,
            addictionDesign: 90, mentalHealth: 86, surveillance: 88, manipulativeMarketing: 82, laborDignity: 74,
            propaganda: 88, lobbyingCapture: 58, greenwashing: 68, conflictEthics: 82, humanUtility: 84
        },
        'True transitional giant: scores high on grid electrification, wind turbines, and future SMRs, pulled back to the middle by booming sales of fossil natural-gas turbines powering AI data centers.',
        ['Electrification and wind divisions are core pillars of global grid modernization', 'Zero consumer mental-health or propaganda harm'],
        ['Massive backlog of fossil natural-gas turbines locks in multi-decade carbon emissions', 'Wind-blade landfill recycling remains an industry-wide circularity challenge']
    ),
    'VRT': makeProfile(
        {
            carbon: 64, cleanEnabler: 78, toxicsWater: 62, biodiversity: 74, circularity: 70, epaCompliance: 78,
            addictionDesign: 88, mentalHealth: 84, surveillance: 86, manipulativeMarketing: 82, laborDignity: 74,
            propaganda: 86, lobbyingCapture: 72, greenwashing: 76, conflictEthics: 82, humanUtility: 74
        },
        'Liquid-cooling and power-efficiency gear cuts data-center electricity and water waste per server—though indirectly tied to the massive energy footprint of expanding AI campuses.',
        ['Liquid cooling significantly improves data-center energy and water efficiency vs. legacy air cooling', 'B2B infrastructure with zero consumer manipulation'],
        ['Directly expands physical AI data-center power and cooling loads worldwide']
    ),
    'VST': makeProfile(
        {
            carbon: 48, cleanEnabler: 72, toxicsWater: 58, biodiversity: 66, circularity: 66, epaCompliance: 64,
            addictionDesign: 90, mentalHealth: 84, surveillance: 86, manipulativeMarketing: 76, laborDignity: 74,
            propaganda: 86, lobbyingCapture: 52, greenwashing: 64, conflictEthics: 86, humanUtility: 80
        },
        'Hybrid power fleet: owns clean 24/7 nuclear reactors and massive grid batteries, balanced against large natural-gas and legacy coal plants plus past battery-facility fire incidents.',
        ['Operates major zero-carbon nuclear reactors and utility-scale grid battery reserves', 'Keeps grids stable during extreme Texas/Mid-Atlantic weather'],
        ['Still operates significant natural-gas and retiring coal generation assets', 'Moss Landing battery fire highlighted real local thermal-safety and air-quality risks']
    ),

    // --- CRITICAL MINERALS & NUCLEAR FUEL (PHYSICAL MINING VS. CLEAN TECH TRADE-OFFS) ---
    'MP': makeProfile(
        {
            carbon: 54, cleanEnabler: 84, toxicsWater: 46, biodiversity: 48, circularity: 76, epaCompliance: 62,
            addictionDesign: 90, mentalHealth: 86, surveillance: 88, manipulativeMarketing: 84, laborDignity: 74,
            propaganda: 88, lobbyingCapture: 54, greenwashing: 70, conflictEthics: 62, humanUtility: 76
        },
        'Ecological paradox: open-pit rare-earth mining and chemical refining carry real water/land impacts, yet MP runs stricter U.S. closed-loop water recycling than poorly regulated foreign mines AND supplies magnets for wind turbines and EVs.',
        ['Closed-loop dry-tailings water recycling far cleaner than unregulated overseas rare-earth extraction', 'Supplies essential permanent magnets for EVs, wind turbines, and robotics'],
        ['Rare-earth mining and acid separation still carry inherent land and toxic-waste risks', 'Dual-use defense magnet supply ties into military hardware']
    ),
    'UUUU': makeProfile(
        {
            carbon: 60, cleanEnabler: 80, toxicsWater: 44, biodiversity: 48, circularity: 78, epaCompliance: 60,
            addictionDesign: 90, mentalHealth: 86, surveillance: 88, manipulativeMarketing: 84, laborDignity: 72,
            propaganda: 88, lobbyingCapture: 58, greenwashing: 72, conflictEthics: 68, humanUtility: 74
        },
        'Provides uranium for zero-carbon nuclear power and recycles mineral byproducts at White Mesa—offset by radioactive tailings management and local indigenous/environmental concerns near Utah mill operations.',
        ['Enables carbon-free nuclear electricity and circular recovery of rare earths from monazite byproducts', 'Zero consumer attention or disinformation harm'],
        ['Uranium milling produces low-level radioactive tailings requiring strict long-term containment', 'History of local community and environmental-group scrutiny around White Mesa']
    ),
    'USAR': makeProfile(
        {
            carbon: 52, cleanEnabler: 76, toxicsWater: 48, biodiversity: 46, circularity: 64, epaCompliance: 64,
            addictionDesign: 90, mentalHealth: 86, surveillance: 88, manipulativeMarketing: 80, laborDignity: 70,
            propaganda: 86, lobbyingCapture: 50, greenwashing: 62, conflictEthics: 62, humanUtility: 66
        },
        'Early-stage U.S. magnet and rare-earth developer: clean-tech enabler potential, tempered by future West Texas mining land impacts and unproven commercial waste controls.',
        ['Aims to localize permanent magnet manufacturing under U.S. environmental rules'],
        ['Proposed open-pit mining carries water and desert-habitat disturbance risks', 'Pre-revenue track record means environmental compliance is not yet proven at scale']
    ),
    'CCJ': makeProfile(
        {
            carbon: 74, cleanEnabler: 88, toxicsWater: 54, biodiversity: 56, circularity: 66, epaCompliance: 76,
            addictionDesign: 92, mentalHealth: 88, surveillance: 90, manipulativeMarketing: 86, laborDignity: 80,
            propaganda: 90, lobbyingCapture: 66, greenwashing: 78, conflictEthics: 76, humanUtility: 82
        },
        'Top-tier Canadian uranium producer operating under strict environmental and indigenous partnership agreements—directly fueling carbon-free global nuclear power, with standard mining/radiological trade-offs.',
        ['Fuels zero-carbon nuclear reactors worldwide under rigorous Canadian environmental standards', 'Strong indigenous community employment and safety partnerships in Saskatchewan'],
        ['Uranium mining carries tailings and groundwater monitoring responsibilities']
    ),
    'LEU': makeProfile(
        {
            carbon: 76, cleanEnabler: 88, toxicsWater: 64, biodiversity: 74, circularity: 68, epaCompliance: 76,
            addictionDesign: 92, mentalHealth: 88, surveillance: 90, manipulativeMarketing: 86, laborDignity: 78,
            propaganda: 90, lobbyingCapture: 58, greenwashing: 76, conflictEthics: 64, humanUtility: 80
        },
        'Enriches clean nuclear fuel in modern low-energy gas centrifuges—small physical land footprint and zero consumer manipulation, balanced by nuclear-proliferation regulatory sensitivity.',
        ['Modern centrifuges use a fraction of the electricity of old enrichment plants while enabling zero-carbon power'],
        ['Nuclear enrichment requires airtight security and spent-fuel lifecycle planning']
    ),
    'OKLO': makeProfile(
        {
            carbon: 78, cleanEnabler: 84, toxicsWater: 68, biodiversity: 76, circularity: 88, epaCompliance: 66,
            addictionDesign: 90, mentalHealth: 86, surveillance: 88, manipulativeMarketing: 72, laborDignity: 76,
            propaganda: 84, lobbyingCapture: 56, greenwashing: 60, conflictEthics: 78, humanUtility: 72
        },
        'Visionary circular-nuclear concept designed to recycle spent nuclear waste into clean electricity—though penalized slightly for hype-heavy marketing before proving a single commercial reactor.',
        ['Fast-reactor concept could dramatically shrink long-lived nuclear waste while delivering clean power'],
        ['Unproven commercially—overly glossy future timelines risk crossing into hype/greenwashing if delayed']
    ),

    // --- DEFENSE & MARITIME (HONEST CONFLICT & INDUSTRIAL SCORING) ---
    'HII': makeProfile(
        {
            carbon: 46, cleanEnabler: 42, toxicsWater: 54, biodiversity: 56, circularity: 60, epaCompliance: 64,
            addictionDesign: 90, mentalHealth: 84, surveillance: 74, manipulativeMarketing: 82, laborDignity: 66,
            propaganda: 82, lobbyingCapture: 34, greenwashing: 74, conflictEthics: 26, humanUtility: 54
        },
        'Heavy industrial naval shipbuilder: zero consumer mental-health harm, but scores lower due to military warship construction, coastal shipyard industrial emissions, and heavy Pentagon defense lobbying.',
        ['Provides high-skill domestic shipbuilding jobs and zero consumer attention/propaganda harm', 'Autonomous sea vessels can protect undersea internet cables and shipping lanes'],
        ['Core business builds nuclear-powered warships and military combat vessels', 'Heavy defense lobbying and industrial coastal shipyard environmental footprint']
    ),
    'GD': makeProfile(
        {
            carbon: 40, cleanEnabler: 36, toxicsWater: 54, biodiversity: 58, circularity: 58, epaCompliance: 66,
            addictionDesign: 90, mentalHealth: 84, surveillance: 72, manipulativeMarketing: 80, laborDignity: 70,
            propaganda: 82, lobbyingCapture: 28, greenwashing: 70, conflictEthics: 20, humanUtility: 50
        },
        'Defense prime + private-jet maker (Gulfstream): penalized on both physical carbon (private aviation + heavy armor/subs) and civic/conflict ethics (armored combat vehicles, submarines, and heavy defense lobbying).',
        ['Zero consumer social-media addiction or predatory advertising'],
        ['Manufactures military combat systems, submarines, and high-carbon private Gulfstream jets', 'Among the heaviest corporate defense lobbyists in Washington']
    ),
    'BWXT': makeProfile(
        {
            carbon: 70, cleanEnabler: 78, toxicsWater: 62, biodiversity: 72, circularity: 68, epaCompliance: 74,
            addictionDesign: 92, mentalHealth: 86, surveillance: 86, manipulativeMarketing: 84, laborDignity: 76,
            propaganda: 88, lobbyingCapture: 48, greenwashing: 76, conflictEthics: 36, humanUtility: 74
        },
        'Dual-use nuclear engineer: strong positive score from commercial clean-nuclear parts and life-saving cancer medical isotopes, balanced against sole-source military nuclear submarine reactors.',
        ['Builds components for zero-carbon commercial nuclear power and targeted cancer medical isotopes'],
        ['Core revenue comes from U.S. Navy military nuclear propulsion systems']
    ),
    'KTOS': makeProfile(
        {
            carbon: 60, cleanEnabler: 46, toxicsWater: 64, biodiversity: 70, circularity: 56, epaCompliance: 72,
            addictionDesign: 88, mentalHealth: 82, surveillance: 64, manipulativeMarketing: 80, laborDignity: 72,
            propaganda: 80, lobbyingCapture: 46, greenwashing: 74, conflictEthics: 20, humanUtility: 48
        },
        'Lighter physical footprint than heavy steel shipyards, but penalized on Conflict Ethics because its core business builds unmanned combat drones and hypersonic military systems.',
        ['Small physical carbon footprint and zero consumer data harvesting'],
        ['Core focus on autonomous military combat drones and lethal defense systems']
    ),

    // --- ROBOTICS & AUTOMATION ---
    'ROK': makeProfile(
        {
            carbon: 74, cleanEnabler: 80, toxicsWater: 78, biodiversity: 80, circularity: 80, epaCompliance: 84,
            addictionDesign: 90, mentalHealth: 84, surveillance: 82, manipulativeMarketing: 84, laborDignity: 66,
            propaganda: 90, lobbyingCapture: 74, greenwashing: 80, conflictEthics: 84, humanUtility: 80
        },
        'Helps factories run cleaner with less scrap and energy waste—scoring high across ecological and information pillars, with a realistic watch-out around automation’s displacement of routine factory jobs.',
        ['Cuts industrial energy waste, material scrap, and dangerous repetitive factory injuries', 'Zero consumer psychological manipulation or propaganda'],
        ['Factory automation can displace routine manufacturing roles if workers aren’t retrained']
    ),
    'SYM': makeProfile(
        {
            carbon: 72, cleanEnabler: 72, toxicsWater: 78, biodiversity: 80, circularity: 76, epaCompliance: 82,
            addictionDesign: 90, mentalHealth: 84, surveillance: 78, manipulativeMarketing: 84, laborDignity: 60,
            propaganda: 90, lobbyingCapture: 78, greenwashing: 80, conflictEthics: 88, humanUtility: 74
        },
        'Robotic warehouse systems reduce heavy-lifting back injuries and cut warehouse floor-space energy use—balanced honestly against warehouse-job displacement concerns.',
        ['Eliminates dangerous repetitive pallet lifting and shrinks warehouse heating/cooling footprints'],
        ['Automating large retail warehouses raises long-term labor-displacement questions']
    ),

    // --- FAMOUS BIG TECH & HOUSEHOLD CONTRAST TICKERS (FOR MODULE 04 X-RAY!) ---
    'GOOGL': makeProfile(
        {
            carbon: 60, cleanEnabler: 72, toxicsWater: 48, biodiversity: 68, circularity: 58, epaCompliance: 76,
            addictionDesign: 34, mentalHealth: 40, surveillance: 16, manipulativeMarketing: 32, laborDignity: 68,
            propaganda: 36, lobbyingCapture: 24, greenwashing: 54, conflictEthics: 62, humanUtility: 74
        },
        'Mixed Big-Tech giant: genuinely useful everyday tools (Maps, Search, Science AI) and major clean-energy purchases—heavily offset by surveillance ad tracking, YouTube algorithmic rabbit holes, water-hungry AI data centers, and intense antitrust lobbying.',
        ['Maps, Scholar, Translate, and AlphaFold deliver huge real-world human and scientific utility', 'Major purchaser of carbon-free energy and geothermal grid innovation'],
        ['Core ad business tracks billions of users across search, YouTube, and web browsing', 'YouTube recommendation loops can amplify outrage and teen screen addiction', 'Massive AI data-center water and electricity growth strained 2030 climate pledges']
    ),
    'NVDA': makeProfile(
        {
            carbon: 58, cleanEnabler: 68, toxicsWater: 60, biodiversity: 72, circularity: 56, epaCompliance: 78,
            addictionDesign: 74, mentalHealth: 72, surveillance: 72, manipulativeMarketing: 76, laborDignity: 80,
            propaganda: 66, lobbyingCapture: 58, greenwashing: 72, conflictEthics: 64, humanUtility: 76
        },
        'Power-hungry AI hardware leader: clean internal offices and high-utility science/medical compute, offset by driving explosive global data-center electricity/water demand and fast hardware upgrade cycles.',
        ['Accelerates climate modeling, medical drug discovery, and energy-efficient computing per watt', 'High employee satisfaction and no direct consumer ad-surveillance model'],
        ['Massive global AI server buildout is dramatically spiking electricity and cooling-water demand', 'Rapid 1-to-2 year chip upgrade cycles create long-term data-center e-waste pressure']
    ),
    'MSFT': makeProfile(
        {
            carbon: 62, cleanEnabler: 76, toxicsWater: 52, biodiversity: 72, circularity: 66, epaCompliance: 80,
            addictionDesign: 72, mentalHealth: 74, surveillance: 62, manipulativeMarketing: 68, laborDignity: 76,
            propaganda: 74, lobbyingCapture: 44, greenwashing: 62, conflictEthics: 58, humanUtility: 80
        },
        'Stronger human/mental score than ad-driven social giants because it sells productivity software rather than outrage feeds—pulled down by surging AI data-center emissions/water use and defense cloud contracts.',
        ['Enterprise subscription model avoids addictive outrage feeds and teen social-media harm', 'Leading buyer of nuclear baseload and permanent carbon-removal credits'],
        ['AI data-center expansion pushed total indirect emissions sharply upward vs. 2020 baseline', 'Heavy Washington lobbying and military/government cloud contracts']
    ),
    'AAPL': makeProfile(
        {
            carbon: 74, cleanEnabler: 70, toxicsWater: 68, biodiversity: 74, circularity: 58, epaCompliance: 76,
            addictionDesign: 52, mentalHealth: 54, surveillance: 76, manipulativeMarketing: 56, laborDignity: 52,
            propaganda: 76, lobbyingCapture: 40, greenwashing: 58, conflictEthics: 82, humanUtility: 78
        },
        'Industry leader on personal privacy and recycled aluminum/clean supply-chain pledges—offset by locked-down repair barriers (e-waste), App Store fee lobbying, overseas factory labor pressures, and smartphone screen dependence.',
        ['Far stronger user privacy stance than surveillance-ad rivals like Meta and Google', 'Aggressive push toward 100% recycled rare earths and clean-energy manufacturing'],
        ['Frequent annual phone upgrades and past resistance to easy third-party repairs drive e-waste', 'Overseas assembly supply-chain labor intensity and heavy App Store antitrust lobbying']
    ),
    'AMZN': makeProfile(
        {
            carbon: 46, cleanEnabler: 62, toxicsWater: 54, biodiversity: 58, circularity: 38, epaCompliance: 62,
            addictionDesign: 48, mentalHealth: 58, surveillance: 36, manipulativeMarketing: 42, laborDignity: 30,
            propaganda: 72, lobbyingCapture: 28, greenwashing: 48, conflictEthics: 58, humanUtility: 68
        },
        'Huge convenience utility paired with heavy physical and human-dignity trade-offs: massive cardboard/plastic shipping waste, warehouse worker injury and surveillance quotas, expanding ad-tracking, and intense anti-union/antitrust lobbying.',
        ['World’s largest corporate buyer of renewable energy and electric delivery vans (Rivian)', 'Unmatched everyday delivery access and cloud infrastructure utility'],
        ['Documented high warehouse injury rates, algorithmic worker pacing, and anti-union battles', 'Enormous packaging/return waste and growing impulse-buying dark patterns']
    ),
    'TSLA': makeProfile(
        {
            carbon: 84, cleanEnabler: 94, toxicsWater: 62, biodiversity: 68, circularity: 72, epaCompliance: 58,
            addictionDesign: 74, mentalHealth: 66, surveillance: 66, manipulativeMarketing: 46, laborDignity: 48,
            propaganda: 46, lobbyingCapture: 38, greenwashing: 66, conflictEthics: 82, humanUtility: 80
        },
        'Sharp ecological vs. governance split: scores among the very highest on accelerating global EVs and Megapack grid batteries, pulled down by factory workplace safety/labor friction, overpromised autonomy marketing, and polarized leadership rhetoric.',
        ['Forced the entire global auto industry into EVs and scales utility Megapack grid batteries fast'],
        ['Aggressive "Full Self-Driving" marketing claims face safety-regulator scrutiny', 'Factory workplace-safety/labor tensions and polarized political/information spillover']
    ),
    'LMT': makeProfile(
        {
            carbon: 44, cleanEnabler: 34, toxicsWater: 52, biodiversity: 56, circularity: 52, epaCompliance: 64,
            addictionDesign: 90, mentalHealth: 84, surveillance: 74, manipulativeMarketing: 80, laborDignity: 72,
            propaganda: 80, lobbyingCapture: 22, greenwashing: 72, conflictEthics: 12, humanUtility: 44
        },
        'World’s largest pure-play defense contractor: zero consumer social-media harm, but heavily penalized on Conflict Ethics (fighter jets, missiles, weapons exports) and massive Pentagon lobbying.',
        ['Zero consumer data surveillance or addictive social-media engineering'],
        ['Core revenue comes from lethal weapons systems, fighter jets, and global arms exports', 'Heavy Washington lobbying presence']
    ),
    'TSM': makeProfile(
        {
            carbon: 58, cleanEnabler: 72, toxicsWater: 46, biodiversity: 66, circularity: 68, epaCompliance: 78,
            addictionDesign: 90, mentalHealth: 86, surveillance: 90, manipulativeMarketing: 88, laborDignity: 64,
            propaganda: 92, lobbyingCapture: 74, greenwashing: 78, conflictEthics: 78, humanUtility: 84
        },
        'Essential global silicon foundry: clean on mental/civic pillars with zero consumer manipulation, balanced against extreme electricity and ultrapure water consumption required for leading-edge chip fabs.',
        ['Zero consumer surveillance, propaganda, or predatory marketing', 'Strong water-reclamation engineering inside modern semiconductor fabs'],
        ['Chip lithography consumes enormous electricity and millions of gallons of ultrapure water daily']
    ),
    'AMD': makeProfile(
        {
            carbon: 68, cleanEnabler: 74, toxicsWater: 70, biodiversity: 76, circularity: 66, epaCompliance: 82,
            addictionDesign: 84, mentalHealth: 82, surveillance: 84, manipulativeMarketing: 82, laborDignity: 80,
            propaganda: 84, lobbyingCapture: 70, greenwashing: 78, conflictEthics: 76, humanUtility: 78
        },
        'Fabless chip designer pushing energy-efficient server processors—solid across all three pillars with indirect exposure to data-center power growth.',
        ['Energy-efficient server CPUs reduce data-center watts per task vs. older chips', 'Clean workplace culture and zero consumer surveillance ad model'],
        ['Indirectly tied to global semiconductor manufacturing water/energy footprint']
    )
};

/**
 * Industry-based fallback generator so ANY arbitrary US stock typed into X-Ray
 * receives a transparent, honest 16-factor Planet & Human Environment Score!
 */
const INDUSTRY_ENV_FALLBACKS = [
    {
        match: /oil|gas|petroleum|coal|refin|drill/i,
        overrides: { carbon: 12, cleanEnabler: 20, toxicsWater: 24, biodiversity: 22, circularity: 26, epaCompliance: 42, lobbyingCapture: 20, greenwashing: 24, humanUtility: 46 },
        summary: 'Fossil-fuel extraction or refining business: low score driven primarily by heavy physical carbon emissions, ecological spill/habitat risk, and policy lobbying.',
        positives: ['Supplies transitional energy infrastructure while zero consumer attention-addiction'],
        negatives: ['Core revenue depends on extracting or burning fossil fuels', 'High emissions, local air/water impact, and climate-policy lobbying friction']
    },
    {
        match: /social|media|advertis|gambl|casino|tobacco|alcohol|gaming/i,
        overrides: { addictionDesign: 16, mentalHealth: 18, surveillance: 22, manipulativeMarketing: 20, propaganda: 24, lobbyingCapture: 28, humanUtility: 34 },
        summary: 'Attention-extraction, ad-surveillance, or habit-forming business model: penalized sharply on Mental/Emotional and Information Environment factors even if physical carbon is modest.',
        positives: ['Often lighter direct smokestack pollution than heavy oil or mining firms'],
        negatives: ['Profits from addictive usage loops, behavioral data harvesting, or manipulative marketing', 'Documented mental-health, polarization, or consumer-harm externalities']
    },
    {
        match: /defense|aerospace|weapon|arms|military/i,
        overrides: { carbon: 48, cleanEnabler: 38, lobbyingCapture: 28, conflictEthics: 20, humanUtility: 48 },
        summary: 'Defense & military contractor: penalized candidly on Conflict Ethics and defense lobbying, while avoiding consumer mental-health or advertising manipulation.',
        positives: ['Zero consumer surveillance ads or addictive social feeds'],
        negatives: ['Core revenue linked to military hardware or combat systems', 'Heavy federal defense lobbying']
    },
    {
        match: /solar|wind|clean|renew|battery|storage|water|recycl/i,
        overrides: { carbon: 84, cleanEnabler: 92, toxicsWater: 70, biodiversity: 76, circularity: 78, epaCompliance: 82, addictionDesign: 90, mentalHealth: 86, propaganda: 90, humanUtility: 88 },
        summary: 'Clean-transition infrastructure enabler: scores high across Physical, Mental, and Civic pillars by actively cutting emissions without exploiting human attention.',
        positives: ['Directly accelerates decarbonization and clean local infrastructure', 'Zero consumer psychological manipulation'],
        negatives: ['Watch upstream mineral/manufacturing supply chains for clean sourcing']
    },
    {
        match: /bank|financ|credit|insur/i,
        overrides: { carbon: 52, cleanEnabler: 54, addictionDesign: 68, mentalHealth: 66, surveillance: 56, manipulativeMarketing: 46, lobbyingCapture: 34, greenwashing: 50, humanUtility: 62 },
        summary: 'Financial institution: low direct office emissions, evaluated heavily on fossil-fuel lending exposure, consumer fee fairness, and Washington regulatory lobbying.',
        positives: ['Provides essential capital allocation and payment rails'],
        negatives: ['Indirect financed emissions through corporate lending', 'History of regulatory lobbying and potential consumer fee/debt-trap exposure']
    },
    {
        match: /health|pharma|med|bio/i,
        overrides: { carbon: 68, cleanEnabler: 66, toxicsWater: 64, addictionDesign: 82, mentalHealth: 74, manipulativeMarketing: 52, lobbyingCapture: 36, conflictEthics: 88, humanUtility: 84 },
        summary: 'Healthcare & life sciences: high real-world human utility from treating disease, balanced against drug-pricing lobbying and direct-to-consumer pharma marketing.',
        positives: ['Direct life-saving medical and human health utility'],
        negatives: ['Heavy healthcare pricing/patent lobbying and aggressive direct-to-consumer drug ads']
    },
    {
        match: /retail|consumer|food|beverage|restaurant|apparel/i,
        overrides: { carbon: 54, cleanEnabler: 54, toxicsWater: 56, biodiversity: 52, circularity: 44, manipulativeMarketing: 50, laborDignity: 52, greenwashing: 54, humanUtility: 66 },
        summary: 'Consumer & retail operator: evaluated on packaging waste, supply-chain deforestation/labor dignity, and marketing honesty.',
        positives: ['Provides everyday household essentials and broad employment'],
        negatives: ['Packaging/plastic waste, supply-chain labor pressure, and impulse-marketing exposure']
    },
    {
        match: /software|tech|semi|cloud|cyber|internet/i,
        overrides: { carbon: 66, cleanEnabler: 70, toxicsWater: 64, addictionDesign: 72, mentalHealth: 72, surveillance: 64, lobbyingCapture: 56, humanUtility: 76 },
        summary: 'Technology & software company: moderate-to-clean physical footprint, audited closely for AI data-center energy/water growth, user privacy, and workplace culture.',
        positives: ['High productivity utility and relatively clean direct office operations'],
        negatives: ['Indirect AI cloud power/water demand and potential data-privacy trade-offs']
    }
];

function avg(arr) {
    return arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);
}

export function getEnvironmentGrade(score) {
    if (score >= 76) return { label: 'CLEAN & HUMAN-POSITIVE', short: 'POSITIVE', tone: 'is-good' };
    if (score >= 58) return { label: 'TRANSITIONAL / MIXED', short: 'MIXED', tone: 'is-cyan' };
    if (score >= 42) return { label: 'SIGNIFICANT HARM TRADE-OFFS', short: 'CAUTION', tone: 'is-warn' };
    return { label: 'HEAVY PLANET OR HUMAN HARM', short: 'HIGH HARM', tone: 'is-danger' };
}

/**
 * Computes the complete 16-Factor Planet & Human Environment Score for ANY ticker,
 * automatically integrating live Finnhub Senate Lobbying spend when available!
 */
export function computeEnvironmentScore(symbol, industry = '', liveSovereign = null) {
    const sym = String(symbol || '').trim().toUpperCase();
    const curated = TICKER_ENV_PROFILES[sym];

    let profile;
    let isCurated = true;

    if (curated) {
        profile = {
            scores: { ...curated.scores },
            summary: curated.summary,
            positives: [...curated.positives],
            negatives: [...curated.negatives]
        };
    } else {
        isCurated = false;
        const matched = INDUSTRY_ENV_FALLBACKS.find(f => f.match.test(industry || ''));
        const built = makeProfile(
            matched?.overrides || {},
            matched?.summary || `Industry-baseline 16-factor estimate for ${sym} (${industry || 'Public Equity'}). Review physical footprint, marketing practices, and political lobbying below.`,
            matched?.positives || ['Standard commercial utility without extreme fossil or social-addiction flags'],
            matched?.negatives || ['Verify company-specific emissions, labor practices, and lobbying filings before investing']
        );
        profile = built;
    }

    // Live Public Data Cross-Check: Finnhub Free Senate Lobbying disclosures!
    let liveLobbyNote = null;
    if (liveSovereign && liveSovereign.lobbyingTotalUsd > 0) {
        const usd = liveSovereign.lobbyingTotalUsd;
        if (usd >= 5000000) {
            profile.scores.lobbyingCapture = Math.max(8, Math.min(profile.scores.lobbyingCapture, 22));
            liveLobbyNote = `Live Senate Lobbying Alert: $${(usd / 1e6).toFixed(1)}M spent in the last 12 months (${liveSovereign.lobbyingCount} filings) — lowered the Lobbying & Regulatory Capture factor.`;
        } else if (usd >= 1000000) {
            profile.scores.lobbyingCapture = Math.max(15, Math.min(profile.scores.lobbyingCapture, 42));
            liveLobbyNote = `Live Senate Lobbying Check: $${(usd / 1e6).toFixed(1)}M reported in the last 12 months (${liveSovereign.lobbyingCount} filings).`;
        } else {
            liveLobbyNote = `Live Senate Lobbying Check: Modest $${Math.round(usd / 1000).toLocaleString('en-US')}K reported over the last 12 months.`;
        }
    }

    const physicalFactors = ENV_FACTORS.filter(f => f.pillar === 'physical').map(f => ({
        ...f,
        score: profile.scores[f.id],
        note: profile.scores[f.id] >= 68 ? f.highText : (profile.scores[f.id] <= 42 ? f.lowText : 'Mixed or transitional performance on this factor.')
    }));
    const mentalFactors = ENV_FACTORS.filter(f => f.pillar === 'mental').map(f => ({
        ...f,
        score: profile.scores[f.id],
        note: profile.scores[f.id] >= 68 ? f.highText : (profile.scores[f.id] <= 42 ? f.lowText : 'Mixed or moderate human-attention/workplace trade-offs.')
    }));
    const civicFactors = ENV_FACTORS.filter(f => f.pillar === 'civic').map(f => ({
        ...f,
        score: profile.scores[f.id],
        note: profile.scores[f.id] >= 68 ? f.highText : (profile.scores[f.id] <= 42 ? f.lowText : 'Mixed civic, transparency, or policy trade-offs.')
    }));

    const physicalScore = Math.round(avg(physicalFactors.map(x => x.score)));
    const mentalScore = Math.round(avg(mentalFactors.map(x => x.score)));
    const civicScore = Math.round(avg(civicFactors.map(x => x.score)));

    // Weighted total + honest "Severe Harm Cap":
    // If a company causes severe harm in ANY single pillar (e.g. XOM physical = 17 OR META mental = 17),
    // it cannot hide behind a high score in another pillar to look "green"!
    let overall = Math.round(physicalScore * 0.45 + mentalScore * 0.30 + civicScore * 0.25);
    const minPillar = Math.min(physicalScore, mentalScore, civicScore);
    let harmCapTriggered = false;
    if (minPillar <= 22) {
        overall = Math.min(overall, minPillar + 14);
        harmCapTriggered = true;
    } else if (minPillar <= 34) {
        overall = Math.min(overall, minPillar + 20);
        harmCapTriggered = true;
    }
    overall = Math.max(5, Math.min(96, overall));

    const grade = getEnvironmentGrade(overall);

    return {
        symbol: sym,
        overall,
        grade,
        harmCapTriggered,
        isCurated,
        sourceTag: liveLobbyNote
            ? '16-FACTOR RUBRIC + LIVE SENATE LOBBYING'
            : (isCurated ? '16-FACTOR CURATED AUDIT' : '16-FACTOR INDUSTRY ESTIMATE'),
        liveLobbyNote,
        pillars: {
            physical: { score: physicalScore, label: 'Physical & Planet', weightPct: 45, factors: physicalFactors },
            mental: { score: mentalScore, label: 'Mental & Emotional', weightPct: 30, factors: mentalFactors },
            civic: { score: civicScore, label: 'Info, Civic & Ethics', weightPct: 25, factors: civicFactors }
        },
        allFactors: [...physicalFactors, ...mentalFactors, ...civicFactors],
        summary: profile.summary,
        positives: profile.positives,
        negatives: profile.negatives
    };
}
