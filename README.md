# Digital Strategy Lab — Christian Gibson

**Live Portfolio:** [https://cgibsonlab.com](https://cgibsonlab.com)

An interactive sandbox of client-side and serverless prototypes built by **Christian Gibson** (Digital Content Director & Content Operations Leader, Washington, DC). Each tool models a real digital leadership challenge—spanning AI search readiness (AEO/GEO), multi-audience brand governance, content ops capacity math, WCAG-compliant civic storytelling, and open-data market intelligence.

---

## Live Interactive Tools

### Track 1: Editorial Strategy & Content Operations
| Tool | Live Demo | Focus & Tech |
| :--- | :--- | :--- |
| **AEO/GEO & Plain-Language Content Grader** | [Launch](/projects/aeo-grader/) · [Live](https://cgibsonlab.com/projects/aeo-grader/) | Client-side heuristics for AI search readiness, Flesch-Kincaid readability, and WCAG copy hygiene |
| **"Big Tent" Audience & Funnel Calibrator** | [Launch](/projects/big-tent-calibrator/) · [Live](https://cgibsonlab.com/projects/big-tent-calibrator/) | Modular ES matrix across 10 civic themes, 40 personas, and Web/Email/Social channels |
| **Content Ops Capacity & Triage Simulator** | [Launch](/projects/ops-triage/) · [Live](https://cgibsonlab.com/projects/ops-triage/) | Multi-division bandwidth math, Legal/WCAG review buffers, and executive triage briefs |

### Track 2: Civic & Conservation Storytelling
| Tool | Live Demo | Focus & Tech |
| :--- | :--- | :--- |
| **"PDF-to-Story" Interactive Briefing Toggle** | [Launch](/projects/pdf-to-story/) · [Live](https://cgibsonlab.com/projects/pdf-to-story/) | Static print PDF vs. interactive DC urban tree-canopy briefing with Chart.js & WCAG table parity |
| **"Local Wild" Citizen-Science Story Starter** | [Launch](/projects/local-wild/) · [Live](https://cgibsonlab.com/projects/local-wild/) | Live Zippopotam.us + iNaturalist API editorial kit generator with *Strategist Mode* funnel overlay |
| **Native vs. Invasive Field Guide & Swap Planner** | [Launch](/projects/native-field-guide/) · [Live](https://cgibsonlab.com/projects/native-field-guide/) | Nationwide U.S. ZIP ecoregion router, lookalike deck, 3-plant habitat builder & *Strategist Mode* |

### Track 3: Open-Data Product R&D
| Tool | Live Demo | Focus & Tech |
| :--- | :--- | :--- |
| **Indie Signal & Scout** | [Launch](/projects/indie-signal/) · [Live](https://cgibsonlab.com/projects/indie-signal/) | Cloudflare Pages Function (`/functions/api/music.js`) orchestrating MusicBrainz, ListenBrainz, Deezer & iTunes with 135+ label-imprint audits and logarithmic Nicheness scoring |

### Track 4: B2B Growth & Performance Strategy
| Tool | Live Demo | Focus & Tech |
| :--- | :--- | :--- |
| **B2B Content-to-Pipeline & LTV:CAC Modeler** | [Launch](/projects/ltv-cac-modeler/) · [Live](https://cgibsonlab.com/projects/ltv-cac-modeler/) | SaaS unit economics calculator (LTV:CAC, CAC payback, TOFU vs. BOFU mix) with Chart.js & WCAG table parity |
| **Share of SERP & AI Answer Surface Auditor** | [Launch](/projects/share-of-serp/) · [Live](https://cgibsonlab.com/projects/share-of-serp/) | Multi-surface Page 1 visibility audit (AI Overviews, Comparison, Directories, Reddit), CSV/JSON paste & Creative Brief generator |
| **Enterprise Account Health & Expansion Radar** | [Launch](/projects/account-health-radar/) · [Live](https://cgibsonlab.com/projects/account-health-radar/) | 6-account agency pod simulator tracking MRR retention (96% goal), CSAT, NSM pacing, Escalation Briefs & Expansion Playbooks |
| **B2B "Vanity Metrics to QBR Narrative" Translator** | [Launch](/projects/qbr-translator/) · [Live](https://cgibsonlab.com/projects/qbr-translator/) | Side-by-side raw GA4/SEMrush dump vs. Executive QBR narrative with Chart.js visuals & Bi-Weekly Slack Update generator |

---

## Architecture Standards
* **Zero build steps / zero paid API keys:** Pure HTML5, CSS3, native ES Modules (`js/main.js`, `data/`, `services/`, `components/`, `utils/`), and Cloudflare Pages Functions.
* **Embed-ready:** Every tool supports `?embed=true` for compact `<iframe>` embedding, plus deep-link parameters (`?strategist=true`, `?lens=scout&minNiche=25`).
* **Consistent executive framing:** Every project includes a Problem / How It Works / Leadership Takeaway triad, a 30-second plain-English walkthrough, and one-click clipboard export.

---

## Running Locally

Static tools only:
```bash
python3 -m http.server 8000