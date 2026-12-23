# Stampbook v1 — Drop-In Lab & Travel Workbench Deployment Guide

This package ships the complete client-side **Stampbook v1** prototype (with a clean `StorageAdapter` pre-wired for Stage 2 Cloudflare D1 global community lists), its plain-English user manual, its Stage 2 D1 schema + starter Worker, and a backup-first integration script that adds Stampbook into your **Travel Command Suite** workbench and Lab hub automatically.

---

## Step 1: Unzip & Sync Into Your `digital-strategy-lab` Repo

Unzip `cgibsonlab-stampbook-v1.zip` (for example into `~/Downloads/cgibsonlab-stampbook-v1`), then run from your repo root:

```bash
cd ~/path/to/digital-strategy-lab
rsync -av ~/Downloads/cgibsonlab-stampbook-v1/projects/ ./projects/
rsync -av ~/Downloads/cgibsonlab-stampbook-v1/docs/ ./docs/
rsync -av ~/Downloads/cgibsonlab-stampbook-v1/site-updates/ ./site-updates/
```

*(None of your existing tools, workbenches, or root files are overwritten in this step.)*

---

## Step 2: Wire Stampbook Into Your Travel Workbench & Homepage Safely

Preview every edit first with `--dry-run`, then apply (automatic `.bak` backups are saved for every modified file):

```bash
python3 site-updates/patch-site.py --dry-run
python3 site-updates/patch-site.py
```

What `patch-site.py` updates automatically:
1. **Travel Command Suite Workbench** (`assets/lab-workbench-registry.js` + `projects/*travel*/index.html` if present): registers `stampbook` as the opening **Inspiration & Bucket Lists** module (`?module=stampbook`, embedded cleanly via `?embed=true`).
2. **Homepage (`index.html`) & `hub.js`:** adds the `Stampbook Atlas` module chip inside your Travel Suite card (or adds the card to Track 04 if you are on the flat layout) and increments total module/tool counts by +1.
3. **`_redirects`, `job-packs.js`, `assets/lab-jargon-tooltips.js`, `docs/guides/INDEX.md`, & `README.md`:** adds the clean `/stampbook` redirect, updates travel packs, adds `Place Graph` / `Seven Summits` / `StorageAdapter` glossary tooltips, and links the user manual.

---

## Step 3: Preview Locally & Push to Cloudflare Pages

```bash
python3 -m http.server 8000
```

Test both URLs in your browser:
* Standalone: `http://localhost:8000/projects/stampbook/`
* Embedded Workbench Check: `http://localhost:8000/projects/stampbook/?embed=true`
* Travel Suite Workbench tab: open your Travel Suite and click **Stampbook Atlas**.

When everything looks sharp:

```bash
git add projects/stampbook docs/guides/stampbook-guide.md docs/stampbook-d1-schema.sql docs/stage2-d1/stampbook-lists.js site-updates
git add -u
git commit -m "Add Stampbook v1 Travel Bucket-List Atlas (D1-ready) and integrate into Travel Workbench"
git push origin main
```

---

## Later: Activating Stage 2 Global Cloudflare D1 Community Lists (Optional)

Whenever you want Public ("User-Created") lists to sync globally across all visitors worldwide:
1. Create a Cloudflare D1 database named `stampbook-db` and apply the schema:
   ```bash
   npx wrangler d1 execute stampbook-db --remote --file=docs/stampbook-d1-schema.sql
   ```
2. In Cloudflare Pages -> **Settings -> Bindings**, add a D1 binding named `STAMPBOOK_DB` pointing to `stampbook-db`.
3. Copy `docs/stage2-d1/stampbook-lists.js` to `functions/api/stampbook-lists.js` and push.
4. Reload `/projects/stampbook/` — the header badge automatically turns green (**Live Cloud Sync (Cloudflare D1)**) with zero frontend code changes!
