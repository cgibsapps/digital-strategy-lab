# Agency Client Ops & Delivery OS — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/agency-ops-os/` (Clean shortcut: `https://cgibsonlab.com/agency-ops`)
**Track:** Track 05 • Running Teams & Campaigns | **Modules Included:** 12

---

## 1. What This Workbench Is (Plain-English Overview)
Run an entire digital agency or in-house creative team from one command center: monitor account health, diagnose North Star roadblocks, balance pod capacity, manage 10 concurrent launches, and standardize handoffs and escalations.

Instead of asking visitors to click through 12 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Account and operations leaders burn hours hunting down disparate checklists for client risk, SME interviews, scope pushback, ticket routing, and vendor escalations.
- **How It Works:** Twelve battle-tested operational tools organized into three clean wings: Account Health & Comms, Capacity & Traffic Control, and Playbooks & Escalations.
- **Strategic Takeaway:** Captures 15 years of hands-on client delivery and team-ops judgment in a single executive operating system.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_agency-ops-os_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Active Account / Pod Context)
Click **Edit Context** to pin details across every tab:
- **Client / Initiative** (`e.g., Meridian Health Retainer`)
- **Pod / Owner** (`e.g., Core Digital Pod (4 FTE)`)
- **Current Bottleneck** (`e.g., Q4 site launch + scope creep`)
- Click **Copy Context Summary** to copy your pinned details + active module name to your clipboard.
- Click **Clear** to reset the strip.

### Module Navigation & Workflow Controls
1. Click any tab in the top module bar to switch tools instantly (the URL automatically updates to `?module=<slug>`).
2. Click **Copy Module Link** in the header to share a deep-link pointing straight to your currently active tab.
3. Click **Open Active Standalone** if you want the current module full-screen in its own browser tab.
4. Use the **Previous / Next** buttons beneath the workbench stage to step sequentially through the full workflow.

### All 12 Modules Inside This Workbench
| # | Module Tab | Group | Direct Deep-Link | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Account Radar** | `Account Health` | `/projects/agency-ops-os/?module=account-health-radar` | Score key client relationships across communication, results, and stakeholder changes to spot quiet churn risks months before renewal. |
| 2 | **NSM Roadblocks** | `Account Health` | `/projects/agency-ops-os/?module=nsm-roadblock-diagnostic` | Pinpoint whether a stalled metric is a traffic, messaging, conversion, or handoff bottleneck and draft a one-page leadership decision brief. |
| 3 | **Call Recaps** | `Account Health` | `/projects/agency-ops-os/?module=call-recap-formatter` | Turn rough meeting notes into a crisp client follow-up email with owners, due dates, and copy-pasteable Asana tasks in two minutes. |
| 4 | **SME Interviews** | `Account Health` | `/projects/agency-ops-os/?module=sme-interview-kit` | Get busy engineers, lawyers, or researchers to share great quotes in 15 minutes flat, plus polite review nudges that actually get replies. |
| 5 | **Ops Triage** | `Pod & Traffic` | `/projects/agency-ops-os/?module=ops-triage` | Visualize what happens when urgent requests pile onto a lean content team, and show clear trade-offs before burnout hits. |
| 6 | **4-Person Pod** | `Pod & Traffic` | `/projects/agency-ops-os/?module=digital-pod-planner` | Balance weekly hours across Design, Video, Social, and Fundraising, simulate breaking news spikes to make visible trade-offs, save locally, and copy a Senior Staff brief. |
| 7 | **Traffic Control** | `Pod & Traffic` | `/projects/agency-ops-os/?module=campaign-traffic-control` | Track your own live email queue (auto-saved locally in your browser) across five stages, catch audience-overlap send collisions early, export CSV, and copy a Teams/Jira standup. |
| 8 | **Zero-Drop Handoff** | `Pod & Traffic` | `/projects/agency-ops-os/?module=account-handoff-builder` | Package institutional knowledge, client quirks, logins, and active deadlines so team transitions feel effortless to the client. |
| 9 | **Scope Scripts** | `Playbooks & Escalations` | `/projects/agency-ops-os/?module=scope-tradeoff-scripts` | Clear, friendly wording for saying “yes, we can add that, here is what moves to next sprint” without sounding defensive. |
| 10 | **SOP Builder** | `Playbooks & Escalations` | `/projects/agency-ops-os/?module=agency-sop-builder` | Generate clean client handover guides, Git notes, and repeatable team SOPs so nothing lives only inside one person’s head. |
| 11 | **Support Router** | `Playbooks & Escalations` | `/projects/agency-ops-os/?module=agency-support-router` | Turn vague “the site looks weird” client emails into reproducible, developer-ready tickets routed to the right person. |
| 12 | **Vendor Escalation** | `Playbooks & Escalations` | `/projects/agency-ops-os/?module=vendor-escalation-packager` | Bundle URLs, reproduction steps, screenshots, and business impact into one crisp escalation note that gets outside dev vendors moving fast. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
