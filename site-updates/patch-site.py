#!/usr/bin/env python3
"""
Stampbook v1 — Safe, Backup-First Lab & Travel Workbench Integrator
Run from the root of your `digital-strategy-lab` repository AFTER syncing:
  projects/stampbook/, docs/, and site-updates/

Automatically detects your repo structure (both the Consolidated Modular Workbenches
architecture AND classic flat-track layout) and safely updates (with `.bak` backups):
  1. Travel Command Suite Workbench (`assets/lab-workbench-registry.js` + `projects/travel-*/index.html`
     + `docs/guides/travel-*-guide.md` if present) -> adds Stampbook as Module 01 (Inspiration & Bucket Lists)
  2. `index.html` -> adds Stampbook to the Travel Workbench card (module chip) OR Track 04 (`planners-utilities`)
     and dynamically increments module/tool counts
  3. `hub.js` -> dynamically bumps total tool/module counts if hardcoded
  4. `job-packs.js` -> adds `'stampbook'` to `'nat-geo'` (and `'travel'`/`'rollcall'` packs if present)
  5. `_redirects` -> adds clean `/stampbook` vanity redirect
  6. `assets/lab-jargon-tooltips.js` -> appends plain-English travel-atlas glossary terms
  7. `docs/guides/INDEX.md` & `README.md` -> documents Stampbook & links its guide

Usage:
  python3 site-updates/patch-site.py --dry-run
  python3 site-updates/patch-site.py
"""
import argparse
import glob
import os
import re
import shutil

STAMPBOOK_CARD_HTML = """                <article class="project-card" data-project-slug="stampbook" data-track="planners-utilities">
                    <div>
                        <span class="card-tag">Travel Atlas &bull; 15 Curated Lists &bull; D1-Ready</span>
                        <h3>Stampbook: Travel Bucket-List Atlas</h3>
                        <p>Check off a destination once and watch it ripple across 195 countries, 7 Natural &amp; Ancient Wonders, 63 US National Parks, 50 US states, Australia, and Seven Summits&mdash;plus Private and Public (&ldquo;User-Created&rdquo;) lists and a Where Next? recommender.</p>
                    </div>
                    <div class="card-actions">
                        <a href="/projects/stampbook/" class="btn primary">Launch Tool</a>
                        <a href="https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/stampbook" class="btn secondary" target="_blank" rel="noopener">Source</a>
                    </div>
                </article>"""


def backup(path):
    bak = path + ".bak"
    if not os.path.exists(bak):
        shutil.copy2(path, bak)
        print(f"    [backup] Saved {bak}")


def bump_number_after_phrase(text, pattern_str):
    """Increment an integer matched inside group(2) of pattern (group1)(digits)(group3)."""
    def repl(m):
        return f"{m.group(1)}{int(m.group(2)) + 1}{m.group(3)}"
    return re.sub(pattern_str, repl, text)


def patch_travel_workbench_registry(dry_run):
    """Add Stampbook to the Travel Suite inside assets/lab-workbench-registry.js if present."""
    path = "assets/lab-workbench-registry.js"
    if not os.path.exists(path):
        print("  [assets/lab-workbench-registry.js] Not present (classic layout) — skipping registry patch.")
        return None

    with open(path, "r", encoding="utf-8") as f:
        src = f.read()

    if "'stampbook'" in src or '"stampbook"' in src:
        print("  [assets/lab-workbench-registry.js] Already includes stampbook. Skipping.")
        return "travel-suite"

    # Locate the travel suite block by finding destination-dupe-matcher or rollcall-sandbox
    m = re.search(r"""([ \t]*)\{[^\n]*slug\s*:\s*['"](?:destination-dupe-matcher|rollcall-sandbox)['"][^\n]*\}""", src)
    if not m:
        print("  [assets/lab-workbench-registry.js] Could not auto-detect travel module entry; add manually from site-updates/README-INTEGRATION.md.")
        return None

    indent = m.group(1)
    # Match the style of the existing module entry (keys like slug, label/title, short/note/badge)
    sample = m.group(0)
    if "title:" in sample and "label:" not in sample:
        entry = (
            f"{indent}{{ slug: 'stampbook', title: 'Stampbook Atlas', "
            f"short: 'Bucket-list atlas & Where Next? trip recommender (195 countries, wonders, parks, states)' }},\n"
        )
    else:
        entry = (
            f"{indent}{{ slug: 'stampbook', label: 'Stampbook Atlas', "
            f"tagline: 'Bucket-list atlas & Where Next? recommender (195 countries, wonders, parks, states & custom lists)' }},\n"
        )

    updated = src[:m.start()] + entry + src[m.start():]
    print("  [assets/lab-workbench-registry.js] Planned update:")
    print("    - Inserting `stampbook` as Module 01 (Inspiration & Bucket Lists) in the Travel Workbench registry")
    if not dry_run:
        backup(path)
        with open(path, "w", encoding="utf-8") as f:
            f.write(updated)
        print("    [done] Updated assets/lab-workbench-registry.js")

    # Try to detect the suite slug name
    suite_m = re.search(r"""['"]([a-z0-9-]*travel[a-z0-9-]*)['"]\s*:\s*\{""", src)
    return suite_m.group(1) if suite_m else "travel-command-suite"


def patch_travel_workbench_html(dry_run):
    """Also check projects/*travel*/index.html in case modules are listed inline in HTML."""
    candidates = sorted(glob.glob("projects/*travel*/index.html") + glob.glob("projects/*rollcall-travel*/index.html"))
    if not candidates:
        return []

    touched = []
    for path in candidates:
        with open(path, "r", encoding="utf-8") as f:
            src = f.read()
        if "stampbook" in src:
            print(f"  [{path}] Already references stampbook. Skipping.")
            continue

        updated = src
        changed = False
        # Bump counts like "8 Modules" -> "9 Modules" or "8 travel tools" -> "9 travel tools"
        new_u = bump_number_after_phrase(updated, r"(\b)(\d+)(\s+(?:Modules|modules|travel tools|Travel Tools)\b)")
        if new_u != updated:
            updated = new_u
            changed = True

        # If inline tab buttons exist inside the workbench HTML (e.g. data-module="destination-dupe-matcher")
        m_btn = re.search(r'([ \t]*)(<button[^>]*data-module="(?:destination-dupe-matcher|rollcall-sandbox)"[^>]*>.*?</button>)', updated)
        if m_btn:
            indent = m_btn.group(1)
            sb_btn = f'{indent}<button type="button" class="wb-tab" data-module="stampbook">Stampbook Atlas</button>\n'
            updated = updated[:m_btn.start()] + sb_btn + updated[m_btn.start():]
            changed = True

        if changed:
            print(f"  [{path}] Planned update: bumped module count / inserted Stampbook tab reference.")
            if not dry_run:
                backup(path)
                with open(path, "w", encoding="utf-8") as f:
                    f.write(updated)
                print(f"    [done] Updated {path}")
            touched.append(path)
    return touched


def patch_index_html(dry_run, detected_travel_suite):
    path = "index.html"
    if not os.path.exists(path):
        print("  [index.html] Not found in CWD — skipping.")
        return

    with open(path, "r", encoding="utf-8") as f:
        original = f.read()

    if "stampbook" in original:
        print("  [index.html] Already references stampbook. Skipping.")
        return

    updated = original
    notes = []

    # 1. Detect if index.html uses Workbench cards with module-jump chips (e.g., ?module=destination-dupe-matcher)
    chip_m = re.search(r'([ \t]*)(<a[^>]*href="/projects/([^/"]+)/\?module=(?:destination-dupe-matcher|rollcall-sandbox)"[^>]*>.*?</a>)', updated)
    if chip_m:
        indent = chip_m.group(1)
        suite_slug = chip_m.group(3)
        # Preserve same class on chip
        cls_m = re.search(r'class="([^"]+)"', chip_m.group(2))
        cls_attr = f' class="{cls_m.group(1)}"' if cls_m else ''
        new_chip = f'{indent}<a href="/projects/{suite_slug}/?module=stampbook"{cls_attr}>Stampbook Atlas</a>\n'
        updated = updated[:chip_m.start()] + new_chip + updated[chip_m.start():]
        notes.append(f"Added Stampbook Atlas module-jump chip inside `{suite_slug}` workbench card")
        # Bump total module count phrases (e.g., 84 modules -> 85 modules, 84 interactive modules -> 85 interactive modules)
        updated = bump_number_after_phrase(updated, r"(\b)(\d+)(\s+(?:interactive\s+)?(?:modules|tools|working web tools|interactive web tools)\b)")
        updated = bump_number_after_phrase(updated, r"(All\s+)(\d+)(\s+(?:Tools|Modules)\b)")
        updated = bump_number_after_phrase(updated, r"(Full\s+)(\d+)(-(?:Tool|Module)\b)")
    else:
        # 2. Classic flat-track index.html: insert card into Track 04 (planners-utilities)
        t4_m = re.search(r'(<section[^>]*data-track-key="planners-utilities"[^>]*data-tool-count=")(\d+)("[\s\S]*?<div class="projects-grid">)', updated)
        if t4_m:
            old_t4_count = int(t4_m.group(2))
            new_t4_count = old_t4_count + 1
            updated = updated[:t4_m.start()] + t4_m.group(1) + str(new_t4_count) + t4_m.group(3) + "\n" + STAMPBOOK_CARD_HTML + updated[t4_m.end():]
            # Update Track 04 pill and track-count badge
            updated = updated.replace(f"Personal Planners &amp; Utilities ({old_t4_count})", f"Personal Planners &amp; Utilities ({new_t4_count})")
            updated = re.sub(
                r'(id="track-04"[\s\S]{0,400}<span class="track-count">)' + str(old_t4_count) + r'(\s+Tools</span>)',
                rf'\g<1>{new_t4_count}\g<2>',
                updated,
                count=1
            )
            notes.append(f"Inserted Stampbook card into Track 04 (planners-utilities: {old_t4_count} -> {new_t4_count})")

            # Bump global tool counts cleanly (never touching 1970s)
            updated = bump_number_after_phrase(updated, r"(\b)(\d+)(\s+(?:interactive|working)\s+web\s+tools\b)")
            updated = bump_number_after_phrase(updated, r"(All\s+)(\d+)(\s+Tools\b)")
            updated = bump_number_after_phrase(updated, r"(Full\s+)(\d+)(-Tool\b)")
            updated = bump_number_after_phrase(updated, r"(full\s+)(\d+)(-tool\b)")
            notes.append("Incremented homepage total tool counts by +1")
        else:
            notes.append("WARNING: Could not auto-locate Travel Workbench chip or Track 04 section; add Stampbook manually from site-updates/README-INTEGRATION.md")

    print("  [index.html] Planned updates:")
    for n in notes:
        print(f"    - {n}")

    if not dry_run and updated != original:
        backup(path)
        with open(path, "w", encoding="utf-8") as f:
            f.write(updated)
        print("    [done] Updated index.html")


def patch_hub_js(dry_run):
    path = "hub.js"
    if not os.path.exists(path):
        return

    with open(path, "r", encoding="utf-8") as f:
        original = f.read()

    updated = original
    updated = bump_number_after_phrase(updated, r"(All\s+)(\d+)(\s+(?:Tools|Modules)\b)")
    updated = bump_number_after_phrase(updated, r"(\()(\d+)(\s+working\s+tools\))")
    updated = bump_number_after_phrase(updated, r"(full\s+)(\d+)(-tool\b)")
    updated = bump_number_after_phrase(updated, r"(Personal Planners & Everyday Utilities\s*\()(\d+)(\s+tools\))")

    if updated != original:
        print("  [hub.js] Planned update: incremented hardcoded tool/Track 04 counts by +1.")
        if not dry_run:
            backup(path)
            with open(path, "w", encoding="utf-8") as f:
                f.write(updated)
            print("    [done] Updated hub.js")
    else:
        print("  [hub.js] No hardcoded count changes needed.")


def patch_job_packs(dry_run):
    path = "job-packs.js"
    if not os.path.exists(path):
        return

    with open(path, "r", encoding="utf-8") as f:
        original = f.read()

    if "'stampbook'" in original or '"stampbook"' in original:
        print("  [job-packs.js] Already includes stampbook. Skipping.")
        return

    # Add stampbook right next to destination-dupe-matcher in nat-geo or travel packs
    updated = re.sub(
        r"([ \t]*['\"]destination-dupe-matcher['\"])",
        r"\1,\n            'stampbook'",
        original,
        count=1
    )

    if updated != original:
        print("  [job-packs.js] Planned update: added `'stampbook'` alongside travel projects.")
        if not dry_run:
            backup(path)
            with open(path, "w", encoding="utf-8") as f:
                f.write(updated)
            print("    [done] Updated job-packs.js")


def patch_redirects(dry_run):
    path = "_redirects"
    if not os.path.exists(path):
        return

    with open(path, "r", encoding="utf-8") as f:
        original = f.read()

    if "/stampbook " in original:
        print("  [_redirects] Already contains /stampbook redirect. Skipping.")
        return

    addition = "\n# Stampbook Travel Bucket-List Atlas\n/stampbook /projects/stampbook/ 302\n/stampbook/ /projects/stampbook/ 302\n"
    updated = original.rstrip() + addition
    print("  [_redirects] Planned update: added clean `/stampbook` vanity redirect.")
    if not dry_run:
        backup(path)
        with open(path, "w", encoding="utf-8") as f:
            f.write(updated)
        print("    [done] Updated _redirects")


def patch_jargon_tooltips(dry_run):
    path = "assets/lab-jargon-tooltips.js"
    if not os.path.exists(path):
        print("  [assets/lab-jargon-tooltips.js] Not found — skipping shared glossary update.")
        return

    with open(path, "r", encoding="utf-8") as f:
        original = f.read()

    if "Place Graph" in original and "Seven Summits" in original:
        print("  [assets/lab-jargon-tooltips.js] Already includes Stampbook glossary terms. Skipping.")
        return

    entries = """
    'Place Graph': {
        title: 'Place Graph (Connected Travel Atlas)',
        plain: 'A shared map of canonical destinations where landmarks, parks, and states link upward to their country and continent.',
        whyCares: 'Check off one place like Machu Picchu or Zion and every connected bucket list updates automatically with zero double-entry.'
    },
    'Seven Summits': {
        title: 'The Seven Summits',
        plain: 'The highest mountain on each of the seven continents (noting both Mt. Kosciuszko in Australia and Puncak Jaya in Indonesia for Oceania).',
        whyCares: 'One of the world\\'s most famous adventure checklists—ranging from a doable day hike in Australia to full expeditions.'
    },
    'StorageAdapter': {
        title: 'Storage Adapter (Stage 1 -> Stage 2 Seam)',
        plain: 'A clean code boundary that runs 100% in your browser today and upgrades to a cloud database like Cloudflare D1 later without rewriting the app.',
        whyCares: 'Lets prototypes ship fast with zero logins or personal data while staying ready for live multi-user sync.'
    },"""

    # Insert cleanly before the closing brace of the first dictionary object (e.g., GLOSSARY / TERMS / DICTIONARY)
    m_close = re.search(r"(\n[ \t]*\}\s*;\s*)", original)
    if not m_close:
        print("  [assets/lab-jargon-tooltips.js] Could not locate glossary closing brace; add entries from site-updates/README-INTEGRATION.md.")
        return

    pos = m_close.start()
    prefix = original[:pos].rstrip()
    comma = "" if prefix.endswith(",") or prefix.endswith("{") else ","
    updated = prefix + comma + "\n" + entries.rstrip(",") + "\n" + original[pos:]

    print("  [assets/lab-jargon-tooltips.js] Planned update: added Place Graph, Seven Summits & StorageAdapter tooltips.")
    if not dry_run:
        backup(path)
        with open(path, "w", encoding="utf-8") as f:
            f.write(updated)
        print("    [done] Updated assets/lab-jargon-tooltips.js")


def patch_guides_index_and_readme(dry_run):
    # docs/guides/INDEX.md
    gi = "docs/guides/INDEX.md"
    if os.path.exists(gi):
        with open(gi, "r", encoding="utf-8") as f:
            orig = f.read()
        if "stampbook-guide.md" not in orig:
            line = "\n- **[Stampbook: Travel Bucket-List Atlas](./stampbook-guide.md)** — Cross-List Ripple travel tracker (195 countries, 7 Natural/Ancient/New Wonders, 63 US National Parks, 50 US states, Australia, Seven Summits, Private & Public User-Created lists, and Where Next? trip recommender).\n"
            updated = orig.rstrip() + line
            print("  [docs/guides/INDEX.md] Planned update: added link to stampbook-guide.md.")
            if not dry_run:
                backup(gi)
                with open(gi, "w", encoding="utf-8") as f:
                    f.write(updated)
                print("    [done] Updated docs/guides/INDEX.md")

    # README.md
    rd = "README.md"
    if os.path.exists(rd):
        with open(rd, "r", encoding="utf-8") as f:
            orig = f.read()
        if "/projects/stampbook/" not in orig:
            note = "\n- **[Stampbook: Travel Bucket-List Atlas](/projects/stampbook/)** *(Travel Command Suite — Inspiration & Bucket Lists)* — Cross-List Ripple atlas tracking 15 curated global lists, Private & Public (\"User-Created\") lists, URL-hash sharing, Where Next? high-leverage trip recommender, and a D1-ready `StorageAdapter`. ([User Guide](docs/guides/stampbook-guide.md))\n"
            updated = orig.rstrip() + note
            print("  [README.md] Planned update: documented Stampbook.")
            if not dry_run:
                backup(rd)
                with open(rd, "w", encoding="utf-8") as f:
                    f.write(updated)
                print("    [done] Updated README.md")


def main():
    parser = argparse.ArgumentParser(description="Safely wire Stampbook into cgibsonlab.com & Travel Command Suite.")
    parser.add_argument("--dry-run", action="store_true", help="Preview every planned edit without modifying any files.")
    args = parser.parse_args()

    print("=== Stampbook v1 — Lab & Travel Workbench Integrator ===")
    suite = patch_travel_workbench_registry(args.dry_run)
    patch_travel_workbench_html(args.dry_run)
    patch_index_html(args.dry_run, suite)
    patch_hub_js(args.dry_run)
    patch_job_packs(args.dry_run)
    patch_redirects(args.dry_run)
    patch_jargon_tooltips(args.dry_run)
    patch_guides_index_and_readme(args.dry_run)

    if args.dry_run:
        print("\n[DRY RUN COMPLETE] Zero files were modified. Re-run without --dry-run to apply.")
    else:
        print("\n[DONE] Stampbook is wired into your Lab & Travel Workbench! Preview locally with `python3 -m http.server 8000`.")


if __name__ == "__main__":
    main()
