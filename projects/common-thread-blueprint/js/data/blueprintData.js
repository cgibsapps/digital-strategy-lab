export const COMPETITORS = {
    swipe: {
        id: "swipe",
        label: "Swipe Apps (Hinge / Bumble)",
        failureHeadline: "High volume, low signal, endless texting limbo",
        failureBody: "People make split-second judgments on curated photos, match with dozens of profiles they never meet, and burn out on repetitive 'How was your weekend?' chats.",
        ctFixHeadline: "Skip straight to a curated Thursday night",
        ctFixBody: "No swiping, no pen-pal stage, and no appearance pre-filtering. Your answers do the quiet work beforehand so everyone in the room already clears a real compatibility bar."
    },
    speed: {
        id: "speed",
        label: "Traditional Blind Speed Dating",
        failureHeadline: "Random rooms & 5-minute job interviews",
        failureBody: "Anyone with a ticket gets paired with anyone else in the room, forcing 12 repeats of 'Where are you from? What do you do?'—and choice overload triggers a rejection mind-set after ~12 rounds.",
        ctFixHeadline: "Soft-75% pools + 3 live bonding points",
        ctFixBody: "Rooms cap at 16 (or 24 max in DC) clustered for compatibility, and each round surfaces 3 app-curated shared talking points so you skip straight to good conversation."
    },
    mystery: {
        id: "mystery",
        label: "Mystery Dinner Clubs (e.g., 222 / Timeleft)",
        failureHeadline: "Velvet-rope mystery & vague social outcomes",
        failureBody: "Leaning on dark, secretive branding and cryptic SMS drops can feel intimidating or performative—and big mixed dinners often leave people unsure who is actually open to dating vs. just grabbing food.",
        ctFixHeadline: "Sunlit, neighborly & honest about intent",
        ctFixBody: "Common Thread feels like a warm neighborhood hangout hosted by a thoughtful friend. Romance-forward without boxing anyone in—backed by private next-morning Spark / Friend / Pass matching."
    }
};

export const COMPARISON_ROWS = [
    {
        dimension: "Pre-Event Effort",
        swipe: "Hours of swiping & texting",
        speed: "Almost none (completely random)",
        mystery: "Short quiz + cryptic SMS wait",
        ct: "5-min honest trade-off quiz + 2-3 playful room teasers"
    },
    {
        dimension: "Appearance Bias",
        swipe: "Extreme (photo-first filtering)",
        speed: "None beforehand, awkward walk-in",
        mystery: "Photo-blind, often opaque vetting",
        ct: "Peer-blind until walk-in, platform-verified behind the scenes"
    },
    {
        dimension: "Compatibility Math",
        swipe: "Engagement-driven algorithms",
        speed: "Zero filtering beyond age bracket",
        mystery: "Black-box dinner table grouping",
        ct: "Soft-75% cluster optimizer (scores hidden live to avoid scoreboards)"
    },
    {
        dimension: "Conversation Depth",
        swipe: "Stalled small talk over text",
        speed: "Repeated resume small talk",
        mystery: "Group table dynamics (loudest wins)",
        ct: "1-on-1 rounds with 3 curated bonding points + group wind-down"
    },
    {
        dimension: "Room Size & Energy",
        swipe: "Infinite scroll (choice paralysis)",
        speed: "Often 30-40+ (rejection mind-set)",
        mystery: "6-person table (all eggs in 1 basket)",
        ct: "16 standard / 24 DC max (8-12 rounds protects openness)"
    },
    {
        dimension: "After-Rounds Transition",
        swipe: "N/A — hard to move IRL",
        speed: "Abrupt ending, awkward lingering",
        mystery: "Optional bar hop with strangers",
        ct: "Pre-arranged neighborhood activity + unlocked mystery clue game"
    },
    {
        dimension: "Next-Morning Follow-Through",
        swipe: "High ghosting rate",
        speed: "Paper scorecard or awkward asks",
        mystery: "Group chat fade-out",
        ct: "Private Spark/Friend/Pass vote + 72h chat with tailored DC date spot"
    }
];

export const JOURNEY_STAGES = [
    {
        id: "quiz",
        step: "Stage 1",
        label: "Anti-Steering Quiz",
        phoneHeader: "Common Thread • Onboarding",
        phoneTitle: "Pick the trade-off that actually sounds like you.",
        phoneSub: "No 'Strongly Agree' sliders. Every answer is respectable—just honest.",
        phoneBlocks: [
            {
                title: "Q4 of 10 • Saturday Morning Reality",
                body: "Your ideal Saturday starts with: (A) Coffee on the porch and zero plans until noon, or (B) Farmers market by 9 AM with a rough game plan for the afternoon.",
                tone: ""
            },
            {
                title: "Why we ask like this",
                body: "Balanced trade-offs stop people from answering like their 'ideal dating profile' and surface real lifestyle rhythm.",
                tone: "is-sage"
            }
        ],
        chips: [{ text: "5 min total", cls: "" }, { text: "Scores stay private", cls: "friend" }],
        research: "Psychometric critique of standard dating questionnaires shows Likert scales ('I love adventure: 5/5') suffer from heavy social-desirability skew. Forced-choice trade-offs capture true compatibility variance.",
        uxRule: "Shuffle option order per user (Fisher-Yates), keep all choices equal word length, and show zero 'compatibility score' labels during intake.",
        toneCheck: "Warm and candid instead of clinical or mystical—feels like bantering with a friend over coffee, not applying to a secret society.",
        kpi: "Quiz completion rate (>85%) & option skew audit (no choice >75%)."
    },
    {
        id: "vault",
        step: "Stage 2",
        label: "Vault Verification",
        phoneHeader: "Safety Check • Peer-Blind Vault",
        phoneTitle: "Prove you're real. Stay mystery-free to the room.",
        phoneSub: "Other attendees never see this photo before walk-in—only our host checks you in at the door.",
        phoneBlocks: [
            {
                title: "✓ SMS & 21+ Gate Passed",
                body: "One real human per phone number. Number never shared with attendees.",
                tone: "is-sage"
            },
            {
                title: "✓ Solo Face Photo + 3-Sec Liveness Check",
                body: "GPS/EXIF metadata stripped automatically. Raw liveness video auto-purges after verification.",
                tone: "is-accent"
            }
        ],
        chips: [{ text: "Hidden from peers", cls: "friend" }, { text: "Door match only", cls: "" }],
        research: "Photo-blind speed dating (Eastwick & Finkel) removes premature physical filtering, but trust collapses if attendees worry about bots, catfishing, or stand-ins. Separating platform verification from peer visibility solves both.",
        uxRule: "Explain in plain English WHO sees the photo (only the host at check-in), WHY it is required, and WHEN verification audit frames are deleted.",
        toneCheck: "Direct, transparent safety—no sketchy fine print, no creepy surveillance feel, no pretending verification guarantees everything.",
        kpi: "Verification pass time (<45 sec) & zero stand-in/no-show fraud."
    },
    {
        id: "tease",
        step: "Stage 3",
        label: "Day-Before Tease",
        phoneHeader: "Wednesday 6:00 PM • Dupont Circle",
        phoneTitle: "Your Thursday pool is locked in (16 locals).",
        phoneSub: "7:00 PM at Kramers Courtyard Lounge. Here are 3 fun facts floating around your room—no memorization needed:",
        phoneBlocks: [
            {
                title: "Inside Tomorrow's Room",
                body: "• Two people who ran the Marine Corps Marathon\n• Three passionate cilantro skeptics\n• Someone who once lived on a sailboat for a summer",
                tone: "is-accent"
            },
            {
                title: "What to expect",
                body: "8 relaxed 6-minute chats with curated prompts, then team trivia & wine together at 8:15 PM.",
                tone: ""
            }
        ],
        chips: [{ text: "Dupont Circle", cls: "" }, { text: "7:00 PM Sharp", cls: "coral" }],
        research: "Sending 8–12 individual anonymous clue pairs beforehand creates cognitive homework that hurts live presence. Three pool-wide highlights build anticipation without burden.",
        uxRule: "Reveal the exact neighborhood venue 24 hours ahead (not 20 minutes before) so DC commuters can plan Metro or walking routes stress-free.",
        toneCheck: "Deliberately less cryptic than 222—clear schedule, real neighborhood, zero 'wait by the alley for a secret text' stress.",
        kpi: "Show-up rate (>92% with paid ticket + clear 24h logistics)."
    },
    {
        id: "live",
        step: "Stage 4",
        label: "Live 3-Point Card",
        phoneHeader: "Round 3 of 8 • Table 4 • 05:42 left",
        phoneTitle: "Say hi to Maya",
        phoneSub: "Compatibility scores stay hidden so you can just enjoy the moment. Jump in anywhere:",
        phoneBlocks: [
            {
                title: "3 Things You Two Should Bond Over",
                body: "1. Both of you would pick a neighborhood street-food crawl over a 3-hour tasting menu.\n2. You both recharge fastest with a long weekend walk in Rock Creek Park.\n3. Neither of you can resist a good low-stakes trivia debate.",
                tone: "is-sage"
            }
        ],
        chips: [{ text: "Scores Hidden", cls: "" }, { text: "Skip small talk", cls: "coral" }],
        research: "Hiding numeric match percentages during live interaction prevents confirmation bias and scoreboard thinking, while surfacing 3 shared anchors accelerates self-disclosure.",
        uxRule: "Zero rating buttons during the round—phones stay face-down after a 10-second glance so people actually make eye contact.",
        toneCheck: "Playful, conversational prompts written like a friend introducing two people at a house party.",
        kpi: "Post-event 'conversation felt natural' rating (>=4.5 / 5)."
    },
    {
        id: "after",
        step: "Stage 5",
        label: "Clue Game & Next-Morning Reveal",
        phoneHeader: "Group Hang + Friday 9:00 AM Reveal",
        phoneTitle: "Unwind together, then pick privately tomorrow.",
        phoneSub: "Mystery clues unlock during the group activity; private Spark / Friend / Pass votes open next morning.",
        phoneBlocks: [
            {
                title: "Group Activity Bonus: Mystery Clue Card",
                body: "Find the person in the room who shares your love of rainy-day cooking—but strongly disagrees with your take on early flights.",
                tone: "is-accent"
            },
            {
                title: "Friday 9 AM • Mutual Spark with Maya!",
                body: "72-hour chat unlocked. Suggested DC spot based on your overlap: Sunday morning pastries at Yellow + walk through Georgetown.",
                tone: "is-sage"
            }
        ],
        chips: [{ text: "Spark", cls: "spark" }, { text: "Friend", cls: "friend" }, { text: "Pass", cls: "" }],
        research: "Private double-opt-in protects selective liking (Eastwick et al.), a 12–24h window lets the group hang count, and pre-loading a concrete local suggestion combats the 70%+ first-to-second date drop-off.",
        uxRule: "Separate Spark (romantic) from Friend (platonic) cleanly so curious or non-exclusive attendees never feel boxed in or misunderstood.",
        toneCheck: "Honest, gentle, and action-oriented—helps good connections actually turn into a real second hangout.",
        kpi: "Mutual match rate (>55% get >=1 Spark/Friend) & 72h date conversion."
    }
];

export const TRUST_LAYERS = [
    {
        id: "sms",
        step: "Layer 1",
        name: "Phone & 21+ Gate",
        peerView: "Completely invisible. Other attendees only ever see your first name on night-of cards.",
        platformCheck: "SMS one-time code + real day-to-day name + age gate (21+ for bar/wine-bar events) mapped to a salted hash so banned accounts cannot quietly recreate profiles.",
        privacyPolicy: "Phone numbers are never exposed to other users or third-party marketers; used strictly for one-person-one-account enforcement and day-of venue alerts."
    },
    {
        id: "vault",
        step: "Layer 2",
        name: "Vault Photo & Active Liveness",
        peerView: "Locked away before the event. Peers stay 100% photo-blind until walk-in (optional unlock ONLY after a mutual next-morning match as a memory aid).",
        platformCheck: "One clear solo face photo verified against a 3-second real-time liveness prompt (gentle head turn) to stop stolen pics, AI deepfakes, and bot signups.",
        privacyPolicy: "GPS/device EXIF metadata is stripped automatically upon upload. Raw liveness video frames auto-purge within 24 hours once verification passes."
    },
    {
        id: "door",
        step: "Layer 3",
        name: "Host Check-In & Optional ID",
        peerView: "Fast, friendly 10-second hello at the door—feels like checking in at a cozy neighborhood supper club, never like airport TSA.",
        platformCheck: "The Common Thread host matches the attendee's face against their private vault photo at check-in so no stand-ins enter. Commercial scale adds third-party government ID verification.",
        privacyPolicy: "When ID verification is enabled at scale, a specialist vendor processes the ID and returns only a pass/fail token—zero raw government ID images live on Common Thread servers."
    },
    {
        id: "hygiene",
        step: "Layer 4",
        name: "Vetted Venues & Honest Framing",
        peerView: "Clear, plain-English community norms shown at ticket purchase plus a discreet 1-tap 'Flag an Issue to Host' button during or after the night.",
        platformCheck: "Paid tickets ($35–$45) cut flake rates sharply, events happen only in well-lit public neighborhood DC venues, and a trained host stays on-site through the group activity.",
        privacyPolicy: "Verification is framed honestly as identity and accountability evidence—not a blanket safety guarantee—backed by real human moderation and clear deletion rights."
    }
];

export const DC_VENUE_PRESETS = [
    {
        id: "admo",
        label: "Adams Morgan Wine Bar (16 seats)",
        poolSize: 16,
        ticketPrice: 38,
        venueFee: 120,
        activityPerPerson: 6,
        verificationPerPerson: 1.5,
        hostStipend: 150,
        noShowPct: 6
    },
    {
        id: "dupont",
        label: "Dupont Book-Bar Courtyard (24 seats)",
        poolSize: 24,
        ticketPrice: 42,
        venueFee: 200,
        activityPerPerson: 7,
        verificationPerPerson: 1.5,
        hostStipend: 200,
        noShowPct: 8
    },
    {
        id: "shaw",
        label: "Shaw Craft Lounge — Off-Peak Tue (16 seats)",
        poolSize: 16,
        ticketPrice: 35,
        venueFee: 0,
        activityPerPerson: 5,
        verificationPerPerson: 1.5,
        hostStipend: 140,
        noShowPct: 6
    },
    {
        id: "caphill",
        label: "Capitol Hill Board-Game Café (24 seats)",
        poolSize: 24,
        ticketPrice: 40,
        venueFee: 150,
        activityPerPerson: 8,
        verificationPerPerson: 1.5,
        hostStipend: 180,
        noShowPct: 5
    }
];
