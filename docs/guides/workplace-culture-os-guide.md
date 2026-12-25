# The Healthy Workplace OS — Detailed Workbench Guide & User Manual

**Live Workbench URL:** `/projects/workplace-culture-os/` (Clean redirect: `/workplace-os` | Curated Pack: `/healthy-workplace`)  
**Scope:** 12 Interactive Workplace Simulators across 4 Balanced Leadership Wings  
**Location in Lab:** Door 01 · Downtown (`For Workplaces & Teams`) → District 02: *Agency, People & Launch District*

---

## 1. What The Healthy Workplace OS Is (Plain-English Overview)

Most workplace advice articles boil down to vague slogans (*"communicate better," "boost morale," "build a great culture"*) that fall apart the second they hit a real office. **The Healthy Workplace OS** translates 12 universal workplace challenges—grounded in lived organizational breakdowns—into **12 playable browser simulators** that let leaders, hiring managers, and contributors *see* why teams break and *test* the low-drama operating habits that fix them.

Everything lives inside one unified, zero-login workbench organized into **4 Chapters (Wings) × 3 Modules** so it never feels like 12 scattered mini-apps:

* **Wing 01 · Clarity & Transitions:** `Signal Loss` (#1) · `The Rumor Vacuum` (#12) · `The Leadership Handover` (#3)
* **Wing 02 · Value, Growth & Motivation:** `The Invisible Work Ledger` (#2) · `The Glass Box Ladder` (#7) · `The Motivation Equalizer` (#8)
* **Wing 03 · Culture, Safety & Boundaries:** `The Flexibility Stress Test` (#4) · `Culture Drift` (#5) · `The Tolerance Tax` (#10)
* **Wing 04 · Systems, Tooling & Ramp:** `The Stack Friction Tax` (#6) · `Ownership Fog` (#9) · `Day One Without a Map` (#11)

---

## 2. Why It Works

1. **Diagnoses Structure Instead of Blaming People:** Every simulator exposes the structural root cause—gatekept context, the Competence Penalty, interim paralysis, middle-management layering, shelfware budgets, survival cliques, and solo-specialist onboarding—rather than lecturing staff to "try harder."
2. **Real Trade-Off Math Scaled to Your Org:** Switching your **Team Context** (8 to 120 staff, Lean vs. Funded budget, Hybrid vs. In-Office) dynamically recalculates avoided outsourcing, turnover costs, shelfware burn vs. denied raises, and silent inflation pay cuts across all 12 tools.
3. **Zero-Jargon Operating Habits Ready to Copy:** Every single simulator includes a collapsible **Steal the Operating Habit** drawer with copy-paste memos, charters, checklists, and 1:1 scripts—plus a 1-click **Export Playbook (.md)** button in the top workbench drawer.

---

## 3. How It Works Under the Hood

* **Zero Backend / 100% Client-Side Privacy:** Built with vanilla HTML, CSS, SVG, and JavaScript. Nothing you toggle or type leaves your browser.
* **Shared Runtime (`assets/workplace-os-shared.css` & `assets/workplace-os-shared.js`):** Handles `?embed=true` detection, warm editorial styling (`#faf8f5` paper / `#181715` ink / `#374999` track indigo), clipboard copy helpers, and cross-module `localStorage` persistence under `workplace_os_context_v1` and `wp_os_explored_v1`.
* **Live Workbench Shell Integration (`assets/lab-workbench.js`):** Uses `specialMode: "workplace-os"` to display a live `Team Context X/12` button in the top bar, broadcast team size and budget mode into all 12 keep-alive iframes via `postMessage`, and export a unified Markdown executive playbook.
* **Automatic Jargon Tooltips:** Every standalone page and workbench view loads `/assets/lab-jargon-tooltips.js` with 14 new workplace governance definitions (`DRI`, `RACI`, `COLA`, `Shelfware`, `Competence Penalty`, `Institutional Amnesia`, `Managing-Up Tax`, `Tolerance Tax`, `Party of One`, and more).

---

## 4. Step-by-Step Instructions Across All 12 Modules

### Wing 01 · Clarity & Transitions
1. **01 · Signal Loss (`/projects/signal-loss/`):** Pick any of the 4 real communication meltdowns (*Quiet Gatekeeper, Invisible Bench, Hallway Ambush, Decision Amnesia*), click **X-Ray Lens** (or any speech bubble) to expose *"What Actually Happens"* vs. *"The Structural Fix,"* and flip the 4 leadership switches (*Context Relay, Capability Ledger, Visible Front Door, Decision Receipt*) to watch avoidable waste and rework collapse.
2. **02 · The Rumor Vacuum (`/projects/rumor-vacuum/`):** Pick a real org shift, drag the **72-Hour Silence Clock** to watch hallway rumors multiply and focus hours burn, then open the 4 **Decision Window** lanes (*What Changed, Why Now, Fixed vs. Input, Exact Next Update*) and click **Copy Human Update Memo**.
3. **03 · The Leadership Handover (`/projects/leadership-handover/`):** Compare **Interim Drift**, **Day-One Bulldozer**, and **Steward Handover** presets—or customize all 6 checkpoints (including **The Middle-Management Layering Trap**) to watch the 6-person roster's retention and Managing-Up Tax react.

### Wing 02 · Value, Growth & Motivation
4. **04 · The Invisible Work Ledger (`/projects/invisible-work-ledger/`):** Pick an exhibit (including *The Flagship Campaign Redesign* and *The Begging Tax*), drag the **Craft X-Ray** slider to reveal hidden judgment beneath "simple tech fixes," scrub the **12-Month Amnesia Clock**, and toggle between **Lean ($0 Payroll)** and **Funded Org** modes to mix real structural appreciation currencies.
5. **05 · The Glass Box Ladder (`/projects/glass-box-ladder/`):** Adjust starting salary, years without a raise/COLA (default `2.5 years`), and inflation rate to graph real purchasing power loss against replacement-hire market cost; then pitch 4 unconventional staff ideas under **Black Box** vs. **Glass Box** leadership modes.
6. **06 · The Motivation Equalizer (`/projects/motivation-equalizer/`):** Switch across 5 mislabeled team profiles, fire blanket morale boosters (*Pizza Friday, Mandatory Fun, "Try Harder" Pep Talk*) to watch distortion spike, clear the **Baseline Fairness Gate** (`Fair Pay & Respect ≥ 55%`), and click **Ask, Don't Guess** to reveal and match each person's real 6-channel curve.

### Wing 03 · Culture, Safety & Boundaries
7. **07 · The Flexibility Stress Test (`/projects/flexibility-stress-test/`):** Load presets (*Commute-to-Zoom Trap*, *Camp & Code Split*, *High-Output Sprint*) or click weekdays to cycle *Physical Anchor / Deep Craft / Virtual Sync*; toggle **Clarity Mode**, **Presence Policy**, **One-Way Commute**, and **5:00 PM Clock-Hold** to compare output vs. performative theater.
8. **08 · Culture Drift (`/projects/culture-drift/`):** Inspect the interactive office floorplan, toggle the **Exec Office Door**, trigger 4 top-down breakdowns (*Joy Policing, "Try Harder" Deflection, Mission Hypocrisy, Survival Siloing*), click **Connect Two Cliques** for the cross-pod reality check, and flip 4 Adult Leadership Standards.
9. **09 · The Tolerance Tax (`/projects/tolerance-tax/`):** Select from 4 mistreatment cases (including *Entrenched Leadership Clique* and *Protected High-Producer*), scrub 1–12 months of excused behavior to see the true financial/attrition tax, and compare **Performative Policy** against **Real Zero-Tolerance** reporting safety.

### Wing 04 · Systems, Tooling & Ramp
10. **10 · The Stack Friction Tax (`/projects/stack-friction-tax/`):** Drag utilization sliders across a `$140K` software & contractor ledger to compare idle burn against the cost of 4% team raises, test the 3-way **Locked-Keys Drupal Trap** fork (*Stranded* vs. *Advocate for Tiered Keys* vs. *Pivot to Strategy & Stack Lead*), and activate 3 practitioner-led governance switches.
11. **11 · Ownership Fog (`/projects/ownership-fog/`):** Choose among 3 cross-functional relay failures (*Ad-Hoc Ambush, Spreadsheet Mirage, Contractor Collision*) and toggle **Single-Threaded DRI**, **Visible Front-Door Intake**, **Weekly Risk Board**, and **Decision Receipt** to eliminate rework and blame.
12. **12 · Day One Without a Map (`/projects/day-one-without-map/`):** Select a solo niche hire (*First Web Developer in Non-Tech Dept, Solo Strategist, First Data Lead*), inspect the **Craft vs. Org Map** split, walk all 5 Week-1 tripwires, and toggle the 4 non-technical manager onboarding blueprints.

---

## 5. Key Jargon Decoded

* **DRI (Directly Responsible Individual):** One named person who owns final follow-through so shared projects don't drift into "nobody owns it."
* **COLA (Cost-of-Living Adjustment):** Baseline annual inflation adjustment preventing flat paychecks from losing real buying power.
* **Shelfware:** Paid enterprise software sitting largely unused because nobody was trained, assigned, or given permissions to operate it.
* **Competence Penalty:** When fast, seasoned craft is misread by non-technical leaders as "easy work."
* **Institutional Amnesia:** When major proactive wins get absorbed into the baseline within a year and forgotten during comp reviews.
* **Managing-Up Tax:** Weekly hours lost by senior veterans forced to train newly hired middle managers who lack domain context.
* **Party of One:** A niche specialist whose manager cannot teach their technical craft—making access keys, political context, and a co-authored 30-60-90 charter essential.
