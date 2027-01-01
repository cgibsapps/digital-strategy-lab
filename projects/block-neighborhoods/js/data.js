export const SHOPPER_STEPS = [
  {
    id: 'discover',
    label: '1. Walk Past Roaster',
    screenTitle: 'Near You on 14th Street',
    shopName: 'Cedar & Steam Roasters',
    distance: '2 min walk | Open until 5 PM',
    balanceNote: '$4.00 Local Cash earned at Folio Books next door',
    cta: 'Apply $4 Local Cash & Follow',
    critique: {
      aiDraftMistake: 'AI originally stuffed a 40% OFF FLASH DEAL red badge, a spinning countdown clock, and 6 competing coffee shops above the fold.',
      keptFromAi: 'Fast card spacing hierarchy and clear distance pill placement.',
      humanFix: 'Cut every fake urgency banner. Showed the single $4 Local Cash earned two doors down at Folio Books so the reward feels neighborly instead of desperate.',
      edgeRisk: 'Shoppers walking past a busy window only glance at their phone for 4 seconds.'
    }
  },
  {
    id: 'claim',
    label: '2. Claim $4 Local Cash',
    screenTitle: 'Tap to Pay at Counter',
    shopName: 'Cedar & Steam Roasters',
    distance: 'Oat Cortado + Cardamom Bun: $9.50',
    balanceNote: 'Auto applying $4.00 Local Cash -> You pay $5.50',
    cta: 'Confirm & Follow Cedar & Steam',
    critique: {
      aiDraftMistake: 'AI hid the reward behind a 3 step QR scan modal requiring email confirmation and a promo code entry.',
      keptFromAi: 'Clean receipt line item breakdown showing subtotal and net total.',
      humanFix: 'Made Local Cash apply automatically on Cash App Pay with one quiet toggle, keeping the morning barista line moving.',
      edgeRisk: 'If applying a reward adds 15 seconds at the register, baristas and customers both abandon it.'
    }
  },
  {
    id: 'followed',
    label: '3. Quiet Follow & Trust',
    screenTitle: 'You Follow Cedar & Steam',
    shopName: 'Cedar & Steam Roasters',
    distance: 'Earned $0.55 new Local Cash for next door',
    balanceNote: 'Max 2 shop notes per week. Mute in 1 tap anytime.',
    cta: 'Flip to Square Seller View',
    critique: {
      aiDraftMistake: 'AI defaulted push notifications to daily blast promos and buried the mute setting inside account settings.',
      keptFromAi: 'Post purchase confirmation layout with earned balance pill.',
      humanFix: 'Put the 2 note weekly cap and 1 tap mute switch directly on the Follow card so regulars actually trust tapping Follow.',
      edgeRisk: 'One spammy blast causes users to mute the entire Neighborhoods tab.'
    }
  }
];

export const SELLER_STEPS = [
  {
    id: 'pos-idle',
    label: '1. Slow Rainy Afternoon',
    headline: 'Square POS | 2:15 PM Rainy Tuesday',
    sub: '14 cardamom buns left on the tray. 68 neighborhood regulars follow your shop.',
    draftMsg: 'Rainy afternoon tray: warm cardamom buns fresh out of the oven until 4:30 PM. Drop by and use your Local Cash.',
    cta: 'Preview 20 Second Note',
    critique: {
      aiDraftMistake: 'AI built a 5 tab campaign manager with A/B subject lines, audience segmentation queries, and UTM tracking fields.',
      keptFromAi: 'Simple count of local followers right beside the send panel.',
      humanFix: 'Collapsed the entire workflow into one plain note box right on the POS counter tablet. A solo baker between espresso pulls has 20 seconds, not an afternoon.',
      edgeRisk: 'Complex marketing suites fail corner shops because owners have flour on their hands.'
    }
  },
  {
    id: 'pos-send',
    label: '2. 20 Second Broadcast',
    headline: 'Ready to Notify 68 Local Regulars',
    sub: 'Reaches followers within 0.8 miles who opted into afternoon updates. 1 of 2 weekly notes used.',
    draftMsg: 'Rainy afternoon tray: warm cardamom buns fresh out of the oven until 4:30 PM. Drop by and use your Local Cash.',
    cta: 'Send Note From POS',
    critique: {
      aiDraftMistake: 'AI auto wrote pushy sales copy ("HURRY! 50% LIQUIDATION BEFORE CLOSING!").',
      keptFromAi: 'Distance radius preview chip.',
      humanFix: 'Kept the owner voice warm and honest, plus showed the weekly frequency cap so sellers know customers will not get spammed.',
      edgeRisk: 'Discounting language trains locals to wait for markdowns instead of paying full value.'
    }
  },
  {
    id: 'pos-result',
    label: '3. Foot Traffic Result',
    headline: '11 Regulars Stopped In Within 55 Minutes',
    sub: '11 buns sold + 8 lattes added ($118 register total). $11.80 pooled back into block Local Cash.',
    draftMsg: 'No commission fees paid to a delivery middleman. 4 visitors walked next door to Wax & Groove Records afterward.',
    cta: 'Back to Cash App View',
    critique: {
      aiDraftMistake: 'AI celebrated impressions and click through rates instead of actual register dollars and pastries saved from waste.',
      keptFromAi: 'Compact summary card inside the Square drawer.',
      humanFix: 'Measured real counter receipts and neighbor spill over, proving why local pooled cash beats 30% delivery app cuts.',
      edgeRisk: 'Small business owners care about cleared pastry trays and real bank deposits, never CTR charts.'
    }
  }
];

export const EDGE_CASES = [
  {
    id: 'none',
    label: 'Normal Flow',
    banner: ''
  },
  {
    id: 'barista',
    label: 'Edge Case: Busy Barista Line',
    banner: 'Stress Test Active: 7 people waiting behind you. Cash App pre loads the $4 Local Cash token before NFC tap so checkout stays under 3 seconds.'
  },
  {
    id: 'expired',
    label: 'Edge Case: Expired Reward Clarity',
    banner: 'Stress Test Active: $2 reward expired yesterday. Instead of a harsh red failure at checkout, UI explains cleanly in advance and preserves the active $4 bookstore balance.'
  },
  {
    id: 'optout',
    label: 'Edge Case: Opt Out Trust',
    banner: 'Stress Test Active: Shopper wants Local Cash without alerts. Follow stays active for earning while Rainy Day Alerts switch to Silent Mode in one tap.'
  }
];

export const CRITIQUE_COMPARISONS = [
  {
    id: 'c1',
    title: 'Exploration 01: Neighborhood Discovery Card',
    aiMockTitle: 'HOT DEALS NEAR YOU!! 40% OFF COFFEE',
    aiMockMeta: 'Sponsored | 04:12 LEFT | Claim Coupon Code',
    humanMockTitle: 'Cedar & Steam Roasters | 2 min walk',
    humanMockMeta: 'Use $4 Local Cash earned at Folio Books',
    kept: 'Vertical card proportion and single line walking time indicator.',
    cut: 'Removed countdown timers, loud discount starbursts, and sponsored slot labels that make a beloved neighborhood roaster look like a clearance bin.',
    why: 'Regulars support local shops out of pride and habit. Cheap coupon language cheapens the shop.'
  },
  {
    id: 'c2',
    title: 'Exploration 02: Square Seller Broadcast Composer',
    aiMockTitle: 'Campaign Builder: Step 1 of 5 (Select Segment)',
    aiMockMeta: 'UTM Builder | Funnel Goal | A/B Subject Variant',
    humanMockTitle: 'Quick Note to 68 Regulars (20 sec)',
    humanMockMeta: '1 of 2 weekly notes | Radius: 0.8 mi',
    kept: 'Clean single column tablet drawer that fits beside Square POS checkout.',
    cut: 'Deleted 4 wizard screens, marketing jargon, and complex audience filters.',
    why: 'If a solo barber or bakery owner cannot send an update between customers in 20 seconds, they will never open the feature twice.'
  },
  {
    id: 'c3',
    title: 'Exploration 03: Cross Shop Local Cash Ledger',
    aiMockTitle: 'Unlock Tier 4 Platinum Points (4,250 pts = $4.25)',
    aiMockMeta: 'Expires in 7 days | Min spend $25',
    humanMockTitle: '$4.25 Local Cash Ready on Your Block',
    humanMockMeta: 'Earned at Folio Books -> Spend at 6 nearby Square shops',
    kept: 'Clear visual link connecting where you earned the credit to where it works.',
    cut: 'Killed opaque points math (4,250 pts) and hidden spend minimums.',
    why: 'Real dollars build immediate trust; fake point currencies feel like a shell game.'
  }
];

export const BLOCK_TILES = [
  { id: 't0', kind: 'shop', name: 'Cedar & Steam', cat: 'Coffee', spend: 7 },
  { id: 't1', kind: 'park', name: 'Pocket Park', cat: 'Benches' },
  { id: 't2', kind: 'shop', name: 'Folio Books', cat: 'Bookstore', spend: 18 },
  { id: 't3', kind: 'shop', name: 'Wax & Groove', cat: 'Records', spend: 24 },
  { id: 't4', kind: 'chain', name: 'MegaChain Brew', cat: 'Chain Trap', spend: 8 },
  { id: 't5', kind: 'shop', name: 'Rye & Salt', cat: 'Bakery', spend: 9 },
  { id: 't6', kind: 'park', name: 'Crosswalk Plaza', cat: 'Walkway' },
  { id: 't7', kind: 'shop', name: 'Trim & Taper', cat: 'Barber', spend: 28 },
  { id: 't8', kind: 'shop', name: 'Sol Taco Window', cat: 'Tacos', spend: 13 },
  { id: 't9', kind: 'park', name: 'Community Mural', cat: 'Corner' },
  { id: 't10', kind: 'shop', name: 'Fern & Clay', cat: 'Plant Shop', spend: 16 },
  { id: 't11', kind: 'chain', name: '30% App Ghost Kitchen', cat: 'Chain Trap', spend: 19 },
  { id: 't12', kind: 'shop', name: 'Savannah Pie Co', cat: 'Sweets', spend: 8 },
  { id: 't13', kind: 'park', name: 'Bike Rack', cat: 'Transit' },
  { id: 't14', kind: 'shop', name: 'Savlanta Market', cat: 'Corner Grocer', spend: 14 }
];

export const REGULARS_SPOTS = [
  { id: 'r1', name: 'Cedar & Steam Coffee', type: 'local', cost: 6, mins: 10, bonus: 2, note: 'Barista drops $2 Local Cash for the bookstore next door.' },
  { id: 'r2', name: 'Wax & Groove Vinyl', type: 'local', cost: 12, mins: 15, bonus: 3, note: 'Owner hands you a neighborhood sleeve stamp + $3 Local Cash.' },
  { id: 'r3', name: 'Sol Taco Window', type: 'local', cost: 9, mins: 12, bonus: 2, note: 'Fresh salsa verde and $2 pooled back into the block.' },
  { id: 'r4', name: 'Folio Neighborhood Books', type: 'local', cost: 11, mins: 14, bonus: 3, note: 'Independent shop keeps 97% of your spend right on the street.' },
  { id: 'r5', name: 'MegaChain Coffee Drive Thru', type: 'chain', cost: 7, mins: 8, bonus: 0, note: 'Chain Trap! Corporate HQ pulls your dollars off the block.' },
  { id: 'r6', name: '30% Fee Delivery App Order', type: 'chain', cost: 14, mins: 10, bonus: 0, note: 'Chain Trap! Commission fees drain $4.20 straight out of the neighborhood.' }
];
