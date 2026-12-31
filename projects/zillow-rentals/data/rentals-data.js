/**
 * Zillow Rentals — Renter-to-Lease AI Prototype Data (Lean 3-Module Senior PM Workbench)
 */
window.ZILLOW_RENTALS_DATA = {
  modules: [
    { id: 'dropoff-sim', number: '01', tag: 'Product Funnel Model', accent: '#006AFF',
      title: 'AI Rental Drop-Off Simulator',
      summary: 'Side-by-side funnel comparing traditional search filters vs. conversational AI Mode search, toggling real renter friction points to estimate lift in tours and applications.',
      realWorldNote: 'Renters rarely abandon because there are zero apartments—they bounce over hidden junk fees, vague pet rules, and unanswered inquiry emails.' },
    { id: 'roadmap-scorer', number: '02', tag: 'Two-Sided Marketplace', accent: '#0D4599',
      title: 'Two-Sided Roadmap Trade-Off Scorer',
      summary: 'Scores competing Rentals features across Renter Conversion, Property Manager Adoption, Engineering Effort, and Revenue Impact—with live weights and a 2x2 priority map.',
      realWorldNote: 'In a two-sided marketplace, a feature that delights renters can still stall if it creates extra manual work for leasing offices.' },
    { id: 'prd-builder', number: '03', tag: 'PM Spec Workflow', accent: '#111116',
      title: 'Problem-to-PRD Brief Builder',
      summary: 'Turns a raw renter pain point into a crisp Zillow-ready product brief (Customer Problem, Hypothesis, Success Metrics, Eng/UX/Policy & Fair Housing Dependencies, v1 Cutline).',
      realWorldNote: 'Great PM briefs stay honest about the v1 cutline and call out Fair Housing & property-manager dependencies before sprint kickoff.' }
  ],
  frictions: [
    { id: 'hiddenFees', label: 'Hidden Monthly Junk Fees (Trash, Valet, Portal, Admin)', desc: 'Renters discover +$145/mo in unlisted fees right before clicking Apply.', tradDrop: 24, aiMitigation: 16 },
    { id: 'petRules', label: 'Ambiguous Pet Policies & Breed/Weight Traps', desc: 'Listings say "Pet Friendly" without disclosing weight caps or $500 deposits.', tradDrop: 18, aiMitigation: 14 },
    { id: 'slowReplies', label: 'Slow Landlord / Leasing Office Replies (>24 Hours)', desc: 'Tour requests go cold while renters already toured two rival buildings.', tradDrop: 26, aiMitigation: 17 },
    { id: 'dupApps', label: 'Repeat $50 Application & Screening Fees Per Building', desc: 'Renters hesitate to apply widely when every building asks for a new fee.', tradDrop: 16, aiMitigation: 11 }
  ],
  roadmapFeatures: [
    { id: 'ft-instant-tour', name: 'Instant Self-Serve Tour Scheduling (Calendar Sync)', renterConv: 88, pmAdopt: 76, engEffort: 62, revenue: 84, note: 'Eliminates 24h email tag by syncing directly with property-management tour calendars.' },
    { id: 'ft-prescreen', name: 'Verified Reusable Pre-Screen Badge', renterConv: 84, pmAdopt: 82, engEffort: 58, revenue: 86, note: 'Lets renters pay once and send trusted income/background readiness across multiple units.' },
    { id: 'ft-allin-price', name: 'AI All-In True Monthly Cost Breakdown', renterConv: 79, pmAdopt: 54, engEffort: 42, revenue: 64, note: 'High renter trust lift; needs thoughtful PM onboarding so transparent buildings get ranked fairly.' },
    { id: 'ft-pm-copilot', name: 'AI Leasing Reply Co-Pilot (Instant Policy Answers)', renterConv: 72, pmAdopt: 90, engEffort: 48, revenue: 75, note: 'Answers pet, parking, and move-in questions in 10 seconds using verified Fair Housing-safe templates.' },
    { id: 'ft-3d-staging', name: 'Generative 3D Furniture Virtual Staging', renterConv: 48, pmAdopt: 44, engEffort: 78, revenue: 38, note: 'Fun demo appeal, but high engineering cost and lower direct lease-conversion impact than tour speed.' }
  ],
  prdPresets: [
    {
      id: 'prd-fees',
      name: 'Surprise Monthly Fees Killing Late-Stage Applications',
      painPoint: 'Renters filter by "$2,200 max rent," spend 20 minutes picking an apartment, then abandon on the application screen after discovering $165/month in mandatory valet trash, amenity, and utility-admin fees.',
      hypothesis: 'If Zillow Rentals surfaces an AI-verified "Estimated All-In Monthly Total" directly on search cards and rewards transparent property managers with higher badge visibility, late-stage application abandonment will drop by >=14%.',
      metrics: 'Primary: Tour-to-Submitted-Application Conversion (+14%). Secondary: Renter Trust CSAT (+10 pts). Guardrail: Property Manager listing churn <= 0.5% & Fair Housing parity across all metros.',
      dependencies: 'Engineering (fee-parser pipeline + search filter index), UX (clear base rent vs. all-in toggle), Legal/Policy (state fee-disclosure compliance), Partner Ops (PMS feed mapping).',
      cutline: 'IN v1: Mandatory recurring monthly fees (trash, parking, pet rent, amenity) across top 15 metros. OUT of v1: Variable metered electricity/water estimates and one-time moving-truck costs.'
    },
    {
      id: 'prd-tour-ghost',
      name: 'Tour Requests Going Unanswered for 24+ Hours',
      painPoint: 'Over 40% of renter tour messages wait more than a full day for a leasing-office response—causing high-intent renters to leave Zillow and lease elsewhere.',
      hypothesis: 'If Zillow AI Mode qualifies key objective move-in criteria (move date, lease length, pet count) and books directly into synced PM time slots, tour completion rates will jump +22%.',
      metrics: 'Primary: Confirmed Tour Rate within 2 Hours (+22%). Secondary: Lease Attribution Rate (+9%). Guardrail: Zero Fair Housing steering in conversational prompts; PM no-show rate <= 12%.',
      dependencies: 'Engineering (PMS calendar API connectors), AI Safety/Legal (strict Fair Housing prompt auditing), Design (2-tap mobile rescheduling), Sales/CS (PM calendar adoption playbook).',
      cutline: 'IN v1: Calendar sync for top 3 multifamily PMS partners + SMS reminders. OUT of v1: Smart-lock self-guided hardware integrations for independent single-family landlords.'
    },
    {
      id: 'prd-pet-filter',
      name: 'Vague "Pet Friendly" Tags Causing Wasted Tours',
      painPoint: 'Renters with a 65-lb golden retriever filter for "Dogs Allowed," book a tour, and find out on-site there is a 35-lb weight limit and $75/month pet rent.',
      hypothesis: 'If conversational AI Mode extracts structured pet rules (weight cap, pet deposit, monthly pet rent, count limit) from listing descriptions and prompts landlords to confirm missing fields in 1 click, wasted tours drop by 30%.',
      metrics: 'Primary: Qualified Tour-to-Application Rate for pet-owning renters (+18%). Secondary: Listing completeness score (+25 pts). Guardrail: Clear distinction for legally protected assistance/service animals (Fair Housing exempt from pet fees).',
      dependencies: 'AI/NLP extraction pipeline, Legal/Fair Housing review (assistance-animal disclaimer), UX (structured pet summary chip), PM Portal (1-click verify prompt).',
      cutline: 'IN v1: Structured extraction + PM confirmation for dogs/cats weight & fee rules. OUT of v1: Breed-specific insurance database lookups.'
    }
  ],
  relatedLabTools: [
    { title: 'The Place Ledger (10-Module Housing & Urbanism Suite)', description: 'My personal housing lab on cgibsonlab.com modeling sticker rent vs. hidden costs, rent-vs-buy math, commute time, and city livability.', url: '/projects/place-ledger/' },
    { title: 'Growth Strategy & Experimentation Workbench', description: 'Funnel diagnostics, North Star roadblocks, LTV:CAC modeling, and strategy pivot simulations built for product & growth teams.', url: '/projects/growth-strategy-workbench/' }
  ]
};
