/**
 * Rollcall Live (v2), Module Catalog, 10 Anonymized Presets & 12 House Benchmarks
 */

export const MODULE_CATALOG = [
  {
    id: 'details',
    name: 'Trip Details & Actual Costs',
    short: 'Details & Costs',
    badge: 'Core Host Hub',
    useCase: 'Enter real lodging totals, cleaning fees, taxes, deposit schedules, parking/occupancy caps, and unlimited itemized trip costs in one place.'
  },
  {
    id: 'roster',
    name: 'Roster & Room Equity',
    short: 'Roster & Rooms',
    badge: 'Paste or Edit',
    useCase: 'Replace Person 1 / Kid 1 placeholders inline or bulk-paste your real guest list, assign room tiers, and compare equal vs. weighted room pricing.'
  },
  {
    id: 'payments',
    name: 'Payments & Payback Tracker',
    short: 'Payments',
    badge: 'Solo-Fronted + Split',
    useCase: 'Track who paid back a solo-fronted house deposit, simulate drop-outs with a Cancel-Out Risk Buffer, log expenses, and simplify group debts.'
  },
  {
    id: 'groceries',
    name: 'Groceries & Supplies',
    short: 'Groceries',
    badge: 'Guest Claimable',
    useCase: 'Auto-scale groceries, drinks, paper goods, and shared gear by headcount so friends can claim items and check them off without duplicate runs.'
  },
  {
    id: 'outings',
    name: 'Event & Outing Voting',
    short: 'Outing Votes',
    badge: 'Opt-Out Safe',
    useCase: 'Collect group outing ideas with real prices, let guests vote Must Do / Down / Pass / Hard Veto, and calculate per-person costs strictly for opt-ins.'
  },
  {
    id: 'destinations',
    name: 'Destination & House Benchmarks',
    short: 'Destinations',
    badge: '12 Markets',
    useCase: 'Still picking where to go? Vote on candidate cities while viewing realistic group-house nightly ranges matched to your group size.'
  },
  {
    id: 'arrivals',
    name: 'Arrivals & Carpool Matcher',
    short: 'Arrivals & Rides',
    badge: 'Overlap Pods',
    useCase: 'Guests log arrival times, airports, open car seats, and optional contact info so even strangers landing ~90 minutes apart can link up.'
  },
  {
    id: 'notes',
    name: 'General Notes Board',
    short: 'Notes',
    badge: 'Private / Shared',
    useCase: 'Catch-all organized board for anything without a dedicated tracker. Tag each note Private (Host Only) or Shared with Guests.'
  },
  {
    id: 'ops',
    name: 'House Ops & Printable Sheet',
    short: 'House Ops',
    badge: 'Print / PDF',
    useCase: 'Pin Wi-Fi, door codes, checkout chores, house norms, and nearest urgent care on one clean printable page once the trip is locked.'
  }
];

export const DEST_BENCHMARKS = [
  { id: 'obx', name: 'Outer Banks, NC', region: 'Coastal Beach House', airport: 'ORF (1.75h) / RDU (3.5h)', tiers: { '3-4BR': [320, 480], '5-7BR': [580, 920], '8-10BR': [1150, 1750], '11-14BR': [1750, 2650] }, note: 'Labor Day week books Sat–Sat; septic caps include babies.' },
  { id: '30a', name: '30A / Destin, FL', region: 'Gulf Coast Beach', airport: 'ECP (45m) / VPS (1h)', tiers: { '3-4BR': [420, 650], '5-7BR': [780, 1280], '8-10BR': [1450, 2250], '11-14BR': [2300, 3400] }, note: 'Bike & beach chair rentals usually add ~$65/adult.' },
  { id: 'lisbon', name: 'Lisbon & Cascais, PT', region: 'International Villa', airport: 'LIS (30m)', tiers: { '3-4BR': [280, 460], '5-7BR': [540, 920], '8-10BR': [980, 1550], '11-14BR': [1550, 2400] }, note: 'EUR pricing; keep a 3% FX buffer for card settlements.' },
  { id: 'breckenridge', name: 'Breckenridge, CO', region: 'Ski / Mountain Lodge', airport: 'DEN (2h)', tiers: { '3-4BR': [450, 740], '5-7BR': [860, 1450], '8-10BR': [1600, 2500], '11-14BR': [2500, 3700] }, note: 'AWD SUV or mountain shuttle strongly recommended in winter.' },
  { id: 'nashville', name: 'Nashville, TN', region: 'Celebration / Music City', airport: 'BNA (20m)', tiers: { '3-4BR': [340, 560], '5-7BR': [650, 1080], '8-10BR': [1200, 1850], '11-14BR': [1900, 2750] }, note: 'Watch residential quiet hours and short-term permit zones.' },
  { id: 'scottsdale', name: 'Scottsdale, AZ', region: 'Desert Pool House', airport: 'PHX (20m)', tiers: { '3-4BR': [380, 620], '5-7BR': [740, 1250], '8-10BR': [1350, 2100], '11-14BR': [2100, 3100] }, note: 'Pool heat can add $75–$125/day in spring/fall.' },
  { id: 'nola', name: 'New Orleans, LA', region: 'Food & Music City', airport: 'MSY (25m)', tiers: { '3-4BR': [310, 520], '5-7BR': [600, 980], '8-10BR': [1100, 1750], '11-14BR': [1750, 2600] }, note: 'Check legal STR zones; boutique hotel blocks work well too.' },
  { id: 'tahoe', name: 'Lake Tahoe, CA/NV', region: 'Multi-Gen Lake Lodge', airport: 'RNO (1h)', tiers: { '3-4BR': [390, 640], '5-7BR': [720, 1180], '8-10BR': [1300, 2050], '11-14BR': [2050, 3000] }, note: 'Driveway parking limits are strictly patrolled.' },
  { id: 'austin', name: 'Austin, TX', region: 'Festival / Live Music', airport: 'AUS (20m)', tiers: { '3-4BR': [330, 550], '5-7BR': [640, 1050], '8-10BR': [1180, 1820], '11-14BR': [1850, 2700] }, note: 'Festival weekends (ACL/SXSW) surge 1.6x–2.2x.' },
  { id: 'charleston', name: 'Charleston / Folly, SC', region: 'Historic + Coastal', airport: 'CHS (25m)', tiers: { '3-4BR': [360, 580], '5-7BR': [680, 1120], '8-10BR': [1280, 1950], '11-14BR': [1950, 2900] }, note: 'Split stay between downtown dinners and Folly Beach mornings.' },
  { id: 'barcelona', name: 'Sitges / Barcelona, ES', region: 'Mediterranean Villa', airport: 'BCN (30m)', tiers: { '3-4BR': [330, 540], '5-7BR': [620, 1050], '8-10BR': [1150, 1850], '11-14BR': [1800, 2800] }, note: 'Easy 35-min coastal train directly into Barcelona center.' },
  { id: 'smokies', name: 'Blue Ridge / Smokies, TN/NC', region: 'Drive-To Mountain Cabin', airport: 'TYS (1h) / AVL (1h)', tiers: { '3-4BR': [260, 420], '5-7BR': [490, 820], '8-10BR': [920, 1480], '11-14BR': [1450, 2250] }, note: 'Best value per adult for large drive-in friend groups.' }
];

export const ROOM_WEIGHTS = {
  'Primary En-Suite': 1.25,
  'Standard Queen': 1.0,
  'Shared Hall Bath': 0.9,
  'Twin / Bunk': 0.72,
  'Host / Free': 0.0
};

function buildGenericRoster(adultCount, kidCount, config = {}) {
  const roster = [];
  const defaultAirport = config.airport || ', ';
  const defaultMode = config.mode || 'Driving';
  const origins = config.origins || ['NC', 'DC', 'TX', 'CA', 'WA', 'NY'];
  const windows = config.windows || ['Fri 1:00 PM', 'Fri 1:35 PM', 'Fri 2:10 PM', 'Fri 4:30 PM'];

  for (let i = 1; i <= adultCount; i++) {
    const isHonoree = config.honoreeFree && i === 1;
    const isLocal = config.halfLocal && i <= Math.ceil(adultCount / 2);
    const tier = isHonoree
      ? 'Primary En-Suite'
      : (isLocal ? 'Host / Free' : (i <= Math.ceil(adultCount * 0.25) ? 'Primary En-Suite' : (i <= Math.ceil(adultCount * 0.75) ? 'Standard Queen' : 'Twin / Bunk')));
    const groupLabel = isHonoree
      ? 'Honoree'
      : (isLocal ? 'Local Crew' : (i <= adultCount - Math.min(4, Math.floor(adultCount / 4)) ? `Pair ${Math.ceil(i / 2)}` : 'Single'));

    roster.push({
      id: `a${i}`,
      name: isHonoree ? 'Person 1 (Honoree)' : `Person ${i}`,
      isKid: false,
      group: groupLabel,
      origin: isLocal ? 'Local' : origins[(i - 1) % origins.length],
      mode: isLocal ? 'Local Transit / Car' : defaultMode,
      airport: isLocal ? ', ' : defaultAirport,
      arrivalTime: windows[(i - 1) % windows.length],
      openSeats: (!isLocal && i % 4 === 1) ? 2 : 0,
      roomTier: tier,
      rsvp: i <= Math.ceil(adultCount * 0.8) ? 'Confirmed' : 'Likely',
      paidStatus: isHonoree || isLocal ? 'Waived' : (i <= Math.ceil(adultCount * 0.5) ? 'Deposit Paid' : 'Committed'),
      contact: ''
    });
  }

  for (let k = 1; k <= kidCount; k++) {
    roster.push({
      id: `k${k}`,
      name: `Kid ${k}`,
      isKid: true,
      group: `Pair ${Math.min(Math.ceil(k / 2), Math.max(1, Math.floor(adultCount / 2)))}`,
      origin: origins[0],
      mode: 'With Parents',
      airport: ', ',
      arrivalTime: windows[0],
      openSeats: 0,
      roomTier: 'Host / Free',
      rsvp: 'Confirmed',
      paidStatus: 'Waived',
      contact: ''
    });
  }
  return roster;
}

export const TRIP_SUGGESTIONS = [
  {
    id: 'obx-24a-5k',
    tag: 'Beach House • Big Group',
    title: 'Beach trip with 24 adults & 5 kids',
    subtitle: 'Outer Banks Labor Day style: 13-BR house, carpool + ORF/RDU flyers, weighted rooms, baby gear.',
    adults: 24,
    kids: 5,
    location: 'Outer Banks, NC',
    dates: 'Sep 5–12, 2026 (7 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: true,
    legalOccupancyCap: 30,
    drivewayCarCap: 8,
    carsPlanned: 7,
    lodgingBase: 12800,
    cleaningFee: 650,
    taxesFees: 1350,
    depositPct: 50,
    depositDueDate: '2026-04-15',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'payments', 'groceries', 'outings', 'destinations', 'arrivals', 'notes', 'ops'],
    rosterConfig: { airport: 'ORF', mode: 'Drive / Fly Split', origins: ['NC', 'DC', 'WA', 'TX', 'MN', 'CA'] },
    extraCosts: [
      { id: 'c1', label: 'Baby Gear Rental Delivery (Cribs + Gates)', category: 'Kids Gear', amount: 360, payer: 'Person 1', splitType: 'Parents Only' },
      { id: 'c2', label: 'First-Night Bulk Grocery & Paper Run', category: 'Groceries', amount: 580, payer: 'Person 3', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'beach-16',
    tag: 'Beach House • Friends',
    title: 'Beach trip with 16 friends',
    subtitle: '30A / Gulf Coast long weekend: 7-BR house, split flights/drives, boat charter voting.',
    adults: 16,
    kids: 0,
    location: '30A / Destin, FL',
    dates: 'Jul 16–20, 2026 (4 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: true,
    legalOccupancyCap: 16,
    drivewayCarCap: 5,
    carsPlanned: 4,
    lodgingBase: 5400,
    cleaningFee: 450,
    taxesFees: 680,
    depositPct: 50,
    depositDueDate: '2026-05-01',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'payments', 'groceries', 'outings', 'destinations', 'arrivals', 'notes', 'ops'],
    rosterConfig: { airport: 'ECP', mode: 'Flying + Rental SUV', origins: ['DC', 'TX', 'GA', 'NY'] },
    extraCosts: [
      { id: 'c1', label: 'Beach Chairs & Cruiser Bikes (4 Days)', category: 'Gear', amount: 640, payer: 'Person 2', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'intl-12-family',
    tag: 'International • EUR',
    title: 'International trip with 12 family members',
    subtitle: 'Lisbon & Cascais villa week with 3% FX buffer, airport sprinter vans, and passport notes.',
    adults: 12,
    kids: 0,
    location: 'Lisbon & Cascais, Portugal',
    dates: 'Jun 12–19, 2026 (7 Nights)',
    currency: 'EUR',
    fxBufferPct: 3,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: true,
    legalOccupancyCap: 14,
    drivewayCarCap: 3,
    carsPlanned: 2,
    lodgingBase: 6800,
    cleaningFee: 420,
    taxesFees: 580,
    depositPct: 40,
    depositDueDate: '2026-03-20',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'payments', 'destinations', 'arrivals', 'outings', 'notes', 'ops'],
    rosterConfig: { airport: 'LIS', mode: 'Overnight Flight → LIS', origins: ['DC', 'NY', 'CA', 'TX'] },
    extraCosts: [
      { id: 'c1', label: 'Private Airport Sprinter Van (Round-Trip)', category: 'Transit', amount: 420, payer: 'Person 1', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'mountain-14',
    tag: 'Mountain Cabin • Ski/Hike',
    title: 'Mountain cabin weekend for 14 friends',
    subtitle: 'Breckenridge or Blue Ridge lodge: AWD carpool seats, grocery meal plan, hot-tub rules.',
    adults: 14,
    kids: 0,
    location: 'Breckenridge, CO',
    dates: 'Feb 19–22, 2027 (3 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: true,
    legalOccupancyCap: 14,
    drivewayCarCap: 4,
    carsPlanned: 4,
    lodgingBase: 4600,
    cleaningFee: 400,
    taxesFees: 540,
    depositPct: 50,
    depositDueDate: '2026-11-01',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'payments', 'groceries', 'arrivals', 'outings', 'notes', 'ops'],
    rosterConfig: { airport: 'DEN', mode: 'Flight → DEN + AWD SUV', origins: ['DC', 'IL', 'TX', 'CA'] },
    extraCosts: [
      { id: 'c1', label: 'Chili & Breakfast Costco Haul', category: 'Groceries', amount: 410, payer: 'Person 4', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'bach-12',
    tag: 'Celebration • Honoree $0',
    title: 'Bachelor / Bachelorette party for 12',
    subtitle: 'Nashville celebration weekend with automatic Honoree Pays $0 math and opt-in outing polls.',
    adults: 12,
    kids: 0,
    location: 'Nashville, TN',
    dates: 'May 1–4, 2026 (3 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: true,
    kidsFree: true,
    weightedRooms: true,
    legalOccupancyCap: 12,
    drivewayCarCap: 3,
    carsPlanned: 2,
    lodgingBase: 3600,
    cleaningFee: 320,
    taxesFees: 480,
    depositPct: 50,
    depositDueDate: '2026-03-01',
    depositHolder: 'Person 2',
    modules: ['details', 'roster', 'payments', 'outings', 'groceries', 'arrivals', 'notes', 'ops'],
    rosterConfig: { airport: 'BNA', mode: 'Flying → BNA', origins: ['DC', 'NY', 'TX', 'GA'] },
    extraCosts: [
      { id: 'c1', label: 'Welcome Decor, Totes & Recovery Kits', category: 'Decor', amount: 310, payer: 'Person 3', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'hometown-10',
    tag: 'Hometown Host • Mixed',
    title: 'Hometown host weekend (5 local + 5 flying in)',
    subtitle: 'Half the group lives in town; track flyer pickups, overflow rooms, and shared group dinners.',
    adults: 10,
    kids: 0,
    location: 'Host City (Local Area)',
    dates: 'Oct 9–11, 2026 (2 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: false,
    legalOccupancyCap: 10,
    drivewayCarCap: 3,
    carsPlanned: 2,
    lodgingBase: 880,
    cleaningFee: 0,
    taxesFees: 120,
    depositPct: 100,
    depositDueDate: '2026-09-15',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'arrivals', 'outings', 'groceries', 'payments', 'notes'],
    rosterConfig: { airport: 'DCA', mode: 'Flying → DCA', halfLocal: true, origins: ['DC', 'NY', 'IL', 'CA'] },
    extraCosts: [
      { id: 'c1', label: 'Friday Host Welcome Spread & Drinks', category: 'Food', amount: 220, payer: 'Person 1', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'local-meetup-18',
    tag: 'Local Crew • 1 Night',
    title: 'Local group meetup / dinner & drinks for 18',
    subtitle: 'Lightweight 1-evening plan: spot voting, reservation minimum tracker, and clean tab splits.',
    adults: 18,
    kids: 0,
    location: 'Neighborhood Patio & Rooftop',
    dates: 'Sat, Jun 6, 2026 (Evening)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: false,
    legalOccupancyCap: 22,
    drivewayCarCap: 0,
    carsPlanned: 0,
    lodgingBase: 450,
    cleaningFee: 0,
    taxesFees: 90,
    depositPct: 100,
    depositDueDate: '2026-06-01',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'outings', 'payments', 'notes'],
    rosterConfig: { airport: ', ', mode: 'Local Transit', origins: ['Local'] },
    extraCosts: [
      { id: 'c1', label: 'Shared Appetizers & Table Minimum', category: 'Venue', amount: 340, payer: 'Person 1', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'fly-city-10',
    tag: 'Everyone Flies • City',
    title: 'Everyone-flies long weekend for 10 friends',
    subtitle: 'New Orleans or Charleston food trip: airport landing clusters, undecided city vote, outing costs.',
    adults: 10,
    kids: 0,
    location: 'New Orleans, LA (or Vote)',
    dates: 'Nov 13–16, 2026 (3 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: true,
    legalOccupancyCap: 12,
    drivewayCarCap: 2,
    carsPlanned: 0,
    lodgingBase: 2900,
    cleaningFee: 280,
    taxesFees: 420,
    depositPct: 50,
    depositDueDate: '2026-08-15',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'destinations', 'arrivals', 'outings', 'payments', 'notes'],
    rosterConfig: { airport: 'MSY', mode: 'Flying → MSY', origins: ['DC', 'NY', 'TX', 'WA', 'CA'] },
    extraCosts: [
      { id: 'c1', label: 'Jazz Club Group Table Reservation', category: 'Outing', amount: 300, payer: 'Person 2', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'multigen-20',
    tag: 'Multi-Gen • Family + Kids',
    title: 'Multi-gen family lake reunion (14 adults + 6 kids)',
    subtitle: 'Lake Tahoe or Smokies house: ground-floor accessibility notes, kids-free math, meal rotations.',
    adults: 14,
    kids: 6,
    location: 'Lake Tahoe, CA/NV',
    dates: 'Aug 8–15, 2026 (7 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: true,
    legalOccupancyCap: 22,
    drivewayCarCap: 6,
    carsPlanned: 5,
    lodgingBase: 9200,
    cleaningFee: 550,
    taxesFees: 980,
    depositPct: 50,
    depositDueDate: '2026-04-01',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'payments', 'groceries', 'outings', 'arrivals', 'notes', 'ops'],
    rosterConfig: { airport: 'RNO', mode: 'Fly RNO / Drive Mix', origins: ['CA', 'WA', 'TX', 'CO'] },
    extraCosts: [
      { id: 'c1', label: 'Pontoon Boat Half-Day Rental', category: 'Outing', amount: 720, payer: 'Person 3', splitType: 'Adults Only' }
    ]
  },
  {
    id: 'festival-8',
    tag: 'Festival / Concert Crew',
    title: 'Music festival weekend crew for 8 friends',
    subtitle: 'Austin / ACL crew: shared bungalow, rideshare splits, hydration supplies, and daily set notes.',
    adults: 8,
    kids: 0,
    location: 'Austin, TX',
    dates: 'Oct 2–5, 2026 (3 Nights)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    weightedRooms: false,
    legalOccupancyCap: 8,
    drivewayCarCap: 2,
    carsPlanned: 1,
    lodgingBase: 2600,
    cleaningFee: 240,
    taxesFees: 360,
    depositPct: 50,
    depositDueDate: '2026-07-01',
    depositHolder: 'Person 1',
    modules: ['details', 'roster', 'payments', 'groceries', 'arrivals', 'outings', 'notes', 'ops'],
    rosterConfig: { airport: 'AUS', mode: 'Flying → AUS', origins: ['DC', 'CA', 'NY', 'IL'] },
    extraCosts: [
      { id: 'c1', label: 'Electrolytes, Sunscreen & Hydration Pack', category: 'Supplies', amount: 145, payer: 'Person 2', splitType: 'Adults Only' }
    ]
  }
];

export function instantiateTripFromSuggestion(suggestion) {
  const roster = buildGenericRoster(suggestion.adults, suggestion.kids, suggestion.rosterConfig || {});
  const totalLodging = (suggestion.lodgingBase || 0) + (suggestion.cleaningFee || 0) + (suggestion.taxesFees || 0);
  const depositAmt = Math.round(totalLodging * ((suggestion.depositPct || 50) / 100));

  return {
    title: suggestion.title,
    location: suggestion.location,
    dates: suggestion.dates,
    currency: suggestion.currency || 'USD',
    fxBufferPct: suggestion.fxBufferPct || 0,
    honoreeFree: Boolean(suggestion.honoreeFree),
    kidsFree: suggestion.kidsFree !== false,
    weightedRooms: Boolean(suggestion.weightedRooms),
    legalOccupancyCap: suggestion.legalOccupancyCap || (suggestion.adults + suggestion.kids + 2),
    drivewayCarCap: suggestion.drivewayCarCap ?? 4,
    carsPlanned: suggestion.carsPlanned ?? 2,
    lodgingBase: suggestion.lodgingBase || 0,
    cleaningFee: suggestion.cleaningFee || 0,
    taxesFees: suggestion.taxesFees || 0,
    depositPct: suggestion.depositPct || 50,
    depositDueDate: suggestion.depositDueDate || '2026-06-01',
    depositHolder: suggestion.depositHolder || 'Person 1',
    activeModules: [...suggestion.modules],
    roster,
    extraCosts: (suggestion.extraCosts || []).map(c => ({ ...c })),
    expenses: [
      ...(depositAmt > 0 ? [{ id: 'exp_dep', desc: `Lodging Deposit (${suggestion.depositPct || 50}%)`, payer: suggestion.depositHolder || 'Person 1', amount: depositAmt, splitType: 'Adults Only', category: 'Lodging' }] : []),
      ...(suggestion.extraCosts || []).map((c, idx) => ({ id: `exp_x${idx}`, desc: c.label, payer: c.payer, amount: c.amount, splitType: c.splitType || 'Adults Only', category: c.category || 'Shared' }))
    ],
    groceries: [
      { id: 'g1', item: 'Coffee, creamer & non-dairy milk', category: 'Breakfast', qtyPerAdult: 0.25, unit: 'packs', claimedBy: 'Person 1', bought: false, diet: 'DF option' },
      { id: 'g2', item: 'Sparkling water, soda & NA drinks', category: 'Drinks (NA)', qtyPerAdult: 0.4, unit: '12-packs', claimedBy: '', bought: false, diet: 'Sober-friendly' },
      { id: 'g3', item: 'Paper towels, trash bags & dish pods', category: 'Supplies', qtyPerAdult: 0.15, unit: 'bulk packs', claimedBy: '', bought: false, diet: 'Household' },
      { id: 'g4', item: 'Shared welcome night snacks & fruit', category: 'Snacks', qtyPerAdult: 0.35, unit: 'trays', claimedBy: '', bought: false, diet: 'GF / Nut-safe' }
    ],
    outings: [
      { id: 'o1', title: 'Group Sunset Boat / Scenic Tour', costPerPerson: 78, duration: '3 hrs', minGuests: 6, notes: 'Optional group outing, cost splits strictly among opted-in guests.', votes: { must: 4, down: 3, pass: 2, veto: 0 } },
      { id: 'o2', title: 'Local Food Crawl / Casual Group Dinner', costPerPerson: 38, duration: '2.5 hrs', minGuests: 4, notes: 'Easy crowd-pleaser with vegetarian & gluten-free choices.', votes: { must: 6, down: 3, pass: 1, veto: 0 } }
    ],
    destVotes: { obx: 3, '30a': 2, lisbon: 2, nashville: 2 },
    notes: [
      { id: 'n1', title: 'Cancellation & Deposit Ground Rule', category: 'Rules', visibility: 'shared', body: 'If anyone cancels within 45 days of check-in, they still cover their lodging share unless another friend fills the spot. Kids stay free.' },
      { id: 'n2', title: 'Host Private Checklist & Backup Options', category: 'Host Admin', visibility: 'private', body: 'Compare 2 backup houses before paying the final balance. Confirm early check-in and baby gate availability with property manager 14 days out.' }
    ],
    ops: {
      wifiName: 'HouseGuest_5G (Add once booked)',
      wifiPass: 'Check-in welcome binder',
      doorCode: 'Sent 48 hours before arrival',
      address: suggestion.location,
      quietHours: '11:00 PM – 7:30 AM (respect neighbors & kids)',
      checkoutTime: '10:00 AM sharp, strip beds & start dishwasher',
      urgentCare: 'Add nearest urgent care + grocery store before trip'
    }
  };
}
