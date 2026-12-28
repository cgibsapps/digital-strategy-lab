export const CANOPY_TARGET = 40;

export const WARD_DATA = [
    {
        ward: 'Ward 1',
        neighborhoods: 'Columbia Heights, Adams Morgan, Mt. Pleasant',
        canopyPct: 24,
        heatDiffF: 6.4,
        imperviousPct: 68,
        priority: true
    },
    {
        ward: 'Ward 2',
        neighborhoods: 'Downtown, Dupont Circle, Georgetown',
        canopyPct: 22,
        heatDiffF: 7.2,
        imperviousPct: 74,
        priority: true
    },
    {
        ward: 'Ward 3',
        neighborhoods: 'Chevy Chase, Cleveland Park, Palisades',
        canopyPct: 52,
        heatDiffF: 1.1,
        imperviousPct: 33,
        priority: false
    },
    {
        ward: 'Ward 4',
        neighborhoods: 'Takoma, Brightwood, Petworth',
        canopyPct: 45,
        heatDiffF: 2.3,
        imperviousPct: 42,
        priority: false
    },
    {
        ward: 'Ward 5',
        neighborhoods: 'Brookland, Ivy City, Brentwood',
        canopyPct: 33,
        heatDiffF: 5.1,
        imperviousPct: 56,
        priority: true
    },
    {
        ward: 'Ward 6',
        neighborhoods: 'Capitol Hill, Navy Yard, NoMa',
        canopyPct: 26,
        heatDiffF: 6.8,
        imperviousPct: 69,
        priority: true
    },
    {
        ward: 'Ward 7',
        neighborhoods: 'Deanwood, Benning, Hillcrest',
        canopyPct: 36,
        heatDiffF: 4.4,
        imperviousPct: 48,
        priority: false
    },
    {
        ward: 'Ward 8',
        neighborhoods: 'Anacostia, Congress Heights, Bellevue',
        canopyPct: 31,
        heatDiffF: 5.9,
        imperviousPct: 54,
        priority: true
    }
];

export const METRICS = {
    canopyPct: {
        id: 'canopyPct',
        label: 'Tree Canopy (%)',
        unit: '%',
        axisTitle: 'Tree Canopy Coverage (%)',
        subtitle: 'Comparing each DC ward against the District’s 40% citywide canopy benchmark.'
    },
    heatDiffF: {
        id: 'heatDiffF',
        label: 'Summer Heat (+°F)',
        unit: '°F',
        axisTitle: 'Afternoon Heat Island Differential (+°F vs. Shaded Baseline)',
        subtitle: 'Wards with sparse tree cover run up to 7°F hotter during July heat advisories.'
    },
    imperviousPct: {
        id: 'imperviousPct',
        label: 'Paved Surface (%)',
        unit: '%',
        axisTitle: 'Impervious Surface Share (%)',
        subtitle: 'Asphalt and rooftops trap heat and drive stormwater runoff into the Anacostia and Potomac.'
    }
};

export const STORY_CHAPTERS = [
    {
        id: 'goal',
        step: 'Chapter 1',
        title: 'The 40% Canopy Goal',
        headline: 'DC averages 37% tree canopy overall, hiding a 30-point gap between wards.',
        body: 'Citywide averages look reassuring on paper, but six of DC’s eight wards sit below the 40% target. Residents in Wards 1, 2, 5, 6, and 8 carry the steepest shade deficit while Wards 3 and 4 exceed the benchmark.',
        metric: 'canopyPct',
        filter: 'all'
    },
    {
        id: 'divide',
        step: 'Chapter 2',
        title: 'Where the Shade Gap Hits Hardest',
        headline: 'Five priority wards sit 7 to 18 percentage points below the District goal.',
        body: 'Filtering to priority wards reveals where new street-tree corridors, schoolyard plantings, and commercial-strip shade investments deliver the highest cooling return per dollar.',
        metric: 'canopyPct',
        filter: 'priority'
    },
    {
        id: 'heat',
        step: 'Chapter 3',
        title: 'The Summer Heat Penalty',
        headline: 'Low-canopy blocks run 5°F to 7°F hotter on peak summer afternoons.',
        body: 'Tree canopy is public health infrastructure. Lower-shade corridors face higher summer cooling bills, elevated heat-exhaustion risk for older residents and outdoor workers, and hotter evening temperatures.',
        metric: 'heatDiffF',
        filter: 'all'
    },
    {
        id: 'pavement',
        step: 'Chapter 4',
        title: 'Pavement & Stormwater Runoff',
        headline: 'High-asphalt corridors trap heat and overwhelm neighborhood storm drains.',
        body: 'In wards where impervious surfaces exceed 55%, replacing concrete tree-box gaps and parking-lot islands with native shade trees simultaneously cuts heat islands and filters polluted runoff.',
        metric: 'imperviousPct',
        filter: 'priority'
    }
];

export const PDF_PAGES = {
    1: {
        pageNum: 'Page 1 of 20',
        runningHead: 'DISTRICT URBAN FORESTRY & CANOPY ASSESSMENT • FY2026',
        title: 'Longitudinal Spatial Assessment of Municipal Arboreal Coverage and Thermal Variance Across Jurisdictional Subdivisions',
        meta: 'Prepared by the Office of Civic Environmental Analysis • Technical Monograph Series No. 2026-04 • 20 Pages (4.8 MB PDF)',
        sectionLabel: '1.0 Executive Abstract & Statutory Framework',
        paragraphs: [
            'Pursuant to municipal sustainability directives established under the Sustainable DC Framework and subsequent interagency land-cover inventory mandates, this technical assessment synthesizes high-resolution aerial LiDAR classifications alongside multispectral land-surface temperature telemetry across all eight statutory wards of the District of Columbia.',
            'Aggregate jurisdictional canopy density presently registers at approximately 37.1 percent of total non-water surface area, reflecting a marginal 0.8 percentage-point variance relative to baseline benchmark evaluations. Notwithstanding citywide progress toward the 40.0 percent statutory threshold, disaggregated ward-level matrices exhibit pronounced heteroskedasticity correlated with historical zoning densities and impervious surface ratios.',
            'Readers seeking localized ward-by-ward thermal differentials, impervious surface regression coefficients, or resident tree-request eligibility procedures are advised to consult Section 4.3 (page 14) and Technical Appendix B (page 19) of this monograph.'
        ],
        footnote: '1. Canopy estimates derived from 1-meter LiDAR classification composites; excludes Potomac and Anacostia surface water polygons. See Appendix C (p. 20) for full standard-error intervals.',
        frictionNote: 'Reader Friction: A visitor on mobile has to pinch-zoom two-column academic prose just to learn that the ward-level numbers they actually care about are buried on page 19.'
    },
    14: {
        pageNum: 'Page 14 of 20',
        runningHead: 'SECTION 4.3 • THERMAL CORRELATION & IMPERVIOUS RATIOS',
        title: '4.3 Cross-Ward Imperviousness and Surface Temperature Covariance',
        meta: 'Continued from Section 4.2 (Urban Heat Island Methodology)',
        sectionLabel: 'Empirical Findings on Thermal Exposure',
        paragraphs: [
            'Multivariate spatial overlays confirm an inverse relationship between arboreal crown coverage and peak diurnal land-surface temperature anomalies recorded during July meteorological advisories (r = -0.89, p < 0.01). Subdivisions characterized by impervious coverage exceeding 54 percent consistently recorded afternoon thermal differentials between +5.1°F and +7.2°F above shaded forested reference zones.',
            'While commercial corridors in Ward 2 and Ward 6 exhibit the highest absolute impervious percentages due to mid-rise building footprints and arterial roadways, residential corridors east of the Anacostia River and across parts of Ward 1 and Ward 5 display acute compounding vulnerability where elevated thermal exposure intersects with aging residential cooling stock.',
            'Interagency mitigation budgets should consequently evaluate spatial targeting mechanisms rather than uniform per-ward allocation formulas.'
        ],
        footnote: '14. Thermal anomaly readings standardized to 14:00 EDT clear-sky conditions across three consecutive 92°F+ ambient days.',
        frictionNote: 'Reader Friction: Critical public-health findings are locked inside dense statistical jargon ("inverse relationship", "diurnal anomalies") with zero visual chart or practical next step.'
    },
    19: {
        pageNum: 'Page 19 of 20',
        runningHead: 'APPENDIX B • DISAGGREGATED WARD SUMMARY TABLE',
        title: 'Appendix B: Jurisdictional Land-Cover & Thermal Matrix (All Wards)',
        meta: 'Table B-1: Static print matrix, non-sortable, non-filterable',
        sectionLabel: 'Table B-1. Ward-Level Summary Metrics',
        includeTable: true,
        paragraphs: [
            'Note: To submit a municipal street-tree planting inquiry or verify right-of-way eligibility, property owners must navigate separately to the agency administrative portal or telephone 311 during standard business hours.'
        ],
        footnote: '19. Source: Curated civic briefing dataset modeled on DC Urban Forestry Administration canopy benchmarks and municipal heat-mapping studies.',
        frictionNote: 'Reader Friction: The most useful dataset in the entire 20-page document sits on page 19 in an unfilterable print table, disconnected from any visual story or supporter link.'
    }
};

export const CTA_PATHS = {
    resident: {
        id: 'resident',
        label: 'DC Resident',
        headline: 'Request a Free Street or Yard Tree for Your Block',
        copy: 'Living in a priority heat ward? Residents can nominate empty street tree boxes or request free native shade trees ahead of the fall planting cycle, cutting summer cooling bills within five years.',
        buttonLabel: 'Copy Resident Tree-Request Checklist',
        meta: 'Est. time: 3 minutes • Free via municipal & nonprofit partners',
        exportText: [
            'RESIDENT ACTION CHECKLIST: EXPANDING DC SHADE',
            '1. Check if your block has an empty street tree box or sunny front/back yard.',
            '2. Submit a free street-tree planting request through DC 311 / Urban Forestry before the fall cycle.',
            '3. Pair newly planted trees with 15 gallons of weekly summer watering during years 1–2.',
            '4. Share ward canopy gap stats (Wards 1, 2, 5, 6, and 8 sit below the 40% goal) with your ANC or civic association.'
        ].join('\n')
    },
    policymaker: {
        id: 'policymaker',
        label: 'Local Policymaker',
        headline: 'Prioritize Tree-Box Maintenance & Funding in Sub-35% Canopy Wards',
        copy: 'Equal per-ward budgets widen the shade gap. Redirecting planting and 3-year watering maintenance grants toward Wards 1, 2, 5, 6, and 8 targets the neighborhoods running 5°F–7°F hotter.',
        buttonLabel: 'Copy 1-Paragraph Policy Talking Points',
        meta: 'Ready for ANC resolutions, committee testimony & budget memos',
        exportText: [
            'POLICY BRIEFING TALKING POINTS: EQUITABLE URBAN CANOPY',
            'While DC averages 37% tree canopy citywide, five wards (Wards 1, 2, 5, 6, and 8) sit 7 to 18 points below the District’s 40% benchmark and run 5.1°F to 7.2°F hotter on peak summer afternoons. Targeting capital planting funds and multi-year tree-care maintenance contracts to sub-35% canopy corridors delivers the highest public-health, cooling, and stormwater-runoff ROI.'
        ].join('\n')
    },
    partner: {
        id: 'partner',
        label: 'Community Partner',
        headline: 'Host a Neighborhood Shade Walk & Fall Planting Day',
        copy: 'Faith groups, schools, and neighborhood associations can pair canopy gap maps with weekend tree-care drives, turning civic data into visible, block-by-block stewardship.',
        buttonLabel: 'Copy Partner Outreach Blurb',
        meta: 'Ready for community newsletters & volunteer sign-up pages',
        exportText: [
            'COMMUNITY PARTNER OUTREACH BLURB',
            'Did you know low-shade DC blocks run up to 7°F hotter than tree-lined neighborhoods? Join our neighborhood planting and tree-care morning this season to help close the shade gap, cool our sidewalks, and protect local waterways, no gardening experience required.'
        ].join('\n')
    }
};