# The Praise & Monologue X-Ray — Plain-English User Guide

## 1. What the Project Is (Plain-English Overview)
An interactive Fixed-to-Growth language studio with 32 curated real-life X-ray cards across 4 life contexts, a live custom-sentence decoder, and a printable Household Scripting Sheet.

## 2. Why It Works
Research by Carol Dweck shows that praising innate traits ('You're so smart!') or using global self-labels ('I'm bad at math') accidentally creates fragility and fear of challenge. Shifting just a few everyday words toward strategy, effort, and the 'Power of Yet' keeps learners resilient under critique.

## 3. How It Works Under the Hood
Pure client-side ES modules (`js/data/phrasesData.js`, `js/main.js`, `js/utils/labShell.js`). Runs deterministic regex/pattern classification locally on custom user phrases (zero paid LLM calls, zero data sent off-device) and persists your personalized Scripting Sheet in `localStorage` (`humanos_praise_sheet_v1`).

## 4. Step-by-Step Instructions for Every Segment & Element
1. **Live Sentence Decoder (Top Dark Card):** Type any compliment, critique, or inner-critic sentence and click *X-Ray Phrase* to spot its hidden fragility trap and generate a Growth rewrite.
2. **Context Filter Tabs:** Browse all 32 curated cards or narrow by *Self-Talk*, *Parenting & Kids*, *Partner & Marriage*, or *Workplace & Teams*.
3. **Flip & Save Controls:** Click *Flip to Growth* on any card (or *Flip All Cards to Growth*) to compare the Fixed trap against the Process-Oriented upgrade, then click *+ Save to Sheet* on lines you want to adopt.
4. **My Scripting Sheet Tab:** Review your side-by-side 'Instead of Saying / Say This' table, remove items you don't need, and click *Copy Scripting Sheet (Markdown)* or *Print Sheet*.

## 5. Key Jargon Decoded
- **Fixed Mindset:** Treating intelligence or talent as permanent traits, turning setbacks into verdicts on self-worth.
- **Growth Mindset:** Treating abilities as buildable through strategy, practice, and feedback.
- **Process Praise:** Praising observable strategy, persistence, and preparation rather than innate labels.
- **Power of Yet:** Appending 'yet' to a stuck statement to keep the brain in active learning mode.
