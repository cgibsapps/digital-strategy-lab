# NPR Network Philanthropy Station Portal — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Teams, Campaigns & Mission Operations (`teams-campaigns`)  
**Category Tag:** Public Media • Federated Network Ops • 6-Module Workbench  
**Dedicated NPR Showcase Homepage:** `https://cgibsonlab.com/npr/`  
**Live Interactive Portal:** `https://cgibsonlab.com/projects/npr-network-portal/`  
**Curated Lab Job Pack:** `https://cgibsonlab.com/?pack=npr`  
**Plain-English Tooltips:** Enabled automatically via `/assets/lab-jargon-tooltips.js` and `/assets/lab-jargon-tooltips.css`.

---

## 1. What This Project Is (Plain-English Overview)

The **NPR Network Philanthropy Station Portal** is a 6-module interactive workbench built to show how a Senior Manager serves the largest share of the NPR Network—**Collaboration, Music, and Membership Tier stations**—without sacrificing local station trust.

* **What problem it solves:** Serving hundreds of independent member stations at scale is impossible via ad-hoc one-to-one calls, yet pure automation breaks down the moment a local station feels ignored, fears donor poaching, or misses a revenue-distribution deadline.
* **Who it helps:** NPR Network Philanthropy leadership, Development Leads at small-to-mid-sized public radio stations, volunteer Advisory Council co-chairs, and cross-functional NPR teams (Digital Fundraising, Audio Promos, Communications, Audience Revenue, and Member Partnership).
* **The core "aha" moment:** Opening the **Tech vs. 1:1 Decision Gate** on `/npr/` or toggling a single station checkbox in **Module 01 (Readiness Radar)** immediately shows the boundary between smart systems (self-serve guides, cohorts, automated 60-day checks, transparent scoring rubrics) and irreplaceable human judgment (21-day revenue-distribution saves, affirmative major-donor consent, and Director-ready contested-case packets).

---

## 2. Why It Works (Real-World Friction, Logic & Guardrails)

* **Federated Autonomy Over Mandates:** Member stations are locally owned community or university organizations, not branch offices. Every message template, rubric, and checklist is written in warm, non-defensive plain English.
* **Surfacing Unlisted Friction:** Beyond the FY27 Q2–Q3 job description milestones, each module anticipates a real operational snag that rarely appears in a JD:
  1. *Small-shop capacity blindness* (2-person shops need IT/finance handoff tickets, not longer memos).
  2. *Local PDF version drift* (FY27 verification stamps keep stations off outdated rules).
  3. *The "missed the memo" cliff* (new Dev Leads inheriting half-finished setups get a judgment-free Recovery Track).
  4. *VIP access politics* (an open HQ Tour score turns scarcity into shared stewardship).
  5. *Fear of national poaching* (a hard-locked Affirmative Consent Gate blocks outreach until documented station yes).
  6. *Loudest-room bias* (pairing Advisory Council notes with anonymized inbox signals protects quiet Music & Membership voices).
* **Honest Guardrails:** All 8 station profiles (`WBLU-FM`, `KSND-FM`, `WGRD-FM`, `KPLN-FM`, `WBAY-FM`, `KCAS-FM`, `WPTC-FM`, `KRIO-FM`) are clearly labeled illustrative synthetic archetypes. Zero proprietary NPR or donor data is used.

---

## 3. How It Works Under the Hood

* **Dedicated Showcase Page (`/npr/index.html`):** Standalone editorial landing page displaying the personal mission note, live interactive Tech vs. 1:1 Decision Gate, and all 6 module cards with direct deep-links.
* **Modular Portal Architecture (`/projects/npr-network-portal/`):**
  * `index.html` — Attached tab-rail workbench shell, breadcrumb links to `/` and `/npr/`, and a skippable 3-slide first-visit tour (`?tour=1`).
  * `styles.css` — Shared responsive editorial CSS (Fraunces + Plus Jakarta Sans, warm paper `#FAF8F4`, NPR-inspired restrained red/cobalt/sage accents, print-ready 1-page Director memo formatting).
  * `data/portal-data.js` — Cleanly separated station archetypes, repository library, inbox macros, 30-60-90 tracks, internal SLAs, HQ tour queue, consent cases, Advisory Council themes, and glossary terms.
  * `js/engine.js` — Pure calculation and text-generation functions (`evaluateStation`, `estimateMatchingLift`, `scoreHqTour`, `evaluateConsentGate`, `formatDirectorBrief`, `renderMacro`, `buildCouncilAgenda`).
  * `js/app.js` — Stateful interactive UI controller syncing active modules to `?module=<id>` URL parameters and saving edits locally in `localStorage` (`cgibsonlab_npr_portal_state_v1`) with 1-click reset.
* **Privacy:** 100% client-side on Cloudflare Pages. Nothing is sent to any external server.

---

## 4. Step-by-Step Instructions for Every Module & Element

### NPR-Specific Homepage (`/npr/`)
1. **Test the Tech vs. 1:1 Decision Gate:** Click any of the 6 realistic station moments on the left to see the routing verdict, rationale, human escalation boundary, and a button jumping straight to the matching module.
2. **Browse All 6 Modules:** Scan each module card's FY27 deliverables and "Unlisted Friction" box, then click **Open [Module] →** to deep-link straight into that tab.

### Module 01 · Readiness Radar (`?module=readiness`)
1. **Filter the Station Table:** Use the tier pills (*All, Collaboration, Music, Membership*), routing dropdown (*1:1 Human Call Needed, Automated Nudge, On Track*), or call-letter search bar.
2. **Toggle Checklists Live:** Click any station row, then check or uncheck `NPR+`, `Streamline`, `Basic Donor Data Matching`, or `Tier Briefed` in the right panel to watch the readiness score, network revenue at risk, and routing verdict recalculate immediately.
3. **Copy a Tailored Outreach Draft:** Click **Copy Draft** to copy a ready-to-send 21-day save call email or a zero-pressure voluntary Data Matching note.
4. **Run the Lift Estimator:** Move the Active Donors and Average Gift sliders (and pick a tier) to demonstrate why voluntary Basic Donor Data Matching pays off without risking local renewals.

### Module 02 · Resource Hub & Inbox (`?module=resources`)
1. **Filter by Station Task:** Click *Claim a Benefit*, *NPR+ & Streamline*, *Donor Guidelines*, or *Something Isn't Working* to inspect FY27 verification badges and Month-1 station open rates.
2. **Build & Log Inbox Macros:** Pick an incoming station question, customize the station call letters and Development Lead name, review the Tech vs. 1:1 verdict, click **Copy Reply**, or click **+ Log Repeat Ticket** to watch the system trigger a newsletter/Office Hours promotion alert once a question hits 15+ repeats.

### Module 03 · Cohort Launchpad (`?module=onboarding`)
1. **Switch Cohort Tracks:** Click *Collaboration Tier Lead*, *Music Tier Lead*, *Membership Tier Lead*, or *Inherited-Mess Recovery* and check off 30-60-90 tasks to update the live completion bar.
2. **Manage Q2 Cadence:** Review monthly newsletters, office hours, and peer roundtables, or click **+ Add Trending Inbox Topic** to promote repeat station questions onto the live Office Hours calendar.
3. **Track Internal SLAs:** Click any status badge (*On Track → Needs Nudge → At Risk*) on Digital Fundraising, Audio Promos, Communications, or Member Partnership deliverables, and click **Copy Ping** to copy a constructive accountability check-in.

### Module 04 · HQ Tour Scorer (`?module=tours`)
1. **Score a Request:** Edit Station, Tier, Prospect Label, Collaborative Project Value ($), Cultivation Stage, Host Availability, and Business Rationale to watch the 100-point rubric recalculate live (*Priority Fast-Track*, *Standard Queue*, or *Graceful Alternative*).
2. **Preserve Relationships & Log Outcomes:** Click **Copy Fair Station Reply** for a transparent, non-defensive email draft, or click **+ Save Request to Tour Queue** to log it into the 30/90-day post-tour solicitation tracker below.

### Module 05 · Consent & Case Briefs (`?module=consent`)
1. **Test the Affirmative Consent Lock:** Switch between the 3 realistic donor-match scenarios. Toggle the 4 required trust gates to see the top banner switch between **OUTREACH LOCKED** and **CONSENT CLEARED**.
2. **Build a 1-Page Director Packet:** Edit *Verified Giving History*, *Station's Position*, or *Donor Signal* live—the formatted Director Escalation Brief updates in real time. Click **Copy Packet** or **Print 1-Pager** for a clean interview leave-behind.

### Module 06 · Council & Pulse (`?module=council`)
1. **Spot Loudest-Room Blind Spots:** Compare Advisory Council mentions against quiet-station inbox tickets. Check or uncheck themes to update the **60-Minute Co-Chair Agenda** live, customize co-chair names/dates, and click **Copy 60-Min Agenda**.
2. **Log CRM Continuity:** Enter a station, tier/mode, and plain-English interaction note and submit **+ Log to CRM Feed** to record cross-departmental history.

---

## 5. Key Jargon Decoded

* **Basic Donor Data Matching:** A secure check comparing a station's donor list with NPR's records to find shared supporters—optional for revenue distribution, high upside when paired with station consent.
* **NPR+:** Member-benefit podcast bundle (sponsor-free feeds and bonus episodes) required for eligible Collaboration and Music stations seeking FY27 Q3 revenue distributions.
* **Streamline:** Unified digital donation platform required alongside NPR+ for eligible Collaboration and Music stations to receive an NPR Network revenue distribution.
* **Affirmative Consent:** An explicit documented "yes" from a local station before NPR acts on a matched mid/major donor—silence never counts as approval.
* **Contested Case:** A donor overlap disagreement prepared factually by the Senior Manager (facts, station position, options) for the Director of Network Philanthropy to adjudicate.
* **Federated Network:** Independent, locally owned public radio stations collaborating with NPR—requiring influence, transparency, and trust rather than top-down directives.
* **SLA (Service Level Agreement):** Clear internal delivery promise (such as a 21-day audio promo lead cushion) so small station teams can actually use coordinated fundraising assets.
