# Zillow Role Workbenches (Drop In Package for cgibsonlab.com)

This archive drops straight into `/Users/christian_gibs/Documents/Projects/digital-strategy-lab`. It:
1. Adds **3 isolated, unlisted Zillow role workbenches** (plus 6 desk break games and 3 user guides) styled in Zillow's palette (`#006AFF`, `#0D4599`, `#111116`) with AI triggers stripped and personal touches woven in.
2. **Hides `/npr/` and all 3 Zillow workbenches from your homepage, mobile nav, registry, search bar, and Hiring Managers drawer** (plus adds `noindex, nofollow` to every application page) so hiring managers only see the workbench built for their division.

## Private Direct URLs to Share on Applications
* **Agent Enablement / Learning Ops:** `https://cgibsonlab.com/zillow-academy` (Workbench: `/projects/zillow-academy/`)
* **Corporate Affairs / Comms Strategy:** `https://cgibsonlab.com/zillow-comms` (Workbench: `/projects/zillow-comms/`)
* **Zillow Rentals / Senior PM:** `https://cgibsonlab.com/zillow-rentals` (Workbench: `/projects/zillow-rentals/`)
* **Existing NPR Showcase (direct URL only):** `https://cgibsonlab.com/npr`

## Install From Your Projects Folder
Assuming you saved `cgibsonlab-zillow-workbenches-v2.zip` inside `/Users/christian_gibs/Documents/Projects/`:
```bash
cd /Users/christian_gibs/Documents/Projects/digital-strategy-lab
unzip -o /Users/christian_gibs/Documents/Projects/cgibsonlab-zillow-workbenches-v2.zip -d .
git status
python3 -m http.server 8000
```

Preview locally:
* `http://localhost:8000/` (verify no NPR or Zillow links appear in navigation, themes, search, or Hiring Managers drawer)
* `http://localhost:8000/zillow-academy/`
* `http://localhost:8000/zillow-comms/`
* `http://localhost:8000/zillow-rentals/`

Commit and push when ready:
```bash
git add -A
git commit -m "Add personalized unlisted Zillow role workbenches and hide application showcases from homepage"
git push
```
