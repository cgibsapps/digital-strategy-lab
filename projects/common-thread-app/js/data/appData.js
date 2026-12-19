export const SENTENCE_SLOTS = {
    poolSize: [
        { value: 16, label: "16 locals", rounds: 8, mins: 6 },
        { value: 24, label: "24 locals", rounds: 12, mins: 5 }
    ],
    neighborhood: [
        { id: "admo", label: "Adams Morgan", venue: "Tryst Back Lounge", address: "2459 18th St NW" },
        { id: "dupont", label: "Dupont Circle", venue: "Kramers Courtyard Bar", address: "1517 Connecticut Ave NW" },
        { id: "shaw", label: "Shaw", venue: "The Royal Upstairs", address: "501 Florida Ave NW" },
        { id: "caphill", label: "Capitol Hill", venue: "Labyrinth Lounge & Café", address: "645 Pennsylvania Ave SE" }
    ],
    vibe: [
        { id: "talks", label: "real talks" },
        { id: "skip", label: "skipping small talk" },
        { id: "sparks", label: "easy chemistry" }
    ],
    activity: [
        { id: "trivia", label: "team trivia", full: "Neighborhood Team Trivia & Wine Mingle" },
        { id: "games", label: "board games", full: "Casual Tabletop Games & Cozy Booths" },
        { id: "vinyl", label: "wine & vinyl", full: "BYO-Pick Vinyl Listening & Natural Wine" }
    ]
};

// 4 Original Inline SVG Paintings for Q11 ("Which painting would you hang?")
export const ART_PAINTINGS = {
    coast: {
        title: "Warm Coast at Dusk",
        style: "Sunlit Impressionism",
        svg: `<svg viewBox="0 0 220 135" width="100%" height="100%" role="img" aria-label="Impressionist warm sunset over ocean waves">
            <defs>
                <linearGradient id="skyCoast" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#f4b041"/>
                    <stop offset="55%" stop-color="#e57a5c"/>
                    <stop offset="100%" stop-color="#9e4d6c"/>
                </linearGradient>
                <linearGradient id="seaCoast" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#3a5f7d"/>
                    <stop offset="100%" stop-color="#1e354d"/>
                </linearGradient>
            </defs>
            <rect width="220" height="78" fill="url(#skyCoast)"/>
            <circle cx="152" cy="54" r="18" fill="#fff2c2" opacity="0.92"/>
            <rect y="76" width="220" height="59" fill="url(#seaCoast)"/>
            <path d="M0 90 Q 45 83, 95 90 T 220 88" stroke="#f7cfa0" stroke-width="3" fill="none" opacity="0.7"/>
            <path d="M100 104 Q 145 99, 195 104" stroke="#ffe5a3" stroke-width="2.5" fill="none" opacity="0.75"/>
            <path d="M18 118 Q 70 112, 130 119" stroke="#7aa4bf" stroke-width="3" fill="none" opacity="0.6"/>
        </svg>`
    },
    bauhaus: {
        title: "Mid-Century Geometry",
        style: "Bold Modern Abstract",
        svg: `<svg viewBox="0 0 220 135" width="100%" height="100%" role="img" aria-label="Mid-century geometric abstract painting">
            <rect width="220" height="135" fill="#f6efe2"/>
            <circle cx="68" cy="68" r="40" fill="#263b5e"/>
            <rect x="118" y="22" width="76" height="52" fill="#d99a2e"/>
            <polygon points="105,122 155,44 202,122" fill="#c94b3b" opacity="0.92"/>
            <circle cx="144" cy="48" r="14" fill="#faf8f4"/>
            <line x1="20" y1="108" x2="200" y2="30" stroke="#1e2736" stroke-width="4"/>
            <rect x="26" y="20" width="26" height="26" fill="#2a6b62"/>
        </svg>`
    },
    midnight: {
        title: "Rainy Street at Midnight",
        style: "Moody Urban Nocturne",
        svg: `<svg viewBox="0 0 220 135" width="100%" height="100%" role="img" aria-label="Moody rainy city street at midnight with warm glowing lamps">
            <defs>
                <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#141d2e"/>
                    <stop offset="100%" stop-color="#2c3e5e"/>
                </linearGradient>
            </defs>
            <rect width="220" height="135" fill="url(#nightSky)"/>
            <rect x="10" y="24" width="44" height="72" fill="#1d2940"/>
            <rect x="58" y="14" width="38" height="82" fill="#24334f"/>
            <rect x="150" y="20" width="60" height="76" fill="#1b263b"/>
            <rect x="20" y="38" width="9" height="12" fill="#f7cf78" opacity="0.85"/>
            <rect x="35" y="58" width="9" height="12" fill="#f7cf78" opacity="0.7"/>
            <rect x="68" y="30" width="8" height="10" fill="#f49d6e" opacity="0.85"/>
            <rect x="166" y="42" width="10" height="14" fill="#f7cf78" opacity="0.85"/>
            <rect y="94" width="220" height="41" fill="#101826"/>
            <ellipse cx="112" cy="112" rx="46" ry="7" fill="#f7cf78" opacity="0.35"/>
            <circle cx="112" cy="68" r="6" fill="#fff0b8"/>
            <line x1="112" y1="74" x2="112" y2="108" stroke="#899bb8" stroke-width="2"/>
            <ellipse cx="170" cy="116" rx="22" ry="4" fill="#d64f6c" opacity="0.45"/>
        </svg>`
    },
    botanical: {
        title: "Botanical Field Study",
        style: "Warm Folk Print",
        svg: `<svg viewBox="0 0 220 135" width="100%" height="100%" role="img" aria-label="Folk botanical illustration of leaves and stems in a terracotta vase">
            <rect width="220" height="135" fill="#f8f2e4"/>
            <path d="M110 112 C 110 85, 86 65, 62 42" stroke="#2a6b62" stroke-width="3" fill="none"/>
            <path d="M110 112 C 110 80, 134 62, 160 36" stroke="#2a6b62" stroke-width="3" fill="none"/>
            <path d="M110 112 L 110 26" stroke="#3c8276" stroke-width="2.5" fill="none"/>
            <ellipse cx="76" cy="58" rx="18" ry="8" transform="rotate(-32 76 58)" fill="#2a6b62"/>
            <ellipse cx="144" cy="54" rx="18" ry="8" transform="rotate(32 144 54)" fill="#2a6b62"/>
            <ellipse cx="94" cy="40" rx="14" ry="7" transform="rotate(-18 94 40)" fill="#5a9e8f"/>
            <ellipse cx="128" cy="36" rx="14" ry="7" transform="rotate(20 128 36)" fill="#5a9e8f"/>
            <circle cx="110" cy="24" r="9" fill="#d99a2e"/>
            <circle cx="60" cy="40" r="6" fill="#d65a38"/>
            <circle cx="162" cy="34" r="6" fill="#d65a38"/>
            <path d="M88 94 L132 94 L124 126 L96 126 Z" fill="#c96045"/>
        </svg>`
    }
};

// 14 Honest, Respectable, Anti-Steering Compatibility Questions
export const VIBE_QUESTIONS = [
    {
        id: "Q1",
        dim: "pace",
        kicker: "Saturday morning",
        prompt: "Your ideal Saturday starts with:",
        options: [
            { id: "A", text: "Coffee on the porch and zero plans until noon.", weights: { pace: -1, battery: -0.2 } },
            { id: "B", text: "Farmers market by 9 AM with a rough game plan for the afternoon.", weights: { pace: 1, planning: 0.25 } }
        ]
    },
    {
        id: "Q2",
        dim: "kids",
        kicker: "Big picture & kids",
        prompt: "When you picture life five or ten years from now, where do kids fit in?",
        options: [
            { id: "A", tag: "want", text: "Definitely part of the picture. I want to build a family down the road.", weights: { planning: 0.3 } },
            { id: "B", tag: "open", text: "Open to it with the right person, or just as happy building a great life without them.", weights: { planning: 0 } },
            { id: "C", tag: "no", text: "Not for me. I'm excited about a childfree life with room for travel, friends, and passions.", weights: { pace: 0.2 } }
        ]
    },
    {
        id: "Q3",
        dim: "partnerStyle",
        kicker: "Partner personality",
        prompt: "In someone you date, which energy usually pulls you in?",
        options: [
            { id: "A", tag: "anchor", text: "A calm, steady anchor who keeps life grounded when things get noisy.", weights: { depth: 0.3, battery: -0.2 } },
            { id: "B", tag: "spark", text: "A quick-witted spark who keeps you laughing and nudges you to try new things.", weights: { play: 0.4, battery: 0.2 } }
        ]
    },
    {
        id: "Q4",
        dim: "pastLessons",
        kicker: "Past relationship lessons",
        prompt: "Looking back on past dating or relationships, what turned out to matter most to you?",
        options: [
            { id: "A", tag: "direct", text: "Direct, honest check-ins early on so nobody is left guessing where things stand.", weights: { depth: 0.4, planning: 0.2 } },
            { id: "B", tag: "breathe", text: "Easy warmth and room to breathe so a connection can grow without feeling rushed.", weights: { pace: -0.2, planning: -0.2 } }
        ]
    },
    {
        id: "Q5",
        dim: "singleWhy",
        kicker: "Honest check-in",
        prompt: "If a close friend asked why you're single right now, what's the truest answer?",
        options: [
            { id: "A", tag: "selective", text: "I genuinely like my own life and haven't wanted to settle just to couple up.", weights: { depth: 0.3 } },
            { id: "B", tag: "appburnout", text: "Work, friends, and life have kept me moving, and I'm honestly burned out on swipe apps.", weights: { pace: 0.3, battery: 0.2 } }
        ]
    },
    {
        id: "Q6",
        dim: "workStyle",
        kicker: "Work life & field",
        prompt: "How does your work fit into who you are after 5 PM?",
        options: [
            { id: "A", tag: "mission", text: "I care a lot about my field (creative, mission-driven, or people-focused) and enjoy talking ideas.", weights: { depth: 0.3, play: 0.2 } },
            { id: "B", tag: "clockoff", text: "I work hard during the day, then happily close the laptop to focus on everything else in life.", weights: { pace: -0.2, planning: 0.2 } }
        ]
    },
    {
        id: "Q7",
        dim: "politics",
        kicker: "Politics & civic life",
        prompt: "Living around DC, how big a role do politics and current events play in your day-to-day?",
        options: [
            { id: "A", tag: "engaged", text: "Pretty central. I follow the news closely, care about civic issues, and enjoy a thoughtful debate.", weights: { depth: 0.4 } },
            { id: "B", tag: "quiet", text: "I have clear values and always vote, but I'd rather talk about almost anything else over dinner.", weights: { play: 0.2 } }
        ]
    },
    {
        id: "Q8",
        dim: "outdoors",
        kicker: "Outdoors & nature love",
        prompt: "Pick the weekend day that sounds way more like your speed:",
        options: [
            { id: "A", tag: "outdoors", text: "Getting outside for a Rock Creek hike, kayaking the Potomac, or volunteering at a park cleanup.", weights: { pace: 0.8, play: 0.2 } },
            { id: "B", tag: "indoors", text: "Wandering a Smithsonian museum, grabbing bakery pastries, and hosting a cozy dinner or game night inside.", weights: { pace: -0.6, depth: 0.2 } }
        ]
    },
    {
        id: "Q9",
        dim: "sports",
        kicker: "Sports or no sports",
        prompt: "It's a sunny Sunday afternoon during a big game. Where are we most likely to find you?",
        options: [
            { id: "A", tag: "diehard", text: "Locked in on the game (NFL, NBA, soccer, or Nats) at a lively watch party or in the stands.", weights: { battery: 0.4, pace: 0.3 } },
            { id: "B", tag: "social", text: "Happy to tag along to a stadium for the snacks and atmosphere, even if I don't track every stat.", weights: { battery: 0.2 } },
            { id: "C", tag: "nosports", text: "Skipping sports completely for live music, a comedy set, a bookstore, or a long neighborhood walk.", weights: { play: 0.4, depth: 0.2 } }
        ]
    },
    {
        id: "Q10",
        dim: "music",
        kicker: "Music & nights out",
        prompt: "You're handed the aux cord or picking a Friday night show in DC. What's the move?",
        options: [
            { id: "A", tag: "indie", text: "Indie, alt-R&B, soul, or vinyl deep cuts. I love finding artists before everyone knows them.", weights: { play: 0.6, depth: 0.2 } },
            { id: "B", tag: "hype", text: "Hip-hop, pop, and throwbacks everyone in the room can actually dance or sing along to.", weights: { battery: 0.5, pace: 0.3 } },
            { id: "C", tag: "mellow", text: "Folk, jazz, classic rock, or a great podcast. Give me warm acoustic vibes over a packed club.", weights: { battery: -0.4, pace: -0.3 } }
        ]
    },
    {
        id: "Q11",
        dim: "art",
        type: "art",
        kicker: "Visual taste",
        prompt: "You get to hang one of these four paintings in your living room. Which one grabs you first?",
        options: [
            { id: "A", tag: "coast", text: "Warm Coast at Dusk", sub: "Sunlit Impressionism", weights: { pace: -0.2, play: 0.2 } },
            { id: "B", tag: "bauhaus", text: "Mid-Century Geometry", sub: "Bold Modern Abstract", weights: { planning: 0.4, play: 0.5 } },
            { id: "C", tag: "midnight", text: "Rainy Street at Midnight", sub: "Moody Urban Nocturne", weights: { depth: 0.6, battery: -0.2 } },
            { id: "D", tag: "botanical", text: "Botanical Field Study", sub: "Warm Folk Print", weights: { pace: 0.2, play: 0.3 } }
        ]
    },
    {
        id: "Q12",
        dim: "depth",
        kicker: "Conversation style",
        prompt: "You just sat down across from someone new at a neighborhood bar. What makes the first 10 minutes fly?",
        options: [
            { id: "A", text: "Quick banter, good teasing, and trading funny stories about life in the city.", weights: { depth: -1, play: 0.2 } },
            { id: "B", text: "Skipping warm-ups to get into a real story, a weird opinion, or whatever they're obsessed with lately.", weights: { depth: 1, battery: -0.2 } }
        ]
    },
    {
        id: "Q13",
        dim: "battery",
        kicker: "Social battery",
        prompt: "After a busy work week, what kind of Thursday night actually recharges you?",
        options: [
            { id: "A", text: "A cozy corner booth where you can hear every word without raising your voice.", weights: { battery: -1, depth: 0.2 } },
            { id: "B", text: "A lively patio or trivia table where laughs and stories bounce around the whole group.", weights: { battery: 1, pace: 0.2 } }
        ]
    },
    {
        id: "Q14",
        dim: "planning",
        kicker: "Plans vs. flow",
        prompt: "Your dinner reservation falls through 20 minutes beforehand. What's your natural move?",
        options: [
            { id: "A", text: "Kind of fun, honestly. Walk down 14th Street and grab the first open patio seats.", weights: { planning: -1, play: 0.3 } },
            { id: "B", text: "Pull up a saved backup map so we still land somewhere reliably delicious.", weights: { planning: 1, pace: -0.1 } }
        ]
    }
];

export const QUIRK_IDEAS = [
    "keeps a ranked map of DC breakfast tacos",
    "ran the Marine Corps Marathon on a whim",
    "once biked the entire C&O Canal towpath",
    "makes homemade hot sauce every winter",
    "is a proud, lifelong cilantro skeptic"
];

export const DC_LOCALS_POOL = [
    {
        id: "p1", name: "Maya", age: 29, neighborhood: "Mount Pleasant", intent: "romance + open to friends",
        color: "#263b5e",
        profile: { pace: 68, depth: 80, battery: 45, planning: 42, play: 78 },
        traits: { kids: "open", partnerStyle: "anchor", workStyle: "mission", politics: "engaged", outdoors: "outdoors", sports: "social", music: "indie", art: "midnight" },
        quirk: "once lived on a sailboat for a summer",
        mismatch: "thinks getting to the airport 3 hours early is deeply relaxing",
        chatReply: "Haha I am 100% in!! Also still thinking about how easy our 6 minutes felt. Does Sunday late morning work for you?"
    },
    {
        id: "p2", name: "Jordan", age: 31, neighborhood: "Adams Morgan", intent: "looking for a spark",
        color: "#2a6b62",
        profile: { pace: 72, depth: 74, battery: 56, planning: 48, play: 72 },
        traits: { kids: "want", partnerStyle: "spark", workStyle: "clockoff", politics: "quiet", outdoors: "outdoors", sports: "diehard", music: "hype", art: "coast" },
        quirk: "has seen the same indie band seven times",
        mismatch: "swears pineapple on pizza is genuinely underrated",
        chatReply: "Yes!! So glad we matched. I was honestly hoping your name would pop up in my Friday inbox. Let's lock it in!"
    },
    {
        id: "p3", name: "Priya", age: 28, neighborhood: "Dupont Circle", intent: "looking for a spark",
        color: "#d99a2e",
        profile: { pace: 64, depth: 82, battery: 48, planning: 62, play: 66 },
        traits: { kids: "want", partnerStyle: "anchor", workStyle: "mission", politics: "engaged", outdoors: "indoors", sports: "nosports", music: "indie", art: "bauhaus" },
        quirk: "ran the Marine Corps Marathon last fall",
        mismatch: "prefers noisy lively coffee shops over silent libraries",
        chatReply: "Okay that DC spot suggestion is weirdly accurate for us 😂 Count me in. Want to aim for 11am or afternoon?"
    },
    {
        id: "p4", name: "Marcus", age: 32, neighborhood: "Shaw", intent: "romance + open to friends",
        color: "#4a2e4b",
        profile: { pace: 58, depth: 76, battery: 50, planning: 54, play: 74 },
        traits: { kids: "open", partnerStyle: "spark", workStyle: "mission", politics: "engaged", outdoors: "outdoors", sports: "diehard", music: "hype", art: "midnight" },
        quirk: "makes homemade hot sauce for friends every holiday",
        mismatch: "has never had a cup of coffee and runs purely on chai",
        chatReply: "Love that idea! Still laughing about the trivia tie-breaker last night. Let's definitely grab a table there."
    },
    {
        id: "p5", name: "Elena", age: 27, neighborhood: "Capitol Hill", intent: "just curious / trying it out",
        color: "#a64253",
        profile: { pace: 76, depth: 62, battery: 68, planning: 40, play: 82 },
        traits: { kids: "no", partnerStyle: "spark", workStyle: "clockoff", politics: "quiet", outdoors: "outdoors", sports: "nosports", music: "indie", art: "botanical" },
        quirk: "bakes sourdough every Sunday afternoon",
        mismatch: "never skips movie trailers and gets there 20 minutes early",
        chatReply: "I'm so glad I took a chance on Thursday night and got to meet you! That spot sounds amazing."
    },
    {
        id: "p6", name: "Sam", age: 30, neighborhood: "Logan Circle", intent: "romance + open to friends",
        color: "#2d6a7a",
        profile: { pace: 48, depth: 78, battery: 38, planning: 58, play: 60 },
        traits: { kids: "open", partnerStyle: "anchor", workStyle: "clockoff", politics: "quiet", outdoors: "indoors", sports: "social", music: "mellow", art: "botanical" },
        quirk: "hosts a monthly soup-and-board-games night",
        mismatch: "takes neighborhood architecture walks with a 35mm film camera",
        chatReply: "Zero hesitation, I'm in! And thank goodness we skipped the 'what do you do' small talk right off the bat."
    },
    {
        id: "p7", name: "Aisha", age: 29, neighborhood: "Petworth", intent: "looking for a spark",
        color: "#c05621",
        profile: { pace: 62, depth: 70, battery: 60, planning: 64, play: 58 },
        traits: { kids: "want", partnerStyle: "anchor", workStyle: "mission", politics: "engaged", outdoors: "outdoors", sports: "social", music: "mellow", art: "coast" },
        quirk: "volunteers with a Potomac watershed cleanup crew",
        mismatch: "would happily eat breakfast for dinner four nights a week",
        chatReply: "Wait I've been wanting to go there for weeks! Let's make it happen before our 72-hour clock runs out 😊"
    },
    {
        id: "p8", name: "Mateo", age: 31, neighborhood: "Columbia Heights", intent: "looking for a spark",
        color: "#4a6b4e",
        profile: { pace: 74, depth: 72, battery: 54, planning: 44, play: 76 },
        traits: { kids: "no", partnerStyle: "spark", workStyle: "mission", politics: "quiet", outdoors: "outdoors", sports: "diehard", music: "hype", art: "bauhaus" },
        quirk: "has a strongly defended ranking of every Smithsonian museum",
        mismatch: "can name almost any 90s sitcom theme song in 3 seconds",
        chatReply: "100% down, and I'm bringing my definitive Smithsonian top-5 list so we can debate it properly."
    },
    {
        id: "p9", name: "Nora", age: 28, neighborhood: "Bloomingdale", intent: "romance + open to friends",
        color: "#b84a62",
        profile: { pace: 52, depth: 74, battery: 44, planning: 46, play: 70 },
        traits: { kids: "open", partnerStyle: "anchor", workStyle: "mission", politics: "engaged", outdoors: "indoors", sports: "nosports", music: "mellow", art: "midnight" },
        quirk: "spent two months house-sitting in Lisbon",
        mismatch: "reads the last page of a mystery novel first sometimes",
        chatReply: "So excited to see your name pop up! Let's totally do that. Are you free Saturday or Sunday?"
    },
    {
        id: "p10", name: "Devon", age: 30, neighborhood: "U Street", intent: "looking for a spark",
        color: "#2f5d62",
        profile: { pace: 80, depth: 66, battery: 70, planning: 50, play: 78 },
        traits: { kids: "want", partnerStyle: "spark", workStyle: "clockoff", politics: "quiet", outdoors: "outdoors", sports: "diehard", music: "hype", art: "coast" },
        quirk: "played competitive ultimate frisbee on the National Mall",
        mismatch: "knows every Metro Red Line stop in exact order",
        chatReply: "Count me in! Honestly that was the most fun Thursday I've had in DC all year."
    },
    {
        id: "p11", name: "Claire", age: 29, neighborhood: "Georgetown", intent: "romance + open to friends",
        color: "#7c5832",
        profile: { pace: 46, depth: 84, battery: 36, planning: 66, play: 54 },
        traits: { kids: "no", partnerStyle: "anchor", workStyle: "clockoff", politics: "quiet", outdoors: "indoors", sports: "nosports", music: "mellow", art: "botanical" },
        quirk: "collects vintage postcards from estate sales",
        mismatch: "prefers DC winter coats over August humidity every time",
        chatReply: "I would love that! So refreshing to skip straight to a real hangout without two weeks of texting."
    },
    {
        id: "p12", name: "Tariq", age: 33, neighborhood: "NoMa", intent: "just curious / trying it out",
        color: "#525e8c",
        profile: { pace: 66, depth: 68, battery: 62, planning: 56, play: 64 },
        traits: { kids: "open", partnerStyle: "spark", workStyle: "mission", politics: "engaged", outdoors: "outdoors", sports: "social", music: "indie", art: "bauhaus" },
        quirk: "accidentally joined a DC run club mid-jog at mile 4",
        mismatch: "packs only a backpack even for two-week international trips",
        chatReply: "You read my mind! I was literally just thinking we should keep that conversation going."
    }
];

export const DC_DATE_NUDGES = {
    pace_low: "Sunday morning pastries at Yellow plus a quiet Georgetown stroll",
    pace_high: "Saturday coffee at The Wydown plus a loop through Rock Creek Park",
    depth_high: "Corner-booth wine and unhurried conversation at The Royal in LeDroit Park",
    depth_low: "Playful patio pizzas and banter at Sonny's Pizza in Park View",
    battery_low: "Browse books and grab a cozy table at Kramers in Dupont Circle",
    battery_high: "Lively shared plates and music at Tryst in Adams Morgan",
    planning_low: "Spontaneous taco and gelato walk down 14th Street",
    planning_high: "Reserved window seats at Dauphine's or late-night Smithsonian hours",
    play_high: "Indie film at Suns Cinema followed by late-night dumplings in Mount Pleasant",
    play_low: "Classic neighborhood pasta and natural wine at Red Hen in Bloomingdale"
};
