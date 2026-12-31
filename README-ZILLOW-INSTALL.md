# Zillow Role Workbenches — Drop-In Package for `cgibsonlab.com`

This archive drops cleanly into the root of your `digital-strategy-lab` repo. It:
1. Adds **3 isolated, unlisted Zillow role workbenches** (6 desk-break games + 3 plain-English user guides) reusing your exact `/npr` shell in Zillow's palette (`#006AFF`, `#0D4599`, `#111116`).
2. **Hides `/npr/` and all 3 Zillow workbenches from your homepage, mobile nav, registry, concierge search, and Hiring Managers drawer** (plus adds `noindex, nofollow` to every application page) so hiring managers never see you build bespoke workbenches for other roles.

## Private Direct URLs to Share on Applications
* **Agent Enablement / Learning Ops:** `https://cgibsonlab.com/zillow-academy` (Workbench: `/projects/zillow-academy/`)
* **Corporate Affairs / Comms Strategy:** `https://cgibsonlab.com/zillow-comms` (Workbench: `/projects/zillow-comms/`)
* **Zillow Rentals / Senior PM (Optional Stretch):** `https://cgibsonlab.com/zillow-rentals` (Workbench: `/projects/zillow-rentals/`)
* **Existing NPR Showcase (still live by direct URL only):** `https://cgibsonlab.com/npr`

## Quick Install (From Your `digital-strategy-lab/` Root)
```bash
unzip -o cgibsonlab-zillow-workbenches-v1.zip -d .
git status
python3 -m http.server 8000
```
Then preview locally:
* Homepage isolation check: `http://localhost:8000/` (confirm zero NPR or Zillow links appear in navigation, districts, search, or Hiring Managers drawer)
* Zillow Academy: `http://localhost:8000/zillow-academy/`
* Zillow Comms: `http://localhost:8000/zillow-comms/`
* Zillow Rentals: `http://localhost:8000/zillow-rentals/`

When everything looks sharp, commit and push to Cloudflare Pages:
```bash
git add -A
git commit -m "Add unlisted Zillow role workbenches and hide application showcases from homepage"
git push
```
