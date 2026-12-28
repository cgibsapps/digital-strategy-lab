/**
 * Rollcall v1 Lab Sandbox, Anonymized Trip Presets & Destination Benchmarks
 * 100% zero-PII test data (Person 1..24, Kid 1..5) safe for public cgibsonlab.com demo.
 */

export const DEST_BENCHMARKS = [
  { id: 'obx', name: 'Outer Banks, NC', region: 'Coastal Drive / ORF or RDU', airport: 'ORF (1.75h) / RDU (3.5h)', tiers: { '3-4BR': [320, 480], '5-7BR': [580, 920], '8-10BR': [1150, 1750], '11-14BR': [1750, 2650] }, note: 'Host Rule #1: grab groceries immediately upon or before arrival so nobody immediately burns money at a restaurant and sets bad financial mojo. Lock group opinions before departure.' },
  { id: '30a', name: '30A / Destin, FL', region: 'Gulf Coast Fly or Drive', airport: 'ECP (45m) / VPS (1h)', tiers: { '3-4BR': [420, 650], '5-7BR': [780, 1280], '8-10BR': [1450, 2250], '11-14BR': [2300, 3400] }, note: 'High summer demand; bike rentals & beach chair setups add ~$65/adult.' },
  { id: 'nashville', name: 'Nashville, TN', region: 'Everyone Flies / Celebration', airport: 'BNA (15–25m)', tiers: { '3-4BR': [340, 560], '5-7BR': [650, 1080], '8-10BR': [1200, 1850], '11-14BR': [1900, 2750] }, note: 'Short Uber rides to Broadway; check strict neighborhood noise ordinances.' },
  { id: 'scottsdale', name: 'Scottsdale, AZ', region: 'Pool Villa / Sun Retreat', airport: 'PHX (20m)', tiers: { '3-4BR': [380, 620], '5-7BR': [740, 1250], '8-10BR': [1350, 2100], '11-14BR': [2100, 3100] }, note: 'Pool heat fee is often $75–$125/day extra in shoulder months.' },
  { id: 'lisbon', name: 'Lisbon & Cascais, PT', region: 'International Group Villa', airport: 'LIS (30m)', tiers: { '3-4BR': [280, 460], '5-7BR': [540, 920], '8-10BR': [980, 1550], '11-14BR': [1550, 2400] }, note: 'Prices quoted in EUR; add 3% FX buffer for card conversion swings.' },
  { id: 'tahoe', name: 'Lake Tahoe, CA/NV', region: 'Mountain / Lake Cabin', airport: 'RNO (1h)', tiers: { '3-4BR': [390, 640], '5-7BR': [720, 1180], '8-10BR': [1300, 2050], '11-14BR': [2050, 3000] }, note: 'County occupancy & driveway parking permits strictly enforced.' },
  { id: 'charleston', name: 'Charleston / Folly Beach, SC', region: 'Coastal City + Beach', airport: 'CHS (30m)', tiers: { '3-4BR': [360, 580], '5-7BR': [680, 1120], '8-10BR': [1280, 1950], '11-14BR': [1950, 2900] }, note: 'Easy 25-min split between downtown dinners and beach houses.' },
  { id: 'breckenridge', name: 'Breckenridge, CO', region: 'Alpine Ski / Summer Lodge', airport: 'DEN (2h)', tiers: { '3-4BR': [450, 740], '5-7BR': [860, 1450], '8-10BR': [1600, 2500], '11-14BR': [2500, 3700] }, note: 'AWD/4WD rental or shuttle needed in winter; altitude hydration matters.' }
];

export const ROOM_WEIGHTS = {
  'Primary En-Suite': 1.25,
  'Standard Queen': 1.0,
  'Shared Hall Bath': 0.9,
  'Twin / Bunk': 0.72,
  'Host / Free': 0.0
};

function makeObxRoster() {
  const couplesWithKids = [
    { group: 'Couple A (with Kids)', adults: ['Person 1', 'Person 2'], kids: ['Kid 1 (4y)', 'Kid 2 (2y)'], origin: 'NC', mode: 'Driving (Own Car)', airport: ', ', window: 'Sat 2:00 PM', seats: 0, room: 'Primary En-Suite', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person1@example.test' },
    { group: 'Couple B (with Kids)', adults: ['Person 3', 'Person 4'], kids: ['Kid 3 (3y)', 'Kid 4 (1y)'], origin: 'NC', mode: 'Driving (Own Car)', airport: ', ', window: 'Sat 2:30 PM', seats: 0, room: 'Primary En-Suite', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person3@example.test' },
    { group: 'Couple C (with Baby)', adults: ['Person 5', 'Person 6'], kids: ['Kid 5 (<1y)'], origin: 'TX', mode: 'Flying + Rental Car', airport: 'ORF', window: 'Sat 1:15 PM', seats: 1, room: 'Primary En-Suite', rsvp: 'Likely', paid: 'Committed', contact: 'person5@example.test' }
  ];
  const couplesNoKids = [
    { group: 'Couple D', adults: ['Person 7', 'Person 8'], origin: 'DC', mode: 'Driving (DC Carpool #1)', airport: ', ', window: 'Sat 1:00 PM', seats: 1, room: 'Standard Queen', rsvp: 'Confirmed', paid: 'Balance Paid', contact: 'person7@example.test' },
    { group: 'Couple E', adults: ['Person 9', 'Person 10'], origin: 'NC', mode: 'Driving (RDU Pickup)', airport: 'RDU', window: 'Sat 12:30 PM', seats: 0, room: 'Standard Queen', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person9@example.test' },
    { group: 'Couple F', adults: ['Person 11', 'Person 12'], origin: 'NC', mode: 'Driving (NC Carpool)', airport: ', ', window: 'Sat 3:00 PM', seats: 1, room: 'Standard Queen', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person11@example.test' },
    { group: 'Couple G', adults: ['Person 13', 'Person 14'], origin: 'NC', mode: 'Carpooling w/ Couple F', airport: ', ', window: 'Sat 3:00 PM', seats: 0, room: 'Standard Queen', rsvp: 'Confirmed', paid: 'Committed', contact: 'person13@example.test' },
    { group: 'Couple H', adults: ['Person 15', 'Person 16'], origin: 'WA', mode: 'Flying + Shared SUV', airport: 'ORF', window: 'Sat 1:40 PM', seats: 2, room: 'Standard Queen', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person15@example.test' },
    { group: 'Couple I', adults: ['Person 17', 'Person 18'], origin: 'WA', mode: 'Flying + Shared SUV', airport: 'ORF', window: 'Sat 2:05 PM', seats: 1, room: 'Shared Hall Bath', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person17@example.test' },
    { group: 'Couple J', adults: ['Person 19', 'Person 20'], origin: 'DC', mode: 'Driving (DC Carpool #2)', airport: ', ', window: 'Sat 1:30 PM', seats: 2, room: 'Shared Hall Bath', rsvp: 'Confirmed', paid: 'Balance Paid', contact: 'person19@example.test' }
  ];
  const singles = [
    { name: 'Person 21', group: 'Single', origin: 'TX', mode: 'Flying → Riding w/ Couple E', airport: 'RDU', window: 'Sat 12:15 PM', seats: 0, room: 'Twin / Bunk', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person21@example.test' },
    { name: 'Person 22', group: 'Single', origin: 'MN', mode: 'Flying → Riding w/ Couple E', airport: 'RDU', window: 'Sat 12:25 PM', seats: 0, room: 'Twin / Bunk', rsvp: 'Confirmed', paid: 'Committed', contact: 'person22@example.test' },
    { name: 'Person 23', group: 'Single', origin: 'CA', mode: 'Flying (Needs Ride Match)', airport: 'ORF', window: 'Sat 1:50 PM', seats: 0, room: 'Twin / Bunk', rsvp: 'Likely', paid: 'Committed', contact: 'person23@example.test' },
    { name: 'Person 24', group: 'Single', origin: 'DC', mode: 'Riding w/ DC Carpool #2', airport: ', ', window: 'Sat 1:30 PM', seats: 0, room: 'Twin / Bunk', rsvp: 'Confirmed', paid: 'Deposit Paid', contact: 'person24@example.test' }
  ];

  const roster = [];
  let idCounter = 1;
  for (const c of couplesWithKids) {
    for (const a of c.adults) {
      roster.push({ id: `p${idCounter++}`, name: a, isKid: false, group: c.group, origin: c.origin, mode: c.mode, airport: c.airport, arrivalTime: c.window, openSeats: c.seats, roomTier: c.room, rsvp: c.rsvp, paidStatus: c.paid, contact: c.contact });
    }
    for (const k of c.kids) {
      roster.push({ id: `p${idCounter++}`, name: k, isKid: true, group: c.group, origin: c.origin, mode: 'With Parents', airport: ', ', arrivalTime: c.window, openSeats: 0, roomTier: 'Host / Free', rsvp: c.rsvp, paidStatus: 'Waived', contact: '' });
    }
  }
  for (const c of couplesNoKids) {
    for (const a of c.adults) {
      roster.push({ id: `p${idCounter++}`, name: a, isKid: false, group: c.group, origin: c.origin, mode: c.mode, airport: c.airport, arrivalTime: c.window, openSeats: c.seats, roomTier: c.room, rsvp: c.rsvp, paidStatus: c.paid, contact: c.contact });
    }
  }
  for (const s of singles) {
    roster.push({ id: `p${idCounter++}`, name: s.name, isKid: false, group: s.group, origin: s.origin, mode: s.mode, airport: s.airport, arrivalTime: s.window, openSeats: s.seats, roomTier: s.room, rsvp: s.rsvp, paidStatus: s.paid, contact: s.contact });
  }
  return roster;
}

export const TRIP_MODES = {
  beach: {
    id: 'beach',
    label: 'Beach House (24A + 5K)',
    badge: 'Flagship Sandbox',
    title: 'Outer Banks Labor Day Reunion (Anonymized)',
    dates: 'Sep 5–12, 2026 (7 Nights)',
    location: 'Corolla / Duck, Outer Banks, NC',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    legalOccupancyCap: 30,
    drivewayCarCap: 8,
    carsPlanned: 7,
    houseTotalCost: 14800,
    depositPct: 50,
    depositHolder: 'Person 7',
    weightedRooms: true,
    modules: ['overview', 'payback', 'groceries', 'outings', 'destinations', 'arrivals'],
    roster: makeObxRoster(),
    expenses: [
      { id: 'e1', desc: '13-BR Oceanfront House Deposit (50%)', payer: 'Person 7', amount: 7400, splitType: 'Adults Only', category: 'Lodging' },
      { id: 'e2', desc: 'OBX Baby Gear Delivery (2 Cribs + Gates)', payer: 'Person 1', amount: 360, splitType: 'Parents Only', category: 'Gear' },
      { id: 'e3', desc: 'Costco First-Night Taco Bar & Paper Goods', payer: 'Person 9', amount: 540, splitType: 'Adults Only', category: 'Groceries' },
      { id: 'e4', desc: 'Beach Wagons, Umbrellas & Extra Ice Coolers', payer: 'Person 19', amount: 220, splitType: 'Adults Only', category: 'Gear' }
    ],
    groceries: [
      { id: 'g1', item: 'Coffee beans + half-and-half + oat milk', category: 'Breakfast', qtyPerAdult: 0.25, unit: 'packs', claimedBy: 'Person 7', bought: true, diet: 'DF option' },
      { id: 'g2', item: 'Sparkling water, soda & NA beer cases', category: 'Drinks (NA)', qtyPerAdult: 0.4, unit: '12-packs', claimedBy: 'Person 9', bought: false, diet: 'Sober-friendly' },
      { id: 'g3', item: 'Paper towels, trash bags & dishwasher pods', category: 'Supplies', qtyPerAdult: 0.15, unit: 'bulk packs', claimedBy: 'Person 11', bought: false, diet: 'Household' },
      { id: 'g4', item: 'Kids snacks (pouches, goldfish, fruit cups)', category: 'Kids', qtyPerAdult: 0.3, unit: 'boxes', claimedBy: 'Person 1', bought: true, diet: 'Nut-free' },
      { id: 'g5', item: 'Low-Country Boil seafood & corn (Night 3)', category: 'Shared Dinner', qtyPerAdult: 0.75, unit: 'lbs', claimedBy: '', bought: false, diet: 'Shellfish note' },
      { id: 'g6', item: 'Gluten-free pasta & marinara backup', category: 'Dietary Safe', qtyPerAdult: 0.2, unit: 'boxes', claimedBy: 'Person 15', bought: false, diet: 'GF / Vegan' }
    ],
    outings: [
      { id: 'o1', title: 'Corolla Wild Horse 4x4 Beach Tour', costPerPerson: 68, duration: '2.5 hrs', minGuests: 8, notes: 'Open-air Hummer tour up Carova Beach; kid-friendly.', votes: { must: 9, down: 7, pass: 5, veto: 0 } },
      { id: 'o2', title: 'Soundside Sunset Pontoon Charter', costPerPerson: 95, duration: '3 hrs', minGuests: 10, notes: 'BYOB cooler boat; split evenly across opted-in riders only.', votes: { must: 11, down: 5, pass: 6, veto: 1 } },
      { id: 'o3', title: 'Wright Brothers Memorial & Duck Donuts Run', costPerPerson: 18, duration: '2 hrs', minGuests: 4, notes: 'Easy morning outing while toddlers nap or ride in strollers.', votes: { must: 14, down: 6, pass: 4, veto: 0 } },
      { id: 'o4', title: 'Private Chef Surf-and-Turf House Dinner', costPerPerson: 115, duration: 'Evening', minGuests: 12, notes: 'Chef handles prep and cleanup; veg/GF mains included.', votes: { must: 6, down: 4, pass: 10, veto: 2 } }
    ],
    destVotes: { obx: 11, '30a': 5, charleston: 4, tahoe: 2 }
  },

  fly: {
    id: 'fly',
    label: 'Everyone Flies (10 Adults)',
    badge: 'Airport Sync',
    title: 'Scottsdale Desert Pool Retreat (Anonymized)',
    dates: 'Oct 16–19, 2026 (3 Nights)',
    location: 'Scottsdale, AZ (PHX)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    legalOccupancyCap: 12,
    drivewayCarCap: 4,
    carsPlanned: 2,
    houseTotalCost: 3450,
    depositPct: 50,
    depositHolder: 'Person 1',
    weightedRooms: true,
    modules: ['overview', 'payback', 'arrivals', 'outings', 'destinations', 'groceries'],
    roster: [
      { id: 'f1', name: 'Person 1', isKid: false, group: 'Host', origin: 'DC', mode: 'Flying (DCA → PHX)', airport: 'PHX', arrivalTime: 'Fri 1:15 PM', openSeats: 3, roomTier: 'Primary En-Suite', rsvp: 'Confirmed', paidStatus: 'Balance Paid', contact: 'person1@example.test' },
      { id: 'f2', name: 'Person 2', isKid: false, group: 'Couple A', origin: 'NY', mode: 'Flying (JFK → PHX)', airport: 'PHX', arrivalTime: 'Fri 1:40 PM', openSeats: 0, roomTier: 'Standard Queen', rsvp: 'Confirmed', paidStatus: 'Deposit Paid', contact: 'person2@example.test' },
      { id: 'f3', name: 'Person 3', isKid: false, group: 'Couple A', origin: 'NY', mode: 'Flying (JFK → PHX)', airport: 'PHX', arrivalTime: 'Fri 1:40 PM', openSeats: 0, roomTier: 'Standard Queen', rsvp: 'Confirmed', paidStatus: 'Deposit Paid', contact: 'person3@example.test' },
      { id: 'f4', name: 'Person 4', isKid: false, group: 'Single', origin: 'IL', mode: 'Flying (ORD → PHX)', airport: 'PHX', arrivalTime: 'Fri 2:05 PM', openSeats: 0, roomTier: 'Twin / Bunk', rsvp: 'Confirmed', paidStatus: 'Deposit Paid', contact: 'person4@example.test' },
      { id: 'f5', name: 'Person 5', isKid: false, group: 'Single', origin: 'WA', mode: 'Flying (SEA → PHX)', airport: 'PHX', arrivalTime: 'Fri 4:45 PM', openSeats: 2, roomTier: 'Twin / Bunk', rsvp: 'Confirmed', paidStatus: 'Committed', contact: 'person5@example.test' },
      { id: 'f6', name: 'Person 6', isKid: false, group: 'Couple B', origin: 'TX', mode: 'Flying (AUS → PHX)', airport: 'PHX', arrivalTime: 'Fri 5:10 PM', openSeats: 0, roomTier: 'Standard Queen', rsvp: 'Confirmed', paidStatus: 'Deposit Paid', contact: 'person6@example.test' },
      { id: 'f7', name: 'Person 7', isKid: false, group: 'Couple B', origin: 'TX', mode: 'Flying (AUS → PHX)', airport: 'PHX', arrivalTime: 'Fri 5:10 PM', openSeats: 0, roomTier: 'Standard Queen', rsvp: 'Confirmed', paidStatus: 'Deposit Paid', contact: 'person7@example.test' },
      { id: 'f8', name: 'Person 8', isKid: false, group: 'Single', origin: 'CA', mode: 'Flying (SFO → PHX)', airport: 'PHX', arrivalTime: 'Fri 5:25 PM', openSeats: 0, roomTier: 'Shared Hall Bath', rsvp: 'Likely', paidStatus: 'Committed', contact: 'person8@example.test' }
    ],
    expenses: [
      { id: 'fe1', desc: 'Desert Pool Villa Deposit (50%)', payer: 'Person 1', amount: 1725, splitType: 'Adults Only', category: 'Lodging' },
      { id: 'fe2', desc: 'Minivan #1 Airport Rental', payer: 'Person 1', amount: 310, splitType: 'Adults Only', category: 'Transit' },
      { id: 'fe3', desc: 'Instacart Poolside Snacks & Seltzer Delivery', payer: 'Person 2', amount: 260, splitType: 'Adults Only', category: 'Groceries' }
    ],
    groceries: [
      { id: 'fg1', item: 'Electrolyte packs + 4 cases bottled water', category: 'Hydration', qtyPerAdult: 0.5, unit: 'packs', claimedBy: 'Person 1', bought: true, diet: 'Essential' },
      { id: 'fg2', item: 'Breakfast burritos & cold brew jugs', category: 'Breakfast', qtyPerAdult: 0.5, unit: 'sets', claimedBy: 'Person 2', bought: false, diet: 'Veg option' }
    ],
    outings: [
      { id: 'fo1', title: 'Camelback Sunrise Hike + Patio Brunch', costPerPerson: 42, duration: '3.5 hrs', minGuests: 4, notes: 'Early 7 AM start to beat desert heat.', votes: { must: 5, down: 2, pass: 1, veto: 0 } },
      { id: 'fo2', title: 'Old Town Private Cocktail Tasting', costPerPerson: 75, duration: '2 hrs', minGuests: 6, notes: 'Includes zero-proof mocktail flight.', votes: { must: 4, down: 3, pass: 1, veto: 0 } }
    ],
    destVotes: { scottsdale: 6, nashville: 3, charleston: 2 }
  },

  international: {
    id: 'international',
    label: 'International (12 Family)',
    badge: 'FX + Passports',
    title: 'Lisbon & Cascais Villa Week (Anonymized)',
    dates: 'Jun 12–19, 2026 (7 Nights)',
    location: 'Cascais / Lisbon, Portugal (LIS)',
    currency: 'EUR',
    fxBufferPct: 3,
    honoreeFree: false,
    kidsFree: true,
    legalOccupancyCap: 14,
    drivewayCarCap: 3,
    carsPlanned: 2,
    houseTotalCost: 7800,
    depositPct: 40,
    depositHolder: 'Person 1',
    weightedRooms: true,
    modules: ['overview', 'payback', 'destinations', 'arrivals', 'outings', 'groceries'],
    roster: Array.from({ length: 12 }, (_, i) => ({
      id: `i${i + 1}`,
      name: `Person ${i + 1}`,
      isKid: false,
      group: i < 4 ? 'Couple A/B' : i < 8 ? 'Couple C/D' : 'Singles',
      origin: i % 3 === 0 ? 'DC' : i % 3 === 1 ? 'NY' : 'CA',
      mode: 'Overnight Flight → LIS',
      airport: 'LIS',
      arrivalTime: i < 6 ? 'Sat 8:30 AM' : 'Sat 9:15 AM',
      openSeats: i === 0 ? 4 : 0,
      roomTier: i < 2 ? 'Primary En-Suite' : i < 8 ? 'Standard Queen' : 'Shared Hall Bath',
      rsvp: i < 10 ? 'Confirmed' : 'Likely',
      paidStatus: i < 6 ? 'Deposit Paid' : 'Committed',
      contact: `person${i + 1}@example.test`
    })),
    expenses: [
      { id: 'ie1', desc: 'Cascais 6-BR Villa Booking Deposit (€)', payer: 'Person 1', amount: 3120, splitType: 'Adults Only', category: 'Lodging' },
      { id: 'ie2', desc: 'Private Airport Sprinter Van Transfer', payer: 'Person 3', amount: 340, splitType: 'Adults Only', category: 'Transit' }
    ],
    groceries: [
      { id: 'ig1', item: 'Local market pastries, coffee & fruit', category: 'Breakfast', qtyPerAdult: 0.4, unit: 'bags', claimedBy: 'Person 1', bought: false, diet: 'Fresh' },
      { id: 'ig2', item: 'EU Type-C/F adapters & shared power strips', category: 'Travel Gear', qtyPerAdult: 0.25, unit: 'kits', claimedBy: 'Person 5', bought: true, diet: 'Gear' }
    ],
    outings: [
      { id: 'io1', title: 'Sintra Palaces Private Van Day Trip', costPerPerson: 88, duration: '7 hrs', minGuests: 8, notes: 'Skip-the-line Pena Palace tickets included.', votes: { must: 9, down: 2, pass: 1, veto: 0 } },
      { id: 'io2', title: 'Tagus River Sunset Sailboat Charter', costPerPerson: 72, duration: '2.5 hrs', minGuests: 8, notes: 'Departs Belém marina; light tapas onboard.', votes: { must: 7, down: 4, pass: 1, veto: 0 } }
    ],
    destVotes: { lisbon: 9, tahoe: 2, charleston: 1 }
  },

  hometown: {
    id: 'hometown',
    label: 'Hometown Host (10)',
    badge: 'Local + Flyers',
    title: 'Host City Reunion Weekend (Anonymized)',
    dates: 'Nov 6–8, 2026 (2 Nights)',
    location: 'Washington, DC (Host Area)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    legalOccupancyCap: 10,
    drivewayCarCap: 3,
    carsPlanned: 2,
    houseTotalCost: 920,
    depositPct: 100,
    depositHolder: 'Person 1',
    weightedRooms: false,
    modules: ['overview', 'arrivals', 'outings', 'groceries', 'payback'],
    roster: Array.from({ length: 10 }, (_, i) => ({
      id: `h${i + 1}`,
      name: `Person ${i + 1}`,
      isKid: false,
      group: i < 5 ? 'Local Crew' : 'Flying In',
      origin: i < 5 ? 'DC (Local)' : 'Out of Town',
      mode: i < 5 ? 'Local Metro / Car' : 'Flying into DCA',
      airport: i < 5 ? ', ' : 'DCA',
      arrivalTime: i < 5 ? 'Fri 6:00 PM' : (i < 8 ? 'Fri 3:20 PM' : 'Fri 4:00 PM'),
      openSeats: i === 0 ? 3 : 0,
      roomTier: i < 5 ? 'Host / Free' : 'Standard Queen',
      rsvp: 'Confirmed',
      paidStatus: i < 5 ? 'Waived' : 'Deposit Paid',
      contact: `person${i + 1}@example.test`
    })),
    expenses: [
      { id: 'he1', desc: 'Nearby Boutique Hotel Block (2 Overflow Rooms)', payer: 'Person 1', amount: 920, splitType: 'Travelers Only', category: 'Lodging' },
      { id: 'he2', desc: 'Friday Welcome Charcuterie & Drinks', payer: 'Person 2', amount: 185, splitType: 'Adults Only', category: 'Food' }
    ],
    groceries: [
      { id: 'hg1', item: 'Fresh bagels, lox & coffee urn (Sat AM)', category: 'Breakfast', qtyPerAdult: 0.5, unit: 'dozens', claimedBy: 'Person 1', bought: false, diet: 'Host Stock' },
      { id: 'hg2', item: 'Extra guest towels & phone chargers', category: 'Host Prep', qtyPerAdult: 0.5, unit: 'sets', claimedBy: 'Person 1', bought: true, diet: 'Home Prep' }
    ],
    outings: [
      { id: 'ho1', title: 'Neighborhood Food Hall Crawl', costPerPerson: 35, duration: '2.5 hrs', minGuests: 4, notes: 'Everyone buys own bites; zero reservation stress.', votes: { must: 8, down: 2, pass: 0, veto: 0 } },
      { id: 'ho2', title: 'Monument Night Walk + Dessert Stop', costPerPerson: 15, duration: '2 hrs', minGuests: 4, notes: 'Free walk + gelato stop.', votes: { must: 7, down: 3, pass: 0, veto: 0 } }
    ],
    destVotes: { charleston: 2, nashville: 2 }
  },

  local: {
    id: 'local',
    label: 'Local Meetup (16)',
    badge: '1-Night Tab',
    title: 'Saturday Rooftop & Trivia Night (Anonymized)',
    dates: 'May 16, 2026 (One Evening)',
    location: 'Downtown Patio & Trivia Hall',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: false,
    kidsFree: true,
    legalOccupancyCap: 20,
    drivewayCarCap: 0,
    carsPlanned: 0,
    houseTotalCost: 450,
    depositPct: 100,
    depositHolder: 'Person 1',
    weightedRooms: false,
    modules: ['overview', 'outings', 'payback', 'groceries'],
    roster: Array.from({ length: 16 }, (_, i) => ({
      id: `l${i + 1}`,
      name: `Person ${i + 1}`,
      isKid: false,
      group: i < 8 ? 'Dinner + Drinks' : 'Food / NA Only',
      origin: 'Local',
      mode: 'Transit / Rideshare',
      airport: ', ',
      arrivalTime: 'Sat 6:30 PM',
      openSeats: 0,
      roomTier: 'Host / Free',
      rsvp: i < 14 ? 'Confirmed' : 'Likely',
      paidStatus: i < 10 ? 'Balance Paid' : 'Committed',
      contact: `person${i + 1}@example.test`
    })),
    expenses: [
      { id: 'le1', desc: 'Private Patio Table Minimum Deposit', payer: 'Person 1', amount: 450, splitType: 'Adults Only', category: 'Venue' },
      { id: 'le2', desc: 'Shared Appetizer Platters', payer: 'Person 4', amount: 210, splitType: 'Adults Only', category: 'Food' }
    ],
    groceries: [
      { id: 'lg1', item: 'Birthday cake & candles (pre-order)', category: 'Dessert', qtyPerAdult: 0.1, unit: 'cakes', claimedBy: 'Person 2', bought: true, diet: 'Nut-free' }
    ],
    outings: [
      { id: 'lo1', title: '6:30 PM Rooftop Patio Drinks', costPerPerson: 28, duration: '2 hrs', minGuests: 6, notes: 'Great mocktail list; pay-as-you-go tabs.', votes: { must: 12, down: 3, pass: 1, veto: 0 } },
      { id: 'lo2', title: '9:00 PM Duckpin Bowling Lanes', costPerPerson: 24, duration: '1.5 hrs', minGuests: 8, notes: '2 lanes booked if 8+ opt in.', votes: { must: 8, down: 4, pass: 4, veto: 0 } }
    ],
    destVotes: {}
  },

  bach: {
    id: 'bach',
    label: 'Bach Weekend (12)',
    badge: 'Honoree $0',
    title: 'Nashville Celebration Weekend (Anonymized)',
    dates: 'Apr 24–27, 2026 (3 Nights)',
    location: 'East Nashville, TN (BNA)',
    currency: 'USD',
    fxBufferPct: 0,
    honoreeFree: true,
    kidsFree: true,
    legalOccupancyCap: 12,
    drivewayCarCap: 3,
    carsPlanned: 2,
    houseTotalCost: 4200,
    depositPct: 50,
    depositHolder: 'Person 2',
    weightedRooms: true,
    modules: ['overview', 'payback', 'outings', 'groceries', 'arrivals', 'destinations'],
    roster: Array.from({ length: 12 }, (_, i) => ({
      id: `b${i + 1}`,
      name: i === 0 ? 'Person 1 (Honoree)' : `Person ${i + 1}`,
      isKid: false,
      group: i === 0 ? 'Honoree' : 'Crew',
      origin: i % 2 === 0 ? 'DC' : 'TX',
      mode: 'Flying → BNA',
      airport: 'BNA',
      arrivalTime: i < 6 ? 'Fri 1:00 PM' : 'Fri 2:10 PM',
      openSeats: 0,
      roomTier: i === 0 ? 'Primary En-Suite' : (i < 6 ? 'Standard Queen' : 'Twin / Bunk'),
      rsvp: 'Confirmed',
      paidStatus: i === 0 ? 'Waived' : (i < 8 ? 'Deposit Paid' : 'Committed'),
      contact: `person${i + 1}@example.test`
    })),
    expenses: [
      { id: 'be1', desc: 'East Nashville House Deposit (50%)', payer: 'Person 2', amount: 2100, splitType: 'Adults Only', category: 'Lodging' },
      { id: 'be2', desc: 'Decor, Welcome Tote Bags & Custom Cups', payer: 'Person 3', amount: 290, splitType: 'Adults Only', category: 'Decor' }
    ],
    groceries: [
      { id: 'bg1', item: 'Mimosa bar + zero-proof sparkling cider', category: 'Drinks', qtyPerAdult: 0.4, unit: 'bottles', claimedBy: 'Person 3', bought: false, diet: 'NA option' },
      { id: 'bg2', item: 'Late-night frozen pizzas & liquid IV', category: 'Recovery', qtyPerAdult: 0.5, unit: 'boxes', claimedBy: 'Person 5', bought: false, diet: 'Crew fave' }
    ],
    outings: [
      { id: 'bo1', title: 'Honky-Tonk Rooftop Reserve Table', costPerPerson: 55, duration: '3 hrs', minGuests: 8, notes: 'Honoree covered automatically across opted-in guests.', votes: { must: 10, down: 2, pass: 0, veto: 0 } },
      { id: 'bo2', title: 'Private Party Tractor Tour', costPerPerson: 65, duration: '1.5 hrs', minGuests: 8, notes: 'Optional loud outing, pass freely if not your vibe.', votes: { must: 5, down: 3, pass: 3, veto: 1 } }
    ],
    destVotes: { nashville: 8, scottsdale: 3, charleston: 1 }
  }
};
