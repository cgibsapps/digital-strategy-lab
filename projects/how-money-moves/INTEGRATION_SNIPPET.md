# Integrating **How Money Moves** Into `cgibsonlab.com`

This package drops cleanly into `digital-strategy-lab/` with zero file collisions (your existing `projects/follow-the-money-decoder/` stays completely untouched).

## 1. Clean Out Any Earlier Unzip (Only If Needed)
If you previously unzipped the old package before renaming, wipe those untracked files first:
```bash
rm -rf projects/follow-the-money docs/guides/follow-the-money-guide.md docs/blueprints/follow-the-money.json
```

## 2. Unzip Into Your Repo Root
```bash
cd /path/to/digital-strategy-lab
unzip -o ~/Downloads/how-money-moves-masterclass-v1.zip
```
This adds:
- `projects/how-money-moves/` — Complete 4-Wing, 12-Module interactive finance masterclass
- `docs/guides/how-money-moves-guide.md` — Complete 5-section plain-English manual
- `docs/blueprints/how-money-moves.json` — Reproducible "How It's Built" & Element X-Ray blueprint

## 3. Optional Vanity Redirects in `_redirects`
```text
/finance          /projects/how-money-moves/   301
/how-money-moves  /projects/how-money-moves/   301
```

## 4. Optional Homepage Card in `index.html` (Track 02: Honest Money, Odds & Deals)
```html
<article class="project-card suite-card" data-project-slug="how-money-moves" data-track-key="money-odds">
  <div class="suite-card-top">
    <span class="card-tag">Money, Odds &amp; Deals</span>
    <span class="workbench-badge">4 Wings &bull; 12 Modules</span>
  </div>
  <h3>How Money Moves: Finance Masterclass</h3>
  <p>An all-in-one 12-module interactive flight simulator taking you from checking accounts and debt gravity through stock exchanges, hedge funds, corporate balance sheets, billionaire tax rules, central banks, and global currency flows.</p>
  <a href="/projects/how-money-moves/" class="card-link">Open Masterclass &rarr;</a>
</article>
```

## 5. Merge 52 Finance Terms Into Global Tooltips (Optional)
**How Money Moves** already includes its own live 52-term hover/tap tooltip engine (`js/utils/tooltips.js`) AND calls `window.CGIBSONLAB_JARGON.annotate()` automatically. Every entry in `projects/how-money-moves/data/jargonAdditions.json` strictly follows your live `assets/lab-jargon-tooltips.js` schema (`title`, `plain`, `why`, `analogy`) so you can merge it straight in anytime.
