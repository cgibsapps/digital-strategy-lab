#!/usr/bin/env python3
"""
Idempotent site registry, tooltip, and cleanup patcher for Jeopardy! Party Host v3
(30 Preloaded Themes, 594 Hidden Categories, 5,940 Verified Questions + Optional Custom AI).

Run from /Users/christian_gibs/Documents/Projects/digital-strategy-lab:
    python3 site-updates/patch-jeopardy-v3.py
"""

import json
from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parent.parent


def patch_workbench_registry(repo_root: Path) -> bool:
    reg_path = repo_root / "assets" / "lab-workbench-registry.js"
    if not reg_path.exists():
        print(f"SKIP: {reg_path} not found.")
        return False

    txt = reg_path.read_text(encoding="utf-8")
    original = txt

    replacements = [
        (
            '"desc": "Full living room Jeopardy party game and reusable scoresheet for 2 to 8 players: pick 12 of 300 Easy, Medium, and Hard categories for AI generated clues with hover answers, live phone buzzers, spoiler free TV Stage View, sound effects, and PDF, email, Excel, CSV, and PNG exports."',
            '"desc": "Full living room Jeopardy party game and reusable scoresheet for 2 to 8 players: pick themes and difficulty from 30 preloaded themes (594 hidden categories and 5,940 ready questions) dealt at random with no session repeats, optional Custom AI topics, live phone buzzers, spoiler free TV Stage View, sound effects, and PDF, email, Excel, CSV, and PNG exports."'
        ),
        (
            '"cardHook": "Pick 12 of 300 categories, share a QR code for phone buzzers, cast the TV Stage View, and export PDF or email scorecards afterward."',
            '"cardHook": "Pick from 30 preloaded themes (5,940 ready questions) with hidden random dealing, share a QR code for phone buzzers, cast the TV Stage View, and export PDF or email scorecards afterward."'
        ),
        (
            '"300 Categories + AI Clues"',
            '"30 Themes (5,940 Ready Clues)"'
        ),
    ]

    for old, new in replacements:
        if old in txt:
            txt = txt.replace(old, new, 1)

    if txt != original:
        reg_path.write_text(txt, encoding="utf-8")
        print("UPDATED: assets/lab-workbench-registry.js")
        return True
    print("OK (already up to date): assets/lab-workbench-registry.js")
    return False


def patch_jargon_tooltips(repo_root: Path) -> bool:
    jt_path = repo_root / "assets" / "lab-jargon-tooltips.js"
    if not jt_path.exists():
        print(f"SKIP: {jt_path} not found.")
        return False

    txt = jt_path.read_text(encoding="utf-8")
    new_entries = {
        "Lazy Loading": {
            "title": "Lazy Loading",
            "plain": "Loading only the specific theme data files you select right when you deal a board instead of downloading all 5,940 questions at once.",
            "why": "Keeps initial page loads fast on phones and living room laptops while still supporting a massive trivia bank."
        },
        "Session Storage": {
            "title": "Session Storage",
            "plain": "Temporary browser memory that tracks which trivia categories you have already played during your current browser tab session.",
            "why": "Ensures Quick Rematch and back to back games never repeat the same categories until you close the tab or click Reset Session."
        },
    }

    chunks = []
    for key, val in new_entries.items():
        if f'"{key}":' not in txt:
            body = json.dumps(val, indent=8, ensure_ascii=False)
            body = body[:-1] + "    }"
            chunks.append(f'    "{key}": {body}')

    if not chunks:
        print("OK (already up to date): assets/lab-jargon-tooltips.js")
        return False

    anchor = '"Buzzer Lock": {'
    idx = txt.find(anchor)
    if idx == -1:
        print("WARN: Could not find Buzzer Lock anchor in assets/lab-jargon-tooltips.js")
        return False

    insert_block = ",\n".join(chunks) + ",\n    "
    txt = txt[:idx] + insert_block + txt[idx:]
    jt_path.write_text(txt, encoding="utf-8")
    print(f"UPDATED: assets/lab-jargon-tooltips.js (+{len(chunks)} terms)")
    return True


def remove_legacy_categories300(repo_root: Path) -> bool:
    legacy = repo_root / "projects" / "jeopardy-scoresheet" / "js" / "data" / "categories300.js"
    if legacy.exists():
        legacy.unlink()
        print("REMOVED legacy file: projects/jeopardy-scoresheet/js/data/categories300.js")
        return True
    print("OK (already removed): projects/jeopardy-scoresheet/js/data/categories300.js")
    return False


def main() -> int:
    print(f"Patching repository at: {REPO_ROOT}")
    patch_workbench_registry(REPO_ROOT)
    patch_jargon_tooltips(REPO_ROOT)
    remove_legacy_categories300(REPO_ROOT)
    print("Done.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
