export const SEGMENTS = {
    all: {
        id: 'all',
        label: 'All 500k Subscribers',
        size: 500000,
        rawOpenPct: 44.2,
        trueOpenPct: 24.8,
        variants: [
            { id: 'A', name: 'Cell A (Control): Generic Subject + Standard CTA', ctrPct: 2.40, convPct: 0.42 },
            { id: 'B', name: 'Cell B: Curiosity Subject + Standard CTA', ctrPct: 2.85, convPct: 0.51 },
            { id: 'C', name: 'Cell C: Generic Subject + Field-Photo Hero & Benefit CTA', ctrPct: 3.10, convPct: 0.58 },
            { id: 'D', name: 'Cell D (Combo): Curiosity Subject + Field-Photo Hero + Benefit CTA', ctrPct: 3.72, convPct: 0.74 }
        ],
        recommendation: 'Roll out Cell D to the remaining holdout list. Combining great imagery with clear proof of the actual work done drives +55% higher clicks and +76% stronger conversions than text heavy filler.'
    },
    active: {
        id: 'active',
        label: 'Active Print+Digital (160k)',
        size: 160000,
        rawOpenPct: 58.6,
        trueOpenPct: 38.2,
        variants: [
            { id: 'A', name: 'Cell A (Control): Standard Digest Layout', ctrPct: 4.10, convPct: 0.88 },
            { id: 'B', name: 'Cell B: Behind-the-Lens Subject Line', ctrPct: 4.55, convPct: 0.96 },
            { id: 'C', name: 'Cell C: Archive Bonus Module + Gift CTA', ctrPct: 4.82, convPct: 1.18 },
            { id: 'D', name: 'Cell D (Combo): Behind-the-Lens + Archive Bonus + Gift CTA', ctrPct: 5.45, convPct: 1.39 }
        ],
        recommendation: 'Active members already love editorial depth — avoid hard discount language and lean into Cell D (behind-the-lens storytelling + gift-a-subscription CTA) to maximize referral/gift revenue.'
    },
    free: {
        id: 'free',
        label: 'Free Newsletter Only (190k)',
        size: 190000,
        rawOpenPct: 39.4,
        trueOpenPct: 21.1,
        variants: [
            { id: 'A', name: 'Cell A (Control): Hard Paywall Offer', ctrPct: 1.75, convPct: 0.28 },
            { id: 'B', name: 'Cell B: Story Teaser + Soft Trial Link', ctrPct: 2.30, convPct: 0.41 },
            { id: 'C', name: 'Cell C: "$2/Mo Intro" Value Banner', ctrPct: 2.55, convPct: 0.52 },
            { id: 'D', name: 'Cell D (Combo): Story Teaser + Field Photo + $2/Mo Trial', ctrPct: 3.24, convPct: 0.69 }
        ],
        recommendation: 'Lead with storytelling before asking for the credit card: Cell D more than doubles paid trial conversion compared to a cold paywall blast.'
    },
    lapsed: {
        id: 'lapsed',
        label: 'Lapsed Subscribers (85k)',
        size: 85000,
        rawOpenPct: 26.8,
        trueOpenPct: 11.4,
        variants: [
            { id: 'A', name: 'Cell A (Control): "We Miss You" Generic', ctrPct: 0.95, convPct: 0.14 },
            { id: 'B', name: 'Cell B: "See What You Missed" Top 3 Stories', ctrPct: 1.48, convPct: 0.23 },
            { id: 'C', name: 'Cell C: 50% Comeback Offer', ctrPct: 1.65, convPct: 0.34 },
            { id: 'D', name: 'Cell D (Combo): Top 3 Stories + 50% Comeback Offer', ctrPct: 2.28, convPct: 0.49 }
        ],
        recommendation: 'Pair win-back discounts with proof of editorial value (Cell D), and automatically suppress anyone who stays unclicked after 2 touches to protect domain deliverability.'
    },
    travel: {
        id: 'travel',
        label: 'Travel / Expeditions Browsers (65k)',
        size: 65000,
        rawOpenPct: 49.5,
        trueOpenPct: 29.8,
        variants: [
            { id: 'A', name: 'Cell A (Control): Generic Travel Promo', ctrPct: 2.60, convPct: 0.31 },
            { id: 'B', name: 'Cell B: Destination-Specific Subject (Arctic/Galápagos)', ctrPct: 3.45, convPct: 0.44 },
            { id: 'C', name: 'Cell C: Naturalist Guide Spotlight + Brochure CTA', ctrPct: 3.70, convPct: 0.52 },
            { id: 'D', name: 'Cell D (Combo): Destination Subject + Guide Spotlight + Brochure', ctrPct: 4.68, convPct: 0.71 }
        ],
        recommendation: 'High-ticket travel audiences convert on trust and specificity — use Cell D (destination-matched subject + field naturalist spotlight) triggered from website click history.'
    }
};
