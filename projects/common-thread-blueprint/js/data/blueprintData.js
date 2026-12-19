export const COMPETITORS = {
    swipe: {
        id: "swipe",
        label: "Swipe Apps (Hinge / Bumble)",
        failureHeadline: "Lots of swiping, very little real signal",
        failureBody: "People make split-second calls on curated photos, stack up matches they never actually meet, and burn out on the same 'How was your weekend?' small talk over text.",
        ctFixHeadline: "Skip straight to a Thursday night in DC",
        ctFixBody: "No swiping, no texting limbo, and no judging by photos before you meet. Your quiz answers do the quiet work ahead of time so everyone in the room already has real overlap with you."
    },
    speed: {
        id: "speed",
        label: "Traditional Blind Speed Dating",
        failureHeadline: "Random rooms and five-minute job interviews",
        failureBody: "Anyone who buys a ticket gets seated across from anyone else, forcing a dozen repeats of 'Where are you from? What do you do?' Past about 12 rounds, people also hit dating fatigue and start saying no to everyone.",
        ctFixHeadline: "Soft-75% pools plus 3 live talking points",
        ctFixBody: "Rooms cap at 16 (or 24 max in DC) grouped for real compatibility. Each round puts 3 shared talking points on your card so you skip straight past surface-level chatter."
    },
    mystery: {
        id: "mystery",
        label: "Mystery Dinner Clubs (e.g., 222 / Timeleft)",
        failureHeadline: "Velvet-rope mystery and mixed signals",
        failureBody: "Dark, secretive branding and last-minute text drops can feel intimidating or a little performative. Big mixed tables also leave people guessing who is actually open to dating versus just grabbing dinner.",
        ctFixHeadline: "Warm, neighborly, and upfront about intent",
        ctFixBody: "Common Thread feels like a relaxed neighborhood night hosted by a thoughtful friend. It leans romantic without boxing anyone in, backed by private Friday morning Spark, Friend, or Pass picks."
    }
};

export const COMPARISON_ROWS = [
    {
        dimension: "Before the Event",
        swipe: "Hours of swiping and stalled texting",
        speed: "Almost nothing (completely random room)",
        mystery: "Short quiz and a cryptic last-minute text",
        ct: "Honest trade-off quiz plus 3 playful room facts 24 hours ahead"
    },
    {
        dimension: "Photo Bias",
        swipe: "Extreme (looks come first)",
        speed: "Blind beforehand, awkward walk-in",
        mystery: "Photo-blind, often unclear vetting",
        ct: "Photo-blind to other guests until walk-in, verified behind the scenes"
    },
    {
        dimension: "Matching Math",
        swipe: "Built to keep you scrolling",
        speed: "None beyond an age bracket",
        mystery: "Black-box dinner table grouping",
        ct: "Soft-75% compatibility cluster (scores stay hidden live)"
    },
    {
        dimension: "Conversation Depth",
        swipe: "Dry small talk over text",
        speed: "Repeated resume questions",
        mystery: "Group table dynamics where the loudest talker wins",
        ct: "1-on-1 rounds with 3 shared talking points, then a group hangout"
    },
    {
        dimension: "Room Size & Energy",
        swipe: "Endless scroll and choice overload",
        speed: "Often 30 to 40+ people (quick burnout)",
        mystery: "6-person table (all eggs in one basket)",
        ct: "16 standard or 24 DC max (8 to 12 rounds keeps energy up)"
    },
    {
        dimension: "After Rounds End",
        swipe: "Hard to ever move off the app",
        speed: "Abrupt ending and awkward lingering",
        mystery: "Optional bar hop with strangers",
        ct: "Pre-planned neighborhood activity with an unlocked mystery clue game"
    },
    {
        dimension: "Next-Day Follow-Through",
        swipe: "High ghosting rate",
        speed: "Paper scorecard or awkward asks on the spot",
        mystery: "Group chat that fades out fast",
        ct: "Private Spark/Friend/Pass picks and a 72h chat with a tailored DC spot"
    }
];

export const JOURNEY_STAGES = [
    {
        id: "quiz",
        step: "Stage 1",
        label: "Anti-Steering Quiz",
        phoneHeader: "Common Thread • Onboarding",
        phoneTitle: "Pick the trade-off that actually sounds like you.",
        phoneSub: "No 'Strongly Agree' sliders. Every option sounds like a real, thoughtful person.",
        phoneBlocks: [
            {
                title: "Q1 • Saturday Morning Reality",
                body: "Your ideal Saturday starts with: (A) Coffee on the porch and zero plans until noon, or (B) Farmers market by 9 AM with a rough game plan for the afternoon.",
                tone: ""
            },
            {
                title: "Why we ask it this way",
                body: "Balanced trade-offs stop people from answering like their 'best dating profile self' and surface how you actually live.",
                tone: "is-sage"
            }
        ],
        chips: [{ text: "5 min total", cls: "" }, { text: "Scores stay private", cls: "friend" }],
        research: "Standard agree/disagree sliders ('I love adventure: 5/5') push everyone toward the flattering answer. Forced-choice trade-offs pull out honest preferences across lifestyle, values, and interests.",
        uxRule: "Shuffle option order per person, keep every answer roughly the same length, and never show 'personality score' labels during signup.",
        toneCheck: "Warm and candid instead of clinical or cryptic. It should feel like trading honest takes with a friend over coffee.",
        kpi: "Quiz finish rate (>85%) and question balance check (no single choice picked >75% of the time)."
    },
    {
        id: "vault",
        step: "Stage 2",
        label: "Vault Verification",
        phoneHeader: "Safety Check • Peer-Blind Vault",
        phoneTitle: "Prove you're real. Stay blind to the room.",
        phoneSub: "Other guests never see this photo before walk-in. Only your host checks it at the door.",
        phoneBlocks: [
            {
                title: "✓ Phone & 21+ Gate Passed",
                body: "One real person per phone number. Your number is never shared with other guests.",
                tone: "is-sage"
            },
            {
                title: "✓ Solo Face Photo + 3-Sec Liveness Check",
                body: "GPS and device metadata get stripped automatically. Raw liveness video is deleted after verification.",
                tone: "is-accent"
            }
        ],
        chips: [{ text: "Hidden from peers", cls: "friend" }, { text: "Door check only", cls: "" }],
        research: "Photo-blind speed dating (Eastwick & Finkel) removes snap physical filtering, but trust falls apart if people worry about catfishing or stand-ins. Separating platform verification from peer visibility solves both.",
        uxRule: "Spell out in plain English who sees the photo (only your host at check-in), why it is needed, and when verification frames get purged.",
        toneCheck: "Direct, calm safety. No sketchy fine print and no pretending verification guarantees everything.",
        kpi: "Verification time (<45 seconds) and zero stand-in or fake signups."
    },
    {
        id: "tease",
        step: "Stage 3",
        label: "Day-Before Tease",
        phoneHeader: "Wednesday 6:00 PM • Dupont Circle",
        phoneTitle: "Your Thursday pool is locked in (16 locals).",
        phoneSub: "7:00 PM at Kramers Courtyard Lounge. Here are 3 fun facts floating around your room, no memorization needed:",
        phoneBlocks: [
            {
                title: "Inside Tomorrow's Room",
                body: "• Two people who ran the Marine Corps Marathon\n• Three passionate cilantro skeptics\n• Someone who once lived on a sailboat for a summer",
                tone: "is-accent"
            },
            {
                title: "What to expect",
                body: "8 relaxed 6-minute chats with shared prompts, then team trivia and wine together at 8:15 PM.",
                tone: ""
            }
        ],
        chips: [{ text: "Dupont Circle", cls: "" }, { text: "7:00 PM Sharp", cls: "coral" }],
        research: "Sending a long list of individual clues beforehand turns into homework that distracts people live. Three quick room-wide facts build excitement with zero effort.",
        uxRule: "Share the real neighborhood venue 24 hours ahead (not 20 minutes before) so DC folks can plan Metro or walking routes easily.",
        toneCheck: "Way less cryptic than mystery dinner clubs. Clear schedule, real neighborhood, zero 'wait by an alley for a secret text' stress.",
        kpi: "Show-up rate (>92% with paid tickets and clear 24-hour logistics)."
    },
    {
        id: "live",
        step: "Stage 4",
        label: "Live 3-Point Card",
        phoneHeader: "Round 3 of 8 • Table 4 • 05:42 left",
        phoneTitle: "Say hi to Maya",
        phoneSub: "Match scores stay hidden so you can just enjoy the moment. Jump in anywhere:",
        phoneBlocks: [
            {
                title: "3 Things You Two Should Bond Over",
                body: "1. Both of you would pick a neighborhood street-food crawl over a 3-hour tasting menu.\n2. You both recharge fastest with a long weekend walk in Rock Creek Park.\n3. Neither of you can resist a good low-stakes trivia debate.",
                tone: "is-sage"
            }
        ],
        chips: [{ text: "Scores Hidden", cls: "" }, { text: "Skip small talk", cls: "coral" }],
        research: "Hiding numeric match percentages during live rounds stops scoreboard thinking, while surfacing 3 real shared anchors helps people click faster.",
        uxRule: "No rating buttons during the round. Phones stay face-down after a quick glance so people actually make eye contact.",
        toneCheck: "Warm, playful prompts written like a friend introducing two people at a house party.",
        kpi: "Post-event 'conversation felt natural' rating (>=4.5 / 5)."
    },
    {
        id: "after",
        step: "Stage 5",
        label: "Clue Game & Next-Morning Reveal",
        phoneHeader: "Group Hang + Friday 9:00 AM Reveal",
        phoneTitle: "Unwind together, then pick privately tomorrow.",
        phoneSub: "Mystery clues unlock during the group hangout, and private Spark, Friend, or Pass votes open Friday morning.",
        phoneBlocks: [
            {
                title: "Group Hangout Bonus: Mystery Clue Card",
                body: "Find the person in the room who loves rainy-day cooking, but strongly disagrees with your take on early flights.",
                tone: "is-accent"
            },
            {
                title: "Friday 9 AM • Mutual Spark with Maya!",
                body: "72-hour chat unlocked. Suggested DC spot based on your overlap: Sunday morning pastries at Yellow plus a walk through Georgetown.",
                tone: "is-sage"
            }
        ],
        chips: [{ text: "Spark", cls: "spark" }, { text: "Friend", cls: "friend" }, { text: "Pass", cls: "" }],
        research: "Private double-opt-in takes away live rejection pressure, a 12 to 24 hour window lets the group hangout count, and suggesting one concrete local spot fights the usual texting drop-off.",
        uxRule: "Keep Spark (romantic) and Friend (platonic) clearly separate so curious or non-exclusive guests never feel boxed in or misread.",
        toneCheck: "Honest, gentle, and practical. Helps a good Thursday spark turn into an actual weekend hangout.",
        kpi: "Mutual match rate (>55% get >=1 Spark/Friend) and 72-hour date follow-through."
    }
];

export const TRUST_LAYERS = [
    {
        id: "sms",
        step: "Layer 1",
        name: "Phone & 21+ Gate",
        peerView: "Completely invisible. Other guests only ever see your first name on night-of cards.",
        platformCheck: "SMS one-time code, real day-to-day name, and age check (21+ for bar venues) mapped to a salted hash so banned accounts cannot quietly recreate profiles.",
        privacyPolicy: "Phone numbers are never shared with other attendees or marketers. They are only used for one-person-one-account safety and venue alerts."
    },
    {
        id: "vault",
        step: "Layer 2",
        name: "Vault Photo & Active Liveness",
        peerView: "Locked away before the night. Guests stay 100% photo-blind until walk-in (with optional unlock only after a mutual Friday match as a memory aid).",
        platformCheck: "One clear solo face photo matched against a 3-second real-time liveness check (a quick head turn) to block stolen pics, deepfakes, and bot signups.",
        privacyPolicy: "GPS and device EXIF metadata get stripped automatically on upload. Raw liveness video frames auto-delete within 24 hours once verification passes."
    },
    {
        id: "door",
        step: "Layer 3",
        name: "Host Check-In & Optional ID",
        peerView: "A fast, friendly 10-second hello at the door. Feels like checking in at a neighborhood supper club, never like airport security.",
        platformCheck: "The Common Thread host checks your face against your private vault photo on arrival so no stand-ins sneak in. At larger scale, third-party ID checks plug in cleanly.",
        privacyPolicy: "When ID checks run at scale, a specialist vendor verifies the ID and returns only a pass/fail token. Zero raw government ID images ever live on Common Thread servers."
    },
    {
        id: "hygiene",
        step: "Layer 4",
        name: "Vetted Venues & Honest Framing",
        peerView: "Plain-English community norms at checkout plus a discreet 1-tap 'Need Host?' button during or after the night.",
        platformCheck: "Paid tickets ($35 to $45) keep flake rates low, events only happen in well-lit public DC venues, and a trained host stays on-site through the group hangout.",
        privacyPolicy: "We describe verification honestly as identity and accountability proof, not a magic safety guarantee, backed by real human moderation and clear deletion rights."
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
        label: "Shaw Craft Lounge (Off-Peak Tue, 16 seats)",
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
