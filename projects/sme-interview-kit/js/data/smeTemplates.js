export const SME_ROLES = {
    architect: {
        id: 'architect',
        label: 'Security / Solutions Architect',
        angle: 'Technical proof, edge cases, and real deployment speed',
        questions: (topic, stage) => [
            {
                tag: '1. The Real Technical Bottleneck',
                q: `When teams come to us struggling with ${topic}, what is the #1 architectural mistake they usually made before calling us?`,
                why: 'Uncovers specific failure modes writers cannot find in generic Google results.'
            },
            {
                tag: '2. Setup & Integration Reality',
                q: `Walk me through what Week 1 actually looks like when implementing ${topic}—what takes 15 minutes versus what actually requires engineering prep?`,
                why: 'Builds honest credibility with technical buyers who distrust marketing hype.'
            },
            {
                tag: '3. Competitor Blind Spot',
                q: `Where do competing tools or outside vendors look shiny in a pitch for ${topic}, and how can a buyer make sure they are talking to the actual person who built the work instead of just the folks cutting checks?`,
                why: `Gives concrete differentiation for ${stage} comparison tables.`
            },
            {
                tag: '4. Measurable Proof Point',
                q: `Can you share one anonymized customer win—like latency saved, hours cut, or risk reduced—that best proves our approach to ${topic}?`,
                why: 'Supplies factual statistics that both buyers and AI Overviews love to cite.'
            },
            {
                tag: '5. Who Should NOT Buy Yet',
                q: `If an engineering leader is evaluating ${topic} right now, what is one sign they are not ready for a platform like ours yet?`,
                why: 'Radical honesty immediately separates authoritative B2B content from sales fluff.'
            }
        ]
    },
    product: {
        id: 'product',
        label: 'Product Manager',
        angle: 'Differentiated workflows, roadmap logic, and UX trade-offs',
        questions: (topic, stage) => [
            {
                tag: '1. Why We Built It This Way',
                q: `What frustrating workflow gap around ${topic} originally forced our product team to design this capability differently?`,
                why: 'Turns a dry feature list into a clear product story.'
            },
            {
                tag: '2. The "Aha" Moment',
                q: `During onboarding for ${topic}, which single screen or automated step makes customers say, "Wait, it does that automatically?"`,
                why: 'Pinpoints the exact screenshot or GIF our designer should feature above the fold.'
            },
            {
                tag: '3. Legacy Trade-Off',
                q: `If a team tries to stitch ${topic} together with spreadsheets or legacy add-ons instead, where does the manual work pile up first?`,
                why: `Frames the cost of inaction cleanly for ${stage} decision-makers.`
            },
            {
                tag: '4. Customer Adoption Tip',
                q: `What separates teams who get ROI from ${topic} in 30 days versus teams who stall out?`,
                why: 'Adds actionable practitioner advice that increases time on page.'
            },
            {
                tag: '5. Plain-English Summary',
                q: `If you had 20 seconds in an elevator with a CFO, how would you explain why our take on ${topic} saves real budget?`,
                why: 'Produces a crisp 40-word lead summary ideal for AI answer engines.'
            }
        ]
    },
    sales: {
        id: 'sales',
        label: 'VP of Sales / Account Exec',
        angle: 'Live buyer objections, procurement friction, and deal triggers',
        questions: (topic, stage) => [
            {
                tag: '1. Trigger Event',
                q: `What specific pain or executive fire drill usually happens the week before a prospect searches for ${topic} and books a demo?`,
                why: 'Locks in the exact opening hook so buyers immediately feel understood.'
            },
            {
                tag: '2. Top Skeptical Objection',
                q: `On live discovery calls about ${topic}, what is the toughest pushback prospects throw at us—and what answer actually wins them over?`,
                why: `Turns real call objections into high-converting ${stage} FAQ blocks.`
            },
            {
                tag: '3. Competitive Deal-Breaker',
                q: `When we win a head-to-head deal involving ${topic}, what is the #1 thing the buyer says tipped the decision in our favor?`,
                why: 'Anchors the comparison matrix on criteria that actually close revenue.'
            },
            {
                tag: '4. Champion Ammo for the CFO',
                q: `What numbers or proof points does our internal champion need from us to get ${topic} approved by Finance or Legal?`,
                why: 'Guides the exact CTA or downloadable ROI checklist to place on the page.'
            },
            {
                tag: '5. Common Buyer Myth',
                q: `What misconception about pricing, switching time, or ${topic} keeps slowing down deals that we should clear up publicly on our site?`,
                why: 'Eliminates hidden friction before prospects even fill out a form.'
            }
        ]
    },
    exec: {
        id: 'exec',
        label: 'Founder / C-Suite Leader',
        angle: 'Category point of view, market shift, and contrarian thesis',
        questions: (topic, stage) => [
            {
                tag: '1. The Industry Shift',
                q: `Why does the old playbook for ${topic} no longer work in 2026—what changed in the market?`,
                why: 'Establishes executive thought leadership instead of repeating Wikipedia definitions.'
            },
            {
                tag: '2. Contrarian Take',
                q: `What common "best practice" around ${topic} do you think most B2B teams get completely wrong?`,
                why: 'Creates quotable LinkedIn pull-quotes and genuine editorial authority.'
            },
            {
                tag: '3. Boardroom Stakes',
                q: `How do the sharpest CEOs and VPs you talk to measure success on ${topic} at the board level?`,
                why: `Elevates ${stage} messaging to budget-holders.`
            },
            {
                tag: '4. Real-World Lesson',
                q: `Tell me a quick 30-second story of a company that nailed—or botched—${topic}, and what you took away from it.`,
                why: 'Human anecdotes dramatically boost reader engagement and shareability.'
            },
            {
                tag: '5. One Prediction',
                q: `Twelve months from now, what will separate category winners from laggards on ${topic}?`,
                why: 'Gives the article a memorable closing takeaway and forward-looking hook.'
            }
        ]
    }
};

export const FUNNEL_STAGES = [
    { id: 'BOFU Comparison', label: 'BOFU Comparison / Solution' },
    { id: 'MOFU Playbook', label: 'MOFU Technical Playbook' },
    { id: 'TOFU Thought Leadership', label: 'TOFU Executive POV' }
];

export const NUDGE_SCRIPTS = {
    day3: {
        id: 'day3',
        label: 'Day 3 (Gentle)',
        tone: 'Warm, helpful, zero guilt',
        whenToUse: 'Use 3 business days after sharing a draft—point them to just 2 specific spots so reviewing takes 4 minutes instead of 40.',
        build: ({ smeName, topic, deadline }) =>
            `Hey ${smeName}! Floating the "${topic}" draft back to the top of your inbox so it doesn't get buried.\n\nNo need to line-edit the whole doc—if you just have 4 minutes to double-check the technical table on page 2 and the highlighted quote in section 3, we'll handle all the polish. Aiming to lock edits by ${deadline} so we stay on track for this month's publishing sprint!`
    },
    day7: {
        id: 'day7',
        label: 'Day 7 (Frictionless)',
        tone: 'Offer an easier channel (voice memo or 5-min huddle)',
        whenToUse: 'Use after a full week of silence—remove the homework feel by offering a 5-minute verbal sanity check instead of Google Doc edits.',
        build: ({ smeName, topic, deadline }) =>
            `Hi ${smeName} — totally know how packed your sprint is this week! Instead of making you read the full "${topic}" Google Doc, would it be easier if I sent a 2-minute Loom walking through just the 3 technical claims, or grabbed 5 minutes after standup tomorrow?\n\nHappy to do the heavy lifting on edits—just want to make sure your expertise is represented accurately before our ${deadline} target.`
    },
    day10: {
        id: 'day10',
        label: 'Day 10+ (Auto-Publish Option)',
        tone: 'Calm, respectful, protects campaign timeline',
        whenToUse: 'Use when a stalled review threatens the client\'s quarterly goal—give a clear passive sign-off window (aligned with your main marketing POC).',
        build: ({ smeName, topic, deadline }) =>
            `Hey ${smeName} — quick timeline check on the "${topic}" piece so we protect our Q4 publishing goal. Our content and SEO team has completed full QA and verified all public product specs.\n\nIf you have any must-change technical corrections, drop a quick comment in the doc by ${deadline} at 3 PM. Otherwise, we'll treat it as good-to-go and schedule it live (and we can always tweak any sentence after publish in 2 minutes). Thanks again!`
    }
};
