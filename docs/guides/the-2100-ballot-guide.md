# The 2100 Ballot — Plain-English User Manual & Systems Guide

## 1. What The 2100 Ballot Is (Plain-English Overview)
**The 2100 Ballot** is an interactive, non-partisan climate and policy simulator built for `cgibsonlab.com`. Instead of dumping alarming weather headlines or partisan talking points on you, it puts you in the strategist's chair across **4 decisive election eras (2026–2060)** and **6 major world powers** (China, the United States, India, the European Union, Brazil, and Indonesia—plus a reactive Rest-of-World bloc representing the other 189 nations).

The core **"aha" moment** happens in your first 15 seconds: flip just two major economies from *Status-Quo Incrementalist* to *Industrial Clean-Tech Hawk* and watch how clean-technology learning curves (**Wright's Law**) bend global warming downward—and immediately shift home-insurance stress, global GDP drag, food-price volatility, Earth tipping points, and market sector winners.

---

## 2. Why It Works (Design Principles & Honest Guardrails)
Most climate explainers fail because they either preach or induce paralysis. This tool avoids both traps with four guardrails:
1. **Policy Archetypes Instead of Named Politicians:** Real politicians change platforms and trigger instant tribal reflexes. Four realistic governing philosophies (*Extraction First*, *Status-Quo Incrementalist*, *Industrial Clean-Tech Hawk*, and *Full-Speed Decarbonizer*) isolate the actual economic and policy levers.
2. **Candid Near-Term Trade-Offs:** Every archetype shows both its **Upside** and its **Trade-Off**, backed by a live **Voter / Transition Friction Meter**—teaching why durable climate policy needs affordable clean tech and household transition support, not just strict mandates.
3. **Overshoot Without Fatalism:** Late-2026 UNEP and Climate Action Tracker reports confirm that temporarily crossing 1.5°C around 2030 is locked in, and current policies point to **+2.7°C–2.8°C**. The simulator treats warming as a **dimmer switch, not a cliff**: every tenth of a degree avoided saves trillions in physical damage and keeps tipping points from cascading.
4. **Beyond Weather:** People feel climate change through mortgages, homeowners insurance, grocery inflation, outdoor work hours, and global trade long before coastlines submerge.

---

## 3. How It Works Under the Hood
The project runs **100% client-side in pure HTML, CSS, and modular ES JavaScript** with zero servers, zero API keys, and zero personal data collection:
- `projects/the-2100-ballot/data/countriesAndCandidates.js` — Base 2025/2026 emissions shares (EDGAR 2026: 55.0 GtCO₂e incl. LULUCF), 4 eras, and 4 governing archetypes with Wright's Law, CBAM trade, forest, CDR, and backlash parameters.
- `projects/the-2100-ballot/data/climateCalibration.js` — Calibrated physics constants anchored to EDGAR 2026, UNEP Emissions Gap Report 2026, and Climate Action Tracker (Nov 2026).
- `projects/the-2100-ballot/data/cascadeImpacts.js` — Computes all 6 "Beyond Weather" domains (Earth/Tipping Points, Finance/Insurance, Food/Water/Trade, Social/Health, Geopolitics, and 8 Market Sectors) at 2035, 2050, or 2100.
- `projects/the-2100-ballot/data/explainerAndPresets.js` — 4 real-world benchmark presets, plain-English methodology essays, and the 10-term climate/markets glossary.
- `projects/the-2100-ballot/js/climateEngine.js` — Annual 2026–2100 simulation loop calculating country emissions, Rest-of-World spillover, carbon removal, cumulative warming (°C) with a ±11.5% sensitivity range, and compact 12-character hex URL encoding (`?b=...&d=...`).
- `projects/the-2100-ballot/js/components/` — Modular UI components (`electionConsole.js`, `warmingChart.js`, `cascadeBoard.js`, `explainerDrawer.js`).
- **Privacy:** Your active ballot is stored only in your browser's `localStorage` and optional shareable URL query parameters (`?b=...`).

---

## 4. Step-by-Step Instructions for Every Element
1. **Pick a Quick-Start Benchmark Preset (Top Strip):** Click any of the 4 cards (*2026 Current Trajectory*, *Global Fossil Rollback*, *Pledges Kept*, or *The Turnaround Window*) to load a real-world calibrated scenario in one click.
2. **Read the Live Outcome Scoreboard:** Inspect your 2100 median warming + scientific range, peak overshoot year, degrees saved/added vs. the 2026 baseline, and global emissions cuts by 2035 and 2040.
3. **Choose Leadership Across 4 Eras (Left Console):**
   - Switch between **2026–29**, **2030–34**, **2035–39**, and **2040–60** using the 4 era tabs.
   - Inside each of the 6 country cards, click any of the 4 governing archetypes and read the country-specific impact note plus its **Upside** and **Trade-Off**.
   - Use **All 4 Eras** on any country card to lock that philosophy for the whole century, or **Copy Era → Future** at the top right to carry an entire global slate forward.
   - Check the **Rest of World (189 Nations)** card and **Reality Check: Voter Friction Meter** at the bottom of the left panel to see cross-border spillovers and political durability.
4. **Explore the 2026–2100 Projection Chart (Top Right):**
   - Toggle between **Global Warming (°C)** and **Annual Emissions (GtCO₂e)**.
   - Compare your solid timeline curve against the faint dashed **2026 Status Quo** ghost line.
   - Drag the **Inspect Year (2026–2100)** slider to read exact temperature, uncertainty range, net emissions, and CDR drawdown for any single year.
5. **Test "The Cost of Waiting" Delay Scrubber:** Click **+5yr Delay**, **+10yr Delay**, or **+15yr Delay** above the chart to replay your exact same green pivot starting later—revealing both the warming penalty of delay AND how much catastrophic damage a delayed turnaround still avoids.
6. **Compare Two Timelines Head-to-Head:** Click **Pin as Timeline A** on the Scoreboard to lock your current scenario as a purple dotted curve, then change leaders to build Timeline B and read live side-by-side deltas.
7. **Inspect the 6-Domain "Beyond Weather" Cascade Board (Bottom Right):**
   - Switch the **Horizon** selector between **2035**, **2050**, and **2100**.
   - Read the **Vs. 2026 Status Quo** delta chips at the top.
   - Browse **All 6** for a bird's-eye view, or click **Earth**, **Finance**, **Food & Trade**, **Health & Society**, **Geopolitics**, or **Markets** to inspect tipping-point gauges, NGFS GDP drag, insurance stress, and 8 market sectors.
8. **Share, Export, or Learn More:** Click **Share URL** to copy a link containing your exact 24-choice ballot, **Copy Brief** to export a clean Markdown summary, or open the **Methodology & Glossary** drawer at the bottom.

---

## 5. Key Jargon Decoded
- **GtCO₂e:** One billion metric tons of greenhouse gases combined into a single CO₂-equivalent yardstick (~55 GtCO₂e emitted globally per year as of 2025/2026).
- **Wright's Law:** Clean-tech learning curve where every doubling of factory production drops solar/battery costs by ~18–25%.
- **CBAM (Carbon Border Adjustment Mechanism):** Border tariff on carbon-heavy imports (steel, cement, aluminum) that pushes trading partners to decarbonize.
- **Overshoot:** Temporarily passing 1.5°C around 2030 before emissions cuts and carbon removal cool temperatures back below 1.5°C later this century.
- **Tipping Point:** A threshold where warming triggers self-reinforcing planetary shifts (coral collapse, Greenland/West Antarctic ice melt, permafrost thaw, Amazon dieback).
- **LULUCF:** Net emissions or carbon absorption from forests, land clearing, and tropical peatlands.
- **CDR (Carbon Dioxide Removal):** Reforestation, soil/mineral drawdown, and direct air capture that actively pull CO₂ out of the atmosphere.
- **NGFS Phase V:** Central-bank economic climate scenarios comparing physical climate damage against near-term transition costs.
- **Stranded Asset:** Fossil infrastructure (coal plants, oil fields) that loses economic value early as clean alternatives become cheaper.
- **Physical vs. Transition Risk:** Direct weather/heat/flood damage versus near-term policy, capex, and labor transition friction.
