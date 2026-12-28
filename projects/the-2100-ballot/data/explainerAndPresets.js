/**
 * Benchmark Presets, Objective Methodology, Hope vs. Reality Primer, & Jargon Glossary
 */

export const PRESETS = [
    {
        id: 'current',
        name: '2026 Current Trajectory',
        badge: '~2.7°C Baseline',
        tone: 'warn',
        summary: 'Mirrors late-2026 stalled climate action (CAT Nov 2026 / UNEP Oct 2026): renewables grow, but fossil phase-outs stall.',
        ballot: {
            china:     [1, 1, 1, 1],
            us:        [0, 1, 1, 1],
            india:     [1, 1, 1, 1],
            eu:        [2, 2, 2, 2],
            brazil:    [1, 1, 1, 1],
            indonesia: [1, 1, 1, 1]
        }
    },
    {
        id: 'rollback',
        name: 'Global Fossil Rollback',
        badge: '~3.3°C High-Risk',
        tone: 'critical',
        summary: 'Major economies prioritize near-term fossil extraction, weaken border standards, and drop forest protections.',
        ballot: {
            china:     [0, 0, 1, 1],
            us:        [0, 0, 0, 0],
            india:     [0, 0, 0, 1],
            eu:        [1, 0, 1, 1],
            brazil:    [0, 0, 0, 1],
            indonesia: [0, 0, 0, 0]
        }
    },
    {
        id: 'pledges',
        name: 'Pledges Kept (Muddle Through)',
        badge: '~2.0°C Partial Pivot',
        tone: 'info',
        summary: 'Countries deliver existing 2035 & net-zero promises using industrial clean-tech policy, avoiding the worst extremes.',
        ballot: {
            china:     [2, 2, 2, 2],
            us:        [1, 2, 2, 2],
            india:     [1, 2, 2, 2],
            eu:        [2, 2, 3, 3],
            brazil:    [2, 2, 2, 2],
            indonesia: [1, 2, 2, 2]
        }
    },
    {
        id: 'turnaround',
        name: 'The Turnaround Window',
        badge: 'Peak ~1.72°C → <1.5°C',
        tone: 'good',
        summary: 'Coordinated clean-tech scale + fossil phase-down + forest protection + carbon removal bends warming back below 1.5°C by 2100.',
        ballot: {
            china:     [2, 3, 3, 3],
            us:        [2, 3, 3, 3],
            india:     [2, 2, 3, 3],
            eu:        [3, 3, 3, 3],
            brazil:    [3, 3, 3, 3],
            indonesia: [2, 3, 3, 3]
        }
    }
];

export const EXPLAINER_SECTIONS = [
    {
        id: 'how-models-work',
        title: 'How Climate Modeling Actually Works (Clear Summary)',
        paragraphs: [
            'Climate models are not weather forecasts, they do not guess whether it will rain on Tuesday in 2047. Instead, they track Earth’s energy budget: every billion tonnes of greenhouse gases (GtCO₂e) added to the atmosphere traps extra heat, and cumulative CO₂ emissions map closely to global warming (roughly +0.4°C per 1,000 GtCO₂).',
            'Because oceans absorb heat slowly and power plants run for 30–40 years, today’s policy votes act like steering a cargo ship. You feel the first course change within a decade through cleaner air and cheaper electricity, while the biggest temperature gap opens up between 2040 and 2100.'
        ]
    },
    {
        id: 'why-hope',
        title: 'Why There Is Grounded Hope (Even After 1.5°C Overshoot)',
        paragraphs: [
            'Both the October 2026 UNEP Emissions Gap Report and November 2026 Climate Action Tracker are candid: temporarily crossing 1.5°C around 2030 is now effectively locked in. Doom narratives treat 1.5°C like a cliff where everything ends at 1.51°C. Climate physics says the opposite, warming is a dimmer switch, not an on/off cliff.',
            'Every 0.1°C avoided spares millions from extreme heat, keeps homeowners-insurance markets functioning, and lowers the odds of crossing irreversible tipping points. Even better: clean energy is no longer just a moral sacrifice. Since the Paris Agreement, solar deployment grew 7× faster than projected, and in 2025 clean electricity met all new global power demand growth. When just 2 or 3 major economies scale Clean-Tech Hawk policies, Wright’s Law crashes global battery and solar prices for everyone else.'
        ]
    },
    {
        id: 'why-nonpartisan',
        title: 'Why Policy Archetypes Instead of Named Politicians?',
        paragraphs: [
            'Real leaders leave office, pivot under economic pressure, and trigger instant tribal reflexes. Using 4 governing philosophies lets you test the actual policy levers, fossil expansion, incrementalism, industrial clean-tech scale, and full decarbonization, while transparently seeing both the climate payoff AND the near-term political/economic trade-offs (grid capex, permitting battles, and voter backlash risk).'
        ]
    },
    {
        id: 'calibration',
        title: 'Late-2026 Data Sources & Honest Uncertainty',
        paragraphs: [
            'Baseline emissions (55.0 GtCO₂e incl. land use) and country shares come from the EDGAR 2026 Global GHG Report (JRC). Warming pathways are calibrated against the UNEP Emissions Gap Report 2026 ("The Point of Return") and Climate Action Tracker’s November 2026 COP31 Global Update (+2.7°C current policies, ~2.0–2.1°C pledges, <1.5°C turnaround by 2100). Economic GDP drag bands reflect NGFS Phase V physical-vs-transition scenarios.',
            'Every curve displays a translucent uncertainty band (±11.5% on future warming) because Earth’s exact climate sensitivity, cloud feedbacks, and technological breakthroughs carry real scientific ranges.'
        ]
    }
];

export const JARGON_GLOSSARY = {
    "GtCO₂e": {
        title: "GtCO₂e (Gigatonnes of CO₂ Equivalent)",
        plain: "One billion metric tons of greenhouse gases measured on a single yardstick so carbon dioxide, methane, and nitrous oxide can be added together.",
        whyCares: "Humanity currently emits about 55 GtCO₂e every year, watching whether that number bends down or stays flat tells you where future warming is headed."
    },
    "Wright's Law": {
        title: "Wright's Law (Clean-Tech Learning Curve)",
        plain: "Every time factories double total production of a modular technology like solar panels or batteries, the cost drops by a predictable percentage (often 18–25%).",
        whyCares: "It explains why one major country going big on clean manufacturing makes clean energy cheaper for the entire planet automatically."
    },
    "CBAM": {
        title: "CBAM (Carbon Border Adjustment Mechanism)",
        plain: "A tariff charged at a country's border on imported steel, cement, or aluminum made with high-carbon power, leveling the playing field for cleaner producers.",
        whyCares: "It lets a major trading bloc like the EU push factories in other countries to decarbonize even when those countries lack strict domestic climate laws."
    },
    "Overshoot": {
        title: "Temperature Overshoot",
        plain: "Temporarily rising above the 1.5°C Paris goal around 2030 before deep emissions cuts and carbon removal bend global temperatures back down later in the century.",
        whyCares: "Crossing 1.5°C is not 'game over', keeping the peak lower (1.72°C vs. 2.77°C) and shorter drastically reduces permanent damage."
    },
    "Tipping Point": {
        title: "Earth System Tipping Point",
        plain: "A threshold where warming triggers a self-reinforcing shift, like thawing permafrost releasing trapped methane or Amazon forest drying into savanna.",
        whyCares: "Tipping points are why +2.8°C is far more dangerous than simply being 'a bit warmer' than +1.7°C."
    },
    "LULUCF": {
        title: "LULUCF (Land Use, Land-Use Change & Forestry)",
        plain: "The net carbon released by cutting/burning forests and draining peatlands minus the carbon absorbed by regrowing trees and healthy soils.",
        whyCares: "Protecting forests in Brazil and Indonesia is one of the fastest, cheapest ways to slow warming immediately."
    },
    "CDR": {
        title: "CDR (Carbon Dioxide Removal)",
        plain: "Technologies and nature-based methods, from reforestation and enhanced rock weathering to direct air capture, that actively pull CO₂ back out of the sky.",
        whyCares: "CDR cannot replace cutting fossil fuels, but it is essential for offsetting hard-to-abate aviation/farming emissions and cooling Earth back below 1.5°C."
    },
    "NGFS Phase V": {
        title: "NGFS Phase V Climate Scenarios",
        plain: "Standard economic stress-test models built by central banks worldwide (Network for Greening the Financial System) to measure how warming and energy transitions affect GDP.",
        whyCares: "They show that unmitigated physical climate damage costs the global economy far more over time than investing early in clean grids."
    },
    "Stranded Asset": {
        title: "Stranded Fossil Asset",
        plain: "A coal plant, oil field, or pipeline that loses financial value before the end of its expected life because clean alternatives become cheaper or regulations tighten.",
        whyCares: "Understanding stranded assets explains why incumbent energy regions push back, and why smart transitions fund local retraining."
    },
    "Physical Risk": {
        title: "Physical vs. Transition Risk",
        plain: "Physical risk is direct damage from heatwaves, floods, droughts, and rising seas; transition risk is the near-term economic friction of shifting grids, jobs, and laws.",
        whyCares: "Every election choice balances these two: avoiding near-term transition effort simply pushes much larger physical risks onto the next 20–50 years."
    }
};
