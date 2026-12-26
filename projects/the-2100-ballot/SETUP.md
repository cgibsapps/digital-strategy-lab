# The 2100 Ballot — Drop-In Setup & Site Wiring Guide (`cgibsonlab.com`)

This package is **100% client-side** (zero API keys, zero KV/D1 bindings, zero build step).

## 1. Unzip Directly Into Your Repo Root
```bash
cd /Users/christian_gibs/Documents/Projects/digital-strategy-lab
unzip -o ~/Downloads/the-2100-ballot-v1.0-package.zip
```
This installs:
- `projects/the-2100-ballot/` (HTML, CSS, 4 calibrated data modules, climate engine, 4 UI components)
- `docs/guides/the-2100-ballot-guide.md` (5-section plain-English manual)
- `docs/blueprints/the-2100-ballot.json` (Lab X-Ray blueprint)

## 2. Preview Locally Immediately
```bash
python3 -m http.server 8000
# Open: http://localhost:8000/projects/the-2100-ballot/
# Test embed mode: http://localhost:8000/projects/the-2100-ballot/?embed=true
```

## 3. Optional Root Site Wiring Snippets
When you're ready to feature **The 2100 Ballot** on your homepage and vanity URLs, add these clean snippets:

### A. `_redirects` (Vanity URL)
```text
# The 2100 Ballot — Climate & Policy Systems Simulator
/2100-ballot /projects/the-2100-ballot/ 302
/2100-ballot/ /projects/the-2100-ballot/ 302
/climate-ballot /projects/the-2100-ballot/ 302
/climate-ballot/ /projects/the-2100-ballot/ 302
```

### B. `assets/lab-workbench-registry.js` (Add to `standalones[]`)
```json
{
  "slug": "the-2100-ballot",
  "track": "civic-systems",
  "badge": "Standalone Simulator • Climate & Policy Atlas",
  "title": "The 2100 Ballot",
  "desc": "Pick non-partisan governing philosophies across 6 major world powers over 4 decades (2026–2060) and watch warming ripple through tipping points, insurance, food prices, health, geopolitics, and market sectors.",
  "cta": "Launch Simulator",
  "url": "/projects/the-2100-ballot/",
  "audience": "life",
  "district": "civic-desk",
  "kindLabel": "Interactive Systems Simulator",
  "cardHook": "Choose global policy leadership from 2026 to 2060 and watch climate trajectories ripple beyond weather into insurance, food, geopolitics, and markets.",
  "highlights": [
    "Late-2026 Calibrated Model",
    "6-Domain Beyond-Weather Board",
    "Cost-of-Waiting Scrubber"
  ],
  "problems": [
    "Understand how national political choices change global warming trajectories by 2100",
    "See how climate change impacts insurance markets, food inflation, geopolitics, and sectors"
  ],
  "vibes": ["climate", "policy", "simulator", "markets", "geopolitics", "systems", "objective"],
  "skills": ["Systems Architecture", "Data Storytelling", "Civic Product Strategy"],
  "wanderNote": "Steer global energy leadership across four decades and watch every tenth of a degree ripple through society and markets."
}
```

### C. `docs/guides/INDEX.md`
```markdown
- [The 2100 Ballot — Global Climate & Leadership Simulator](the-2100-ballot-guide.md)
```
