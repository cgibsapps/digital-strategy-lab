export function diagnoseFunnel(gauges) {
    const broken = Object.entries(gauges).filter(([, v]) => v === 'red').map(([k]) => k);
    const slipping = Object.entries(gauges).filter(([, v]) => v === 'warn').map(([k]) => k);

    if (broken.length === 0 && slipping.length === 0) {
        return {
            severity: 'green',
            badge: 'All 4 Funnel Layers Healthy',
            title: 'No Active Roadblock — Shift to Scale & Expansion',
            rootCause: 'Visibility, clicks, page conversion, and CRM lead quality are all tracking at or above benchmark. Protect current winners and use your next AsD sync to pitch expansion.',
            optionA: {
                title: 'Option A: Scale Winning BOFU Velocity',
                recommended: true,
                detail: 'Double down on the top-converting comparison and use-case formats already proving strong SQL conversion.'
            },
            optionB: {
                title: 'Option B: Cross-Sell Paid Search Capture',
                recommended: false,
                detail: 'Loop in Paid Media leadership to bid on proven high-converting SEO landing pages ahead of QBR.'
            },
            recommendation: 'Stay proactive: document the winning playbook for QBR and prepare a 2-slide budget expansion pitch with your Associate Director.',
            asanaFixes: [
                'Log winning URL attribution in monthly executive deck.',
                'Prepare QBR expansion brief with Associate Director.',
                'Check CSAT timing for a warm client referral ask.'
            ]
        };
    }

    // Prioritize primary broken layer cleanly
    const primary = broken[0] || slipping[0];
    const multiNote = broken.length > 1
        ? ` (Note: ${broken.length} layers are red simultaneously — sequence fixes upstream to downstream.)`
        : '';

    const playbooks = {
        visibility: {
            severity: broken.includes('visibility') ? 'red' : 'warn',
            badge: 'Root Cause: Layer 1 (Search Visibility)',
            title: 'Impressions & Rankings Dropped — Diagnose Technical Crawl or Decay First',
            rootCause: `Buyers are not seeing the brand on Page 1. Publishing new random articles will not fix an indexation, redirect, or authority bottleneck.${multiNote}`,
            optionA: {
                title: 'Option A: 14-Day Technical & Striking-Distance Rescue Sprint',
                recommended: true,
                detail: 'Pause net-new TOFU posts for 2 weeks; run Screaming Frog crawl to patch broken 301s/canonicals and refresh the top 5 decaying #4–#15 commercial pages.'
            },
            optionB: {
                title: 'Option B: Targeted Digital PR & Backlink Authority Push',
                recommended: false,
                detail: 'Keep existing calendar intact but shift 30% of hours to earning authoritative referring domains to outrank stronger domain competitors.'
            },
            recommendation: 'Recommend Option A first: clear technical crawl blocks and reclaim lost Page 1 rankings immediately, then layer link authority once pages are healthy.',
            asanaFixes: [
                'Run Screaming Frog + Search Console indexation/404 audit within 48 hrs.',
                'Flag top 5 decaying commercial pages for immediate 2026 benchmark refresh.',
                'Present recovery timeline to client alongside Associate Director.'
            ]
        },
        ctr: {
            severity: broken.includes('ctr') ? 'red' : 'warn',
            badge: 'Root Cause: Layer 2 (Click-Through Rate)',
            title: 'High Impressions, Falling Clicks — AI Overviews or Stale SERP Snippets',
            rootCause: `You are still visible in Google Search Console, but searchers are not clicking — typically because Google AI Overviews answer generic queries directly or competitor titles look fresher.${multiNote}`,
            optionA: {
                title: 'Option A: SERP Snippet & Commercial Pivot Sprint',
                recommended: true,
                detail: 'Rewrite title tags/meta descriptions on the top 15 high-impression URLs for buyer differentiation, add AEO citation blocks, and shift new production to click-heavy comparison/pricing pages.'
            },
            optionB: {
                title: 'Option B: Brand & Paid Search Defense Test',
                recommended: false,
                detail: 'Partner with Paid Media to test ad copy above AI Overviews on top 10 revenue keywords while testing organic title lifts.'
            },
            recommendation: 'Recommend Option A right away (zero extra ad spend, measurable CTR lift in 21 days) and brief Paid Media on top commercial terms for QBR.',
            asanaFixes: [
                'Export top 15 high-impression, low-CTR URLs from Google Search Console.',
                'Rewrite title tags & H1s using Pre-Publish SERP Preflight (<=60 chars, clear 2026 value).',
                'Reallocate 50% of next month\'s calendar from glossary definitions to comparison hubs.'
            ]
        },
        conversion: {
            severity: broken.includes('conversion') ? 'red' : 'warn',
            badge: 'Root Cause: Layer 3 (Page-to-Demo CRO)',
            title: 'Conversion Leak — Traffic Is Fine, Pages Are Failing to Convert Buyers',
            rootCause: `This is NOT an SEO traffic problem. Visitors are landing on the site, but weak above-the-fold proof, buried CTAs, or friction-heavy forms are killing demo conversion.${multiNote}`,
            optionA: {
                title: 'Option A: Top-10 Landing Page CRO & CTA Retrofit',
                recommended: true,
                detail: 'Pause 2 planned blog posts this month to redesign the top 10 organic landing pages with inline product visuals, G2 proof, sticky demo CTAs, and low-friction interactive offers.'
            },
            optionB: {
                title: 'Option B: Launch Mid-Funnel Interactive Template Bridge',
                recommended: false,
                detail: 'Keep existing layouts untouched and build an ungated ROI calculator to capture buyers not yet ready for a sales call.'
            },
            recommendation: 'Recommend Option A: lifting conversion on existing traffic from 0.8% to 1.8% more than doubles SQLs in 30 days without waiting 6 months for new rankings.',
            asanaFixes: [
                'Pull GA4 page-level conversion rates & Hotjar/scroll drop-offs on top 10 URLs.',
                'Pair Strategist + Designer to ship above-the-fold CTA & proof upgrades on top 5 pages.',
                'Audit demo form fields with client RevOps to cut unnecessary form friction.'
            ]
        },
        quality: {
            severity: broken.includes('quality') ? 'red' : 'warn',
            badge: 'Root Cause: Layer 4 (Lead Quality / ICP Fit)',
            title: 'Sales Rejecting Leads — Content Is Attracting the Wrong Buyer Tier',
            rootCause: `Traffic and form fills look healthy in GA4, but CRM shows low MQL-to-SQL acceptance because content targets small-business or educational visitors outside the client\'s true ICP.${multiNote}`,
            optionA: {
                title: 'Option A: ICP Keyword Filter & Sales-Aligned BOFU Reset',
                recommended: true,
                detail: 'Audit the last 30 disqualified leads in CRM with the VP of Sales, retire non-ICP keyword clusters, and refocus production exclusively on Enterprise/ICP-qualified comparison and compliance terms.'
            },
            optionB: {
                title: 'Option B: Add Qualifying Copy & Pricing Transparency on Forms',
                recommended: false,
                detail: 'Keep current traffic topics but add explicit "Built for 250+ Employee Teams" framing and starting-price anchors to self-qualify demos.'
            },
            recommendation: 'Recommend combining Option A + quick self-qualifying copy from Option B so Sales immediately feels higher demo quality within 30 days.',
            asanaFixes: [
                'Schedule 20-minute CRM lead-quality audit with client Sales Lead & AsD.',
                'Tag disqualified keyword themes in SEMrush and pause non-ICP blog briefs.',
                'Launch 3 ICP-specific enterprise comparison & architecture briefs.'
            ]
        }
    };

    return playbooks[primary];
}
