# Zillow Corporate Affairs — Comms Impact & Signal Workbench (Plain-English Guide)

## 1. What the Project Is (Plain-English Overview)
The **Comms Impact & Signal Workbench** (`/zillow-comms` and `/projects/zillow-comms/`) is a 6-tool executive measurement hub built to translate messy earned media, owned content, social threads, events, and SEO/AEO/GEO signals into clear **"Scale, Adjust, or Stop"** calls.

* **Who it helps:** Corporate Affairs executives and channel leads who want clean allocation calls—and the Insights Desk strategist who builds pre-launch KPI plans, scores messy media clips, tracks AI search visibility, and drafts Monday leadership memos responsibly.
* **The 30-Second "Aha" Moment:** Click **Run the Vanity Trap Demo** in **Tool 02**. A viral social thread with **1.4M impressions** but only **4% message pull-through** is placed right next to a housing-research release with **42K reads**, **76% Tier-1 journalist pickup**, and **+15% AEO citation share**. Watch the matrix automatically recommend **Scale the Research / Reframe the Social Hook**.

## 2. Why It Works
* **Blocks Vanity Metrics Upfront:** Measurement fails when teams argue about impressions after a launch finishes. Tool 01 hard-blocks pure vanity KPIs before launch day.
* **Modern Search Defense (SEO + AEO/GEO):** Ranking #2 in Google is not enough if AI answer engines quote outdated 2024 Reddit threads instead of Zillow's official plain-English explanations.
* **Responsible AI Fluency:** Tool 06 proves that AI accelerates clustering and weekly synthesis, while explicit **`Human Judgment Required`** callouts catch sarcasm, legal nuance, and rumor-amplification traps.

## 3. How It Works Under the Hood
* `zillow-comms/index.html` — Unlisted Corporate Affairs overview page (`noindex, nofollow`) with Christian's personal note, AI fluency framing, signal decision examples, and links to both desk-break activities.
* `projects/zillow-comms/index.html` + `data/comms-data.js` + `js/app.js` — Client-side 6-tool workbench persisting state in `localStorage` (`cgibsonlab_zillow_comms_v1`).
* **Desk-Break Activities:** `/projects/zillow-gone-wild-or-crisis/` (6-card, 10-second triage game) and `/projects/narrative-prism/` (4-audience housing stat translator).

## 4. Step-by-Step Instructions for Every Tool & Control
1. **View Switcher (Tabs 01–02):** Flip between **Insights Desk View** (scoring controls, vanity-metric locks, weighting sliders) and **Executive / Channel Lead View** (clean 1-page briefs and verdict cards).
2. **Tool 01 — Pre-Launch Measurement Plan Builder:** Pick one of 3 Zillow launches (*AI Mode*, *Q3 Affordability*, *Preferred Trust*), select up to 3 Outcome KPIs, test clicking a blocked vanity metric (*Raw Social Impressions*) to see the guardrail fire, and click **Copy Brief**.
3. **Tool 02 — "Scale / Adjust / Stop" Decision Matrix:** Click **Run the Vanity Trap Demo**, then drag the **Message Pull-Through**, **Tier-1 + AEO Share**, and **Raw Impressions** sliders in Insights Desk View to see how changing weights reorders budget calls live.
4. **Tool 03 — Message Pull-Through & Signal Scorer:** Filter mock coverage clips by channel or use **Score a New Coverage Clip** on the right to see Outlet Tier, Pull-Through, and Reputation Risk roll into one 0–100 composite score.
5. **Tool 04 — SEO / AEO / GEO Narrative Visibility Tracker:** Click any core housing query (e.g., *"how Zillow Preferred works"*) to compare Google Search rank vs. AI Answer Engine citation share and copy the **Narrative Action Brief**.
6. **Tool 05 — Reactive Moment Triage Calculator:** Pick a breaking-news preset (Fed rate drop, FTC/policy headline, viral meme, Zestimate tax rumor) or move the **Velocity / Exposure / Relevance** sliders to generate a copyable escalation alert (*Monitor Only*, *Targeted Statement*, or *Cross-Functional Alignment*).
7. **Tool 06 — AI Weekly Pulse Synthesizer:** Check/uncheck mock Earned Clips, GA4/GSC, and Social Listening feeds to assemble a Monday Leadership Memo with yellow **`Human Judgment Required`** flags highlighted above the copyable brief.

## 5. Key Jargon Decoded
* **Message Pull-Through:** How often coverage actually repeats your core point accurately—not just mentions your brand.
* **Vanity Metrics:** Big numbers (raw impressions, emoji reactions) that look impressive in slides without shifting trust or behavior.
* **SEO / AEO / GEO:** Search Engine, Answer Engine, and Generative Engine Optimization—making sure both Google and AI assistants cite accurate, current facts.
* **GA4 / GSC:** Google Analytics 4 (engagement/funnel behavior) and Google Search Console (exact queries people search).
* **Earned Media:** Unpaid news coverage and journalist interviews earned through credible research or news value.
