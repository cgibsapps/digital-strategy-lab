export const CAMPAIGNS = {
    foundersGala: {
        id: 'foundersGala',
        label: 'Doomerist Consumerist Annual Impact Gala',
        urlPath: 'giving.doomeristconsumerist.org/founders-gala',
        audience: 'Major donors, alumni leaders & corporate sponsors',
        goal: 'Drive table sponsorships, individual tickets & scholarship gifts',
        beforeFlyer: {
            title: '2026 Annual Founders Day Gala — Tickets Now Available',
            body: 'Join the Office of Development and Alumni Relations on March 14 at the Grand Ballroom for our annual celebration. Doors open at 6:00 PM. Black tie optional. Sponsorship tiers start at $5,000. Please click the PDF link below for parking directions and form instructions.',
            flaws: [
                'Leads with logistics (doors, dress code) instead of why the scholarship fund matters.',
                'Forces mobile alumni to pinch-zoom a static PDF flyer for sponsorship tiers.',
                'Zero student voices, zero historical pride, and no quick gift option for alumni who cannot attend in person.'
            ]
        },
        modules: [
            {
                id: 'hero',
                slot: 'Section 1 • Above the Fold',
                title: 'Impact-First Hero & Dual Action Bar',
                preview: '"100% of Gala Proceeds Fund First-Gen Scholarships" + side-by-side [Reserve Seats] and [Give From Afar] buttons.',
                whyWorks: 'Heatmaps and GA4 click data show over half of alumni visitors cannot travel to campus—pairing a "Give From Afar" button right beside "Reserve Seats" captures donors who otherwise bounce immediately.',
                behaviorInsight: 'Donors decide in 5 seconds whether an event is an exclusive dinner or a mission they can join.',
                reusability: 'Hero headline and stat lockup repurpose directly as the Mailchimp appeal header and LinkedIn banner.',
                kpi: 'Above-the-fold CTA click rate & non-attendee online gift share'
            },
            {
                id: 'video',
                slot: 'Section 2 • Emotional Momentum',
                title: '60-Second Previous-Year Recap Video (Captioned)',
                preview: 'Embedded silent-preview highlight reel with WCAG closed captions and a plain-text transcript toggle.',
                whyWorks: 'Showing joyful alumni reunions and standing-ovation scholarship moments proves social proof faster than three paragraphs of formal event copy.',
                behaviorInsight: 'Video increases average time on page by 40%+ and warms cold email clickers before they see ticket pricing.',
                reusability: 'Slice into three 15-second vertical Instagram/LinkedIn reels for the 3-week countdown.',
                kpi: 'Video play-to-50% completion rate & scroll depth'
            },
            {
                id: 'timeline',
                slot: 'Section 3 • Institutional Heritage',
                title: 'Interactive Historical Photo Timeline',
                preview: 'Scannable milestone strip pairing archival campus photos with modern student scholars.',
                whyWorks: 'Alumni give out of identity and pride. Connecting decades of legacy directly to today\'s students bridges generational affinity across 1970s and 2020s graduates.',
                behaviorInsight: 'Sourcing archival photography from University Libraries builds cross-campus ownership and gives alumni content worth sharing with classmates.',
                reusability: 'Each milestone card becomes a standalone Throwback Thursday social post linking back to the hub.',
                kpi: 'Social referral shares & repeat visits from alumni networks'
            },
            {
                id: 'quotes',
                slot: 'Section 4 • Tangible Proof',
                title: 'Student Impact Spotlight & Scholarship Math',
                preview: 'Real student portraits + direct quote + clear gift ladder ($250 Books -> $2,500 Emergency Retention -> $10,000 Named Scholar).',
                whyWorks: 'Replacing vague "general support" with concrete student outcomes removes donor skepticism and lifts average online gift size.',
                behaviorInsight: 'One specific student story consistently outperforms abstract statistics in fundraising A/B tests.',
                reusability: 'Quote cards drop cleanly into Mailchimp segmented donor appeals and printed ballroom programs.',
                kpi: 'Conversion rate to giving form & average gift amount'
            },
            {
                id: 'mobileCta',
                slot: 'Section 5 • Frictionless Conversion',
                title: 'Sticky Mobile Gift CTA & Sponsor Inquiry Strip',
                preview: 'High-contrast accessible bottom bar on mobile + one-click Corporate Sponsorship Deck request.',
                whyWorks: 'Over 65% of alumni email clicks happen on smartphones. Keeping the primary giving button within thumb reach prevents drop-off after reading long stories.',
                behaviorInsight: 'Separating quick individual gifts from corporate table inquiries keeps each form short and tailored.',
                reusability: 'Standardized Drupal component adopted as the permanent blueprint for all annual signature events.',
                kpi: 'Mobile gift completion rate & sponsor lead form submissions'
            }
        ],
        assets: [
            { id: 'a1', dept: 'University Archives', item: '6–8 high-res historical gala & campus photos with dates and photo credits' },
            { id: 'a2', dept: 'Student Affairs / Financial Aid', item: '3 verified scholarship recipient quotes + signed media release forms' },
            { id: 'a3', dept: 'Central Comms / Video Team', item: '60-second captioned highlight reel from last year\'s gala' },
            { id: 'a4', dept: 'Advancement Services', item: 'Tested online giving form URL with pre-filled fund code & UTM tracking' },
            { id: 'a5', dept: 'Corporate Relations', item: 'Approved sponsorship tier benefits table (HTML text, not trapped in a PDF)' },
            { id: 'a6', dept: 'Event Operations', item: 'Final venue accessibility, parking, and dietary FAQ notes' }
        ]
    },

    givingDay: {
        id: 'givingDay',
        label: '24-Hour Giving Day',
        urlPath: 'giving.doomeristconsumerist.org/giving-day',
        audience: 'Broad alumni base, young alumni, faculty, staff & parents',
        goal: 'Maximize donor participation count & unlock matching challenge gifts',
        beforeFlyer: {
            title: 'Support Our Annual Day of Giving — Donate Today',
            body: 'Our annual 24-hour fundraising campaign is underway. Every gift of any size supports excellence across our colleges and schools. Click the link below to access the general university giving portal and select your designation from the dropdown menu of 140 funds.',
            flaws: [
                'Dropdown of 140 fund codes creates instant decision paralysis and form abandonment.',
                'No live matching-challenge urgency or visible progress milestones.',
                'Misses peer-to-peer alumni ambassador sharing tools that drive 30%+ of Giving Day gifts.'
            ]
        },
        modules: [
            {
                id: 'hero',
                slot: 'Section 1 • Real-Time Urgency',
                title: 'Match-Challenge Progress Strip & 3-Click Quick Give',
                preview: '"184 Donors Needed to Unlock $50,000 Alumni Match" + preset $25 / $50 / $100 buttons.',
                whyWorks: 'Young alumni care about collective momentum more than dollar totals. Framing gifts around unlocking a match makes a $25 donation feel multiplied.',
                behaviorInsight: 'Pre-selected giving buttons cut decision time and significantly reduce mobile checkout drop-off.',
                reusability: 'Progress milestones update cleanly across email afternoon check-ins and Instagram Stories.',
                kpi: 'Unique donor participation count & checkout completion rate'
            },
            {
                id: 'funds',
                slot: 'Section 2 • Guided Choice',
                title: 'Curated 6-Card Priority Fund Picker',
                preview: 'Visual cards for Student Emergency Fund, Athletics, STEM, Arts, Nursing & Library—with pre-tagged giving URLs.',
                whyWorks: 'Replacing a 140-item dropdown with 6 clear priority cards (plus a clean search fallback) lifts conversion by eliminating choice overload.',
                behaviorInsight: 'Donors convert fastest when they can immediately click the school or cause they remember fondly.',
                reusability: 'Each card URL powers segmented Mailchimp blasts tailored by alumni college/major.',
                kpi: 'Card click-through rate by college/school segment'
            },
            {
                id: 'ambassador',
                slot: 'Section 3 • Viral Reach',
                title: 'One-Click Alumni Ambassador Social Kit',
                preview: 'Pre-written LinkedIn/Instagram captions, branded square graphics, and personal referral link copy button.',
                whyWorks: 'Peer asks from classmates outperform institutional posts by 3x–5x. Removing friction makes busy alumni actually share.',
                behaviorInsight: 'Supporters love sharing why they gave when the graphic and copy take 10 seconds to post.',
                reusability: 'Can be refreshed every year with minimal design hours.',
                kpi: 'Ambassador toolkit downloads & referral-attributed gifts'
            },
            {
                id: 'quotes',
                slot: 'Section 4 • Fast Proof',
                title: 'Micro-Impact Ticker ("What $50 Funds Today")',
                preview: 'Concrete everyday examples: lab coats, emergency textbooks, travel stipends for student researchers.',
                whyWorks: 'Convinces first-time and young alumni that modest gifts create immediate, visible campus impact.',
                behaviorInsight: 'Tangible micro-outcomes double conversion among first-time donors.',
                reusability: 'Doubles as SMS and mid-day social reminder copy.',
                kpi: 'First-time donor conversion rate'
            }
        ],
        assets: [
            { id: 'g1', dept: 'Annual Giving Team', item: 'Confirmed matching-gift donor rules, dollar caps, and unlock times' },
            { id: 'g2', dept: 'College Deans / Units', item: 'Top 6 featured priority fund descriptions & direct pre-tagged URLs' },
            { id: 'g3', dept: 'Alumni Engagement', item: 'List of 25 volunteer class ambassadors ready to share the digital toolkit' },
            { id: 'g4', dept: 'Central Comms / Design', item: 'Brand-approved square social graphics & email header variants' }
        ]
    },

    scholarshipDrive: {
        id: 'scholarshipDrive',
        label: 'Scholarship Endowment Drive',
        urlPath: 'giving.doomeristconsumerist.org/first-gen-scholars',
        audience: 'Planned-giving prospects, alumni benefactors & foundation officers',
        goal: 'Generate major-gift inquiries, multi-year pledges & retention grants',
        beforeFlyer: {
            title: 'Invest in Student Scholarships',
            body: 'Scholarships help deserving students afford tuition. Donors interested in establishing an endowed fund may contact the Office of Major Gifts by phone during regular business hours.',
            flaws: [
                'Forces prospective major donors to make a cold phone call with zero context on minimums or outcomes.',
                'Shows no retention statistics or proof of how previous scholarship funds changed graduation rates.',
                'Lacks a low-friction "Request a Stewardship Conversation" form for busy executives.'
            ]
        },
        modules: [
            {
                id: 'hero',
                slot: 'Section 1 • Strategic Case',
                title: 'Outcomes-First Headline & Verified Retention Stat',
                preview: '"92% On-Time Graduation Rate Among Emergency-Grant Scholars" + clear case summary.',
                whyWorks: 'Philanthropic investors evaluate ROI and stewardship rigor before scheduling a gift officer meeting.',
                behaviorInsight: 'Leading with verified outcomes immediately builds institutional trust with analytical donors.',
                reusability: 'Serves as the anchor opening slide for gift officer prospect decks.',
                kpi: 'Scroll depth & Stewardship Guide downloads'
            },
            {
                id: 'quotes',
                slot: 'Section 2 • Human Return',
                title: 'Scholar-to-Alumnus Career Arc Stories',
                preview: '3 concise profiles showing where past scholarship recipients work today—and how they now mentor current students.',
                whyWorks: 'Demonstrates generational return on investment rather than one-time charity.',
                behaviorInsight: 'Major donors want confidence that their gift compounds over decades.',
                reusability: 'Adapts directly into quarterly donor stewardship newsletters.',
                kpi: 'Profile engagement & major-gift inquiry conversion'
            },
            {
                id: 'options',
                slot: 'Section 3 • Clear Pathways',
                title: '3-Path Giving Matrix (Immediate, Endowed, Planned)',
                preview: 'Plain-English comparison of Current-Use Scholarships, Named Endowments, and Estate/IRA gifts.',
                whyWorks: 'Demystifies complex planned-giving options in plain language so donors self-identify their preferred path.',
                behaviorInsight: 'Removing financial jargon encourages prospects to raise their hand online.',
                reusability: 'Eliminates repetitive explanation emails for gift officers.',
                kpi: 'Qualified gift-officer consultation requests'
            }
        ],
        assets: [
            { id: 's1', dept: 'Institutional Research', item: 'Verified first-gen graduation & retention rate statistics' },
            { id: 's2', dept: 'Major Gifts / Gift Planning', item: 'Plain-English minimum thresholds for current-use vs. endowed funds' },
            { id: 's3', dept: 'Alumni Relations', item: '3 alumni career-outcome spotlights with approved portraits' },
            { id: 's4', dept: 'Advancement CRM Team', item: 'Direct notification routing so inquiry forms alert gift officers within 1 hour' }
        ]
    },

    alumniWeekend: {
        id: 'alumniWeekend',
        label: 'Alumni Homecoming Weekend',
        urlPath: 'alumni.doomeristconsumerist.org/homecoming',
        audience: 'Returning alumni, reunion classes & local alumni families',
        goal: 'Simplify mobile schedules, boost registrations & weave in reunion class giving',
        beforeFlyer: {
            title: 'Homecoming 2026 Master Schedule (Download 8-Page PDF)',
            body: 'Welcome back to campus! Please download our attached 8-page PDF booklet for all weekend events, class reception rooms, shuttle times, and campus maps.',
            flaws: [
                'Unreadable 8-page PDF fails alumni standing outside on campus with a smartphone.',
                'Mixes 50 events together with no filter for milestone reunion classes or family-friendly activities.',
                'Misses the natural warm moment during registration to add an optional Reunion Class Gift.'
            ]
        },
        modules: [
            {
                id: 'hero',
                slot: 'Section 1 • Mobile Wayfinding',
                title: 'Fast Action Hub (Register • Weekend Schedule • Campus Map)',
                preview: 'Three big thumb-friendly buttons above the fold built specifically for alumni checking phones on campus.',
                whyWorks: 'On event weekend, 80%+ of traffic is mobile alumni looking for room numbers, parking, or registration check-in.',
                behaviorInsight: 'Reducing on-site friction boosts overall alumni satisfaction and repeat attendance next year.',
                reusability: 'QR codes on campus banners and lanyards point straight to this mobile hub.',
                kpi: 'Mobile task completion & reduced help-desk questions'
            },
            {
                id: 'schedule',
                slot: 'Section 2 • Personalized Discovery',
                title: 'Filterable HTML Schedule by Day & Reunion Milestone',
                preview: 'Accessible filter tabs (Friday / Saturday / Sunday • Family-Friendly • Milestone Classes) replacing the 8-page PDF.',
                whyWorks: 'HTML schedules are searchable on Google, WCAG screen-reader compliant, and updateable in 30 seconds if rain moves an event indoors.',
                behaviorInsight: 'Live CMS updates prevent confusion when weather or room assignments change last minute.',
                reusability: 'Replaces reprinted paper flyers and lowers print production costs.',
                kpi: 'Schedule filter usage & registration clicks'
            },
            {
                id: 'classGift',
                slot: 'Section 3 • Warm Giving Bridge',
                title: 'Reunion Class Gift Honor Roll & Optional Add-On',
                preview: 'Friendly class-year participation leaderboard paired with an optional $25–$100 Reunion Gift checkbox.',
                whyWorks: 'Pairs peak nostalgic goodwill with gentle peer competition among milestone classes.',
                behaviorInsight: 'Alumni are far more likely to make a reunion gift while actively registering to see classmates.',
                reusability: 'Feeds directly into post-weekend thank-you email segmentation.',
                kpi: 'Percentage of registrants adding a reunion gift'
            }
        ],
        assets: [
            { id: 'w1', dept: 'Alumni Events Team', item: 'Finalized schedule spreadsheet (event title, day, time, building, accessibility notes)' },
            { id: 'w2', dept: 'Campus Operations / Transit', item: 'Verified parking garage links & ADA shuttle route details' },
            { id: 'w3', dept: 'Class Giving Officers', item: 'Milestone reunion class goals & volunteer chair quotes' },
            { id: 'w4', dept: 'University Photography', item: '4 vibrant, diverse crowd photos from last year\'s weekend (optimized <200KB)' }
        ]
    }
};
