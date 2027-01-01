export const ONBOARDING_BLOCKERS = [
  { id: 'sync', label: 'Fix Slow Shopify Store Sync (guided OAuth + instant test SKU)', storeLift: 16, importLift: 6, firstSaleLift: 4, retentionLift: 2 },
  { id: 'margin', label: 'Show Real Unit Margin Math (COGS + shipping + fees before import)', storeLift: 2, importLift: 12, firstSaleLift: 8, retentionLift: 9 },
  { id: 'sla', label: 'Expose Verified US Warehouse Delivery Badges on Catalog Cards', storeLift: 1, importLift: 8, firstSaleLift: 7, retentionLift: 11 },
  { id: 'sample', label: '1 Click Sample Order Preview Before Spending Ad Dollars', storeLift: 0, importLift: 4, firstSaleLift: 5, retentionLift: 7 }
];

export const FEATURE_BETS = [
  {
    id: 'f1',
    name: '1 Click Winning Margin Checker',
    short: 'Margin Guard',
    activation: 9,
    retention: 9,
    effort: 3,
    hypothesis: 'If new merchants see true net profit (after COGS, shipping, payment fees, and realistic ad CPA) directly on the import modal, fewer sellers launch unprofitable stores and 30 day retention climbs.',
    primaryMetric: 'Day 7 First Order Activation Rate + 30 Day Merchant Retention',
    guardrail: 'Product import completion rate stays above 62%; modal load time stays under 300ms.',
    killCriteria: 'Kill or redesign if fewer than 18% of active importers interact with the margin inputs after 14 days or if import volume drops more than 12%.'
  },
  {
    id: 'f2',
    name: 'Supplier SLA Risk Badge',
    short: 'SLA Badge',
    activation: 7,
    retention: 10,
    effort: 4,
    hypothesis: 'Surfacing live 14 day rolling supplier fulfillment speed prevents rookies from picking 19 day overseas SKUs that trigger chargebacks.',
    primaryMetric: '30 Day Merchant Retention & Support Ticket Drop',
    guardrail: 'Catalog browsing conversion stays flat or improves.',
    killCriteria: 'Kill if dispute and refund rates on badged orders show less than 8% improvement over 30 days.'
  },
  {
    id: 'f3',
    name: 'AI Product Description Rewriter',
    short: 'AI Copywriter',
    activation: 6,
    retention: 4,
    effort: 2,
    hypothesis: 'Removing blank page friction helps first time sellers publish cleaner product pages faster, lifting Day 3 store launch velocity.',
    primaryMetric: 'Time From Signup to First Published Product',
    guardrail: 'No spike in unverified medical or trademark claims inside generated copy.',
    killCriteria: 'Park if store launch rate improves without moving Day 7 First Order Activation.'
  },
  {
    id: 'f4',
    name: 'Auto Refund Margin Guard Alerts',
    short: 'Refund Guard',
    activation: 4,
    retention: 8,
    effort: 5,
    hypothesis: 'Alerting merchants when refund rates cross 6% on a specific SKU saves ad spend before a store shuts down.',
    primaryMetric: '60 Day Active Store Survival Rate',
    guardrail: 'Alert unsubscribe rate under 5%.',
    killCriteria: 'Kill if merchants dismiss more than 75% of alerts without pausing the SKU.'
  },
  {
    id: 'f5',
    name: 'Smart Bundle Suggester',
    short: 'Bundle AI',
    activation: 5,
    retention: 6,
    effort: 6,
    hypothesis: 'Pairing complementary catalog SKUs lifts average order value enough to cover rising Meta and TikTok acquisition costs.',
    primaryMetric: 'Average Order Value on First 10 Orders',
    guardrail: 'Checkout completion rate does not drop.',
    killCriteria: 'Park for v2 until core activation leaks close.'
  }
];

export const GADGETS = [
  { id: 'g1', name: 'Sunset Posture Desk Lamp', retail: 39.99, cogs: 9.40, shipFast: 6.20, shipSlow: 3.10 },
  { id: 'g2', name: 'Portable Espresso Frother', retail: 34.99, cogs: 7.80, shipFast: 5.80, shipSlow: 2.90 },
  { id: 'g3', name: 'Magnetic Gym Sling Pouch', retail: 44.99, cogs: 11.20, shipFast: 6.40, shipSlow: 3.40 }
];

export const ROAST_FIXES = [
  { id: 'r1', mistake: 'Remove fake "ONLY 2 LEFT! 00:47 TIMER" red flash banner', trustBoost: 18 },
  { id: 'r2', mistake: 'Swap blurry watermarked factory stock photo for a sharp lifestyle image', trustBoost: 16 },
  { id: 'r3', mistake: 'Move honest "Ships from US Warehouse in 4 to 6 Days" above Buy button', trustBoost: 19 },
  { id: 'r4', mistake: 'Rewrite ALL CAPS keyword stuffed title into a calm 5 word product name', trustBoost: 11 },
  { id: 'r5', mistake: 'Show real return policy and Savlanta support email clearly in footer', trustBoost: 10 }
];
