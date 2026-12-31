/**
 * Zillow Rentals Prototype Data (Lean 3 Module Senior PM Workbench)
 */
window.ZILLOW_RENTALS_DATA = {
  modules: [
    { id: 'dropoff-sim', number: '01', tag: 'Product Funnel Model', accent: '#006AFF',
      title: 'AI Rental Drop Off Simulator',
      summary: 'Side by side funnel comparing traditional search filters against conversational AI Mode, letting you toggle real renter friction points to estimate lift in tour requests and applications.',
      realWorldNote: 'Renters rarely quit because there are no apartments. They bounce over surprise monthly fees, vague pet rules, and unanswered leasing emails.' },
    { id: 'roadmap-scorer', number: '02', tag: 'Two Sided Marketplace', accent: '#0D4599',
      title: 'Two Sided Roadmap Tradeoff Scorer',
      summary: 'Scores competing Rentals features across Renter Conversion, Property Manager Adoption, Engineering Effort, and Revenue Impact with adjustable weights and a 2x2 priority plot.',
      realWorldNote: 'In a two sided marketplace, a feature renters love still stalls if it dumps extra manual steps onto leasing offices.' },
    { id: 'prd-builder', number: '03', tag: 'PM Spec Workflow', accent: '#111116',
      title: 'Problem to PRD Brief Builder',
      summary: 'Turns a raw renter pain point into a focused Zillow product brief (Customer Problem, Hypothesis, Success Metrics, Engineering/UX/Policy & Fair Housing Dependencies, v1 Cutline).',
      realWorldNote: 'Good product briefs stay honest about the v1 cutline and flag Fair Housing and property manager dependencies before sprint kickoff.' }
  ],
  frictions: [
    { id: 'hiddenFees', label: 'Hidden Monthly Junk Fees (Trash, Valet, Portal, Admin)', desc: 'Renters spot +$145/mo in unlisted mandatory fees right before clicking Apply.', tradDrop: 24, aiMitigation: 16 },
    { id: 'petRules', label: 'Ambiguous Pet Policies & Breed or Weight Traps', desc: 'Listings say "Pet Friendly" without mentioning weight caps or $500 deposits.', tradDrop: 18, aiMitigation: 14 },
    { id: 'slowReplies', label: 'Slow Landlord / Leasing Office Replies (Over 24 Hours)', desc: 'Tour requests go cold while renters already toured two other buildings.', tradDrop: 26, aiMitigation: 17 },
    { id: 'dupApps', label: 'Repeat $50 Application & Screening Fees Per Building', desc: 'Renters hesitate to apply widely when every building charges a fresh fee.', tradDrop: 16, aiMitigation: 11 }
  ],
  roadmapFeatures: [
    { id: 'ft-instant-tour', name: 'Instant Self Serve Tour Scheduling (Calendar Sync)', renterConv: 88, pmAdopt: 76, engEffort: 62, revenue: 84, note: 'Cuts 24 hour email tag by syncing straight into property management tour calendars.' },
    { id: 'ft-prescreen', name: 'Verified Reusable Pre Screen Badge', renterConv: 84, pmAdopt: 82, engEffort: 58, revenue: 86, note: 'Lets renters pay once and share verified readiness across multiple apartments.' },
    { id: 'ft-allin-price', name: 'AI All In True Monthly Cost Breakdown', renterConv: 79, pmAdopt: 54, engEffort: 42, revenue: 64, note: 'Big renter trust lift. Needs smart PM onboarding so transparent buildings get clear visibility.' },
    { id: 'ft-pm-copilot', name: 'AI Leasing Reply Co Pilot (Instant Policy Answers)', renterConv: 72, pmAdopt: 90, engEffort: 48, revenue: 75, note: 'Answers pet, parking, and move in questions in 10 seconds using verified Fair Housing safe templates.' },
    { id: 'ft-3d-staging', name: 'Generative 3D Furniture Virtual Staging', renterConv: 48, pmAdopt: 44, engEffort: 78, revenue: 38, note: 'Fun demo piece, though heavy engineering cost and smaller direct lease conversion lift than faster tours.' }
  ],
  prdPresets: [
    {
      id: 'prd-fees',
      name: 'Surprise Monthly Fees Killing Late Stage Applications',
      painPoint: 'Renters filter by "$2,200 max rent," spend 20 minutes picking an apartment, then close the tab on the application screen after finding $165/month in mandatory valet trash, amenity, and billing fees.',
      hypothesis: 'If Zillow Rentals displays an AI verified "Estimated All In Monthly Total" right on search cards and highlights transparent property managers, late stage application abandonment drops by at least 14%.',
      metrics: 'Primary: Tour to Submitted Application Conversion (+14%). Secondary: Renter Trust CSAT (+10 pts). Guardrail: Property Manager listing churn at or below 0.5% and Fair Housing parity across every metro.',
      dependencies: 'Engineering (fee parser pipeline + search filter index), UX (clear base rent versus all in toggle), Legal/Policy (state fee disclosure rules), Partner Ops (PMS feed mapping).',
      cutline: 'IN v1: Mandatory recurring monthly fees (trash, parking, pet rent, amenity) across top 15 metros. OUT of v1: Variable metered electric or water estimates and one time moving costs.'
    },
    {
      id: 'prd-tour-ghost',
      name: 'Tour Requests Going Unanswered for 24+ Hours',
      painPoint: 'Over 40% of renter tour requests wait more than a full day for a leasing office reply, sending high intent renters to tour rival buildings off platform.',
      hypothesis: 'If Zillow AI Mode gathers objective move in details (move date, lease length, pet count) and books directly into synced PM calendar slots, tour completion climbs +22%.',
      metrics: 'Primary: Confirmed Tour Rate within 2 Hours (+22%). Secondary: Lease Attribution Rate (+9%). Guardrail: No Fair Housing steering in conversational prompts; PM no show rate at or below 12%.',
      dependencies: 'Engineering (PMS calendar API connectors), AI Safety/Legal (Fair Housing prompt auditing), Design (2 tap mobile rescheduling), Sales/CS (PM calendar adoption playbook).',
      cutline: 'IN v1: Calendar sync for top 3 multifamily PMS partners plus SMS reminders. OUT of v1: Smart lock hardware integrations for independent landlords.'
    },
    {
      id: 'prd-pet-filter',
      name: 'Vague "Pet Friendly" Tags Causing Wasted Tours',
      painPoint: 'A renter with a 65 pound dog like Kaiba filters for "Dogs Allowed," books a Saturday tour, and learns at the leasing desk there is a 35 pound cap and $75 monthly pet rent.',
      hypothesis: 'If AI Mode extracts structured pet rules (weight cap, pet deposit, monthly pet rent, pet count) from listing copy and prompts landlords to confirm missing fields in 1 click, wasted tours drop 30%.',
      metrics: 'Primary: Qualified Tour to Application Rate for pet owners (+18%). Secondary: Listing completeness score (+25 pts). Guardrail: Clear distinction for legally protected assistance and service animals under Fair Housing rules.',
      dependencies: 'AI extraction pipeline, Legal/Fair Housing review (assistance animal notice), UX (structured pet chip), PM Portal (1 click verify prompt).',
      cutline: 'IN v1: Structured extraction plus PM confirmation for dogs and cats weight and fee rules. OUT of v1: Breed specific insurance database lookups.'
    }
  ],
  relatedLabTools: [
    { title: 'The Place Ledger (Housing & Cities)', description: 'My personal housing lab on cgibsonlab.com modeling sticker rent versus hidden costs, rent versus buy math, commutes, and city walkability.', url: '/projects/place-ledger/' },
    { title: 'Growth Strategy & Experimentation Workbench', description: 'Funnel diagnostics, North Star roadblocks, LTV:CAC math, and strategy pivot simulations built for product and growth teams.', url: '/projects/growth-strategy-workbench/' }
  ]
};
