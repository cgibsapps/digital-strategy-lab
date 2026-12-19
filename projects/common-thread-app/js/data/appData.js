export const SENTENCE_SLOTS = {
    poolSize: [
        { value: 16, label: "16 locals", rounds: 8, mins: 6 },
        { value: 24, label: "24 locals", rounds: 12, mins: 5 }
    ],
    neighborhood: [
        { id: "admo", label: "adams morgan", venue: "Tryst Back Lounge", address: "2459 18th St NW" },
        { id: "dupont", label: "dupont circle", venue: "Kramers Courtyard Bar", address: "1517 Connecticut Ave NW" },
        { id: "shaw", label: "shaw", venue: "The Royal Upstairs", address: "501 Florida Ave NW" },
        { id: "caphill", label: "capitol hill", venue: "Labyrinth Lounge & Café", address: "645 Pennsylvania Ave SE" }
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

export const VIBE_QUESTIONS = [
    {
        id: "Q1",
        dim: "pace",
        kicker: "weekend rhythm",
        prompt: "It's a sunny Saturday morning in DC with nothing on the calendar. Which sounds more like you?",
        options: [
            { id: "A", text: "Slow coffee, a book or podcast on the couch, and wandering out after noon.", weights: { pace: -1, battery: -0.2 } },
            { id: "B", text: "Early farmers market run, Rock Creek trail walk, and lunch on the move.", weights: { pace: 1, planning: 0.2 } }
        ]
    },
    {
        id: "Q2",
        dim: "depth",
        kicker: "first 10 minutes",
        prompt: "You just sat down across from someone new. What makes the conversation fly by?",
        options: [
            { id: "A", text: "Playful banter, quick jokes, and trading funny DC neighborhood stories.", weights: { depth: -1, play: 0.2 } },
            { id: "B", text: "Skipping warm-ups to unpack a weird opinion, big pivot, or current obsession.", weights: { depth: 1, battery: -0.2 } }
        ]
    },
    {
        id: "Q3",
        dim: "battery",
        kicker: "thursday recharge",
        prompt: "After a full week, what room actually gives you energy?",
        options: [
            { id: "A", text: "A warm corner booth where you can hear every word without shouting.", weights: { battery: -1, depth: 0.2 } },
            { id: "B", text: "A lively patio or trivia table where stories bounce around the whole group.", weights: { battery: 1, pace: 0.2 } }
        ]
    },
    {
        id: "Q4",
        dim: "planning",
        kicker: "weekend trip",
        prompt: "You're taking a long weekend away with someone you like. How do you plan it?",
        options: [
            { id: "A", text: "Pin three neighborhood cafes and leave the rest open for lucky detours.", weights: { planning: -1, play: 0.2 } },
            { id: "B", text: "Lock in the must-try dinner spots ahead so nobody wastes an hour debating.", weights: { planning: 1, pace: 0.2 } }
        ]
    },
    {
        id: "Q5",
        dim: "play",
        kicker: "ideal weeknight",
        prompt: "Pick a weeknight plan you'd genuinely look forward to:",
        options: [
            { id: "A", text: "A trusted neighborhood spot with great pasta, solid drinks, and easy company.", weights: { play: -1, planning: 0.2 } },
            { id: "B", text: "A quirky pottery pop-up, indie screening at Suns Cinema, or weird trivia.", weights: { play: 1, pace: 0.2 } }
        ]
    },
    {
        id: "Q6",
        dim: "pace",
        kicker: "sunday 3pm",
        prompt: "Sunday afternoon hits. Where are we most likely to find you?",
        options: [
            { id: "A", text: "Cooking something slow with music on and protecting quiet reset time.", weights: { pace: -1, planning: 0.2 } },
            { id: "B", text: "Squeezing in a Smithsonian exhibit, bike ride, or spontaneous patio drink.", weights: { pace: 1, battery: 0.3 } }
        ]
    },
    {
        id: "Q7",
        dim: "planning",
        kicker: "plot twist",
        prompt: "Your dinner reservation cancels 20 minutes beforehand. What's your move?",
        options: [
            { id: "A", text: "Honestly kind of fun—walk down 14th Street and grab the first open patio seats.", weights: { planning: -1, play: 0.3 } },
            { id: "B", text: "Pull up a saved backup map so we still land somewhere reliably delicious.", weights: { planning: 1, pace: -0.1 } }
        ]
    },
    {
        id: "Q8",
        dim: "play",
        kicker: "curiosity",
        prompt: "You have a free evening to chase a personal interest just for fun:",
        options: [
            { id: "A", text: "Dialing in a classic craft—a signature recipe, faster 5K route, or great novel.", weights: { play: -1, pace: -0.1 } },
            { id: "B", text: "Going down an unexpected rabbit hole—obscure vinyl, niche hobby, or side project.", weights: { play: 1, depth: 0.2 } }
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
        color: "#e05a3a", profile: { pace: 68, depth: 80, battery: 45, planning: 42, play: 78 },
        quirk: "once lived on a sailboat for a summer",
        mismatch: "thinks getting to the airport 3 hours early is deeply relaxing",
        chatReply: "Haha I am 100% in!! Also still thinking about how easy our 6 minutes felt—does Sunday late morning work for you?"
    },
    {
        id: "p2", name: "Jordan", age: 31, neighborhood: "Adams Morgan", intent: "looking for a spark",
        color: "#2b735d", profile: { pace: 72, depth: 74, battery: 56, planning: 48, play: 72 },
        quirk: "has seen the same indie band seven times",
        mismatch: "swears pineapple on pizza is genuinely underrated",
        chatReply: "Yes!! So glad we matched—I was honestly hoping you'd be in my Friday morning inbox. Let's lock it in!"
    },
    {
        id: "p3", name: "Priya", age: 28, neighborhood: "Dupont Circle", intent: "looking for a spark",
        color: "#c98617", profile: { pace: 64, depth: 82, battery: 48, planning: 62, play: 66 },
        quirk: "ran the Marine Corps Marathon last fall",
        mismatch: "prefers noisy lively coffee shops over silent libraries",
        chatReply: "Okay that DC spot suggestion is weirdly accurate for us 😂 Count me in—want to aim for 11am or afternoon?"
    },
    {
        id: "p4", name: "Marcus", age: 32, neighborhood: "Shaw", intent: "romance + open to friends",
        color: "#3b5998", profile: { pace: 58, depth: 76, battery: 50, planning: 54, play: 74 },
        quirk: "makes homemade hot sauce for friends every holiday",
        mismatch: "has never had a cup of coffee and runs purely on chai",
        chatReply: "Love that idea! Still laughing about the trivia tie-breaker last night—let's definitely grab a table there."
    },
    {
        id: "p5", name: "Elena", age: 27, neighborhood: "Capitol Hill", intent: "just curious / trying it out",
        color: "#8a4f7d", profile: { pace: 76, depth: 62, battery: 68, planning: 40, play: 82 },
        quirk: "bakes sourdough every Sunday afternoon",
        mismatch: "never skips movie trailers and gets there 20 minutes early",
        chatReply: "I'm so glad I took a chance on Thursday night—had the best time talking with you! That spot sounds amazing."
    },
    {
        id: "p6", name: "Sam", age: 30, neighborhood: "Logan Circle", intent: "romance + open to friends",
        color: "#2d6a7a", profile: { pace: 48, depth: 78, battery: 38, planning: 58, play: 60 },
        quirk: "hosts a monthly soup-and-board-games night",
        mismatch: "takes neighborhood architecture walks with a 35mm film camera",
        chatReply: "Zero hesitation, I'm in! And thank goodness we skipped the 'what do you do' small talk right off the bat."
    },
    {
        id: "p7", name: "Aisha", age: 29, neighborhood: "Petworth", intent: "looking for a spark",
        color: "#c05621", profile: { pace: 62, depth: 70, battery: 60, planning: 64, play: 58 },
        quirk: "volunteers with a Potomac watershed cleanup crew",
        mismatch: "would happily eat breakfast for dinner four nights a week",
        chatReply: "Wait I've been wanting to go there for weeks! Let's make it happen before our 72-hour clock runs out 😊"
    },
    {
        id: "p8", name: "Mateo", age: 31, neighborhood: "Columbia Heights", intent: "looking for a spark",
        color: "#4a6b4e", profile: { pace: 74, depth: 72, battery: 54, planning: 44, play: 76 },
        quirk: "has a strongly defended ranking of every Smithsonian museum",
        mismatch: "can name almost any 90s sitcom theme song in 3 seconds",
        chatReply: "100% down—and I'm bringing my definitive Smithsonian top-5 list so we can debate it properly."
    },
    {
        id: "p9", name: "Nora", age: 28, neighborhood: "Bloomingdale", intent: "romance + open to friends",
        color: "#b84a62", profile: { pace: 52, depth: 74, battery: 44, planning: 46, play: 70 },
        quirk: "spent two months house-sitting in Lisbon",
        mismatch: "reads the last page of a mystery novel first sometimes",
        chatReply: "So excited to see your name pop up! Let's totally do that—are you free Saturday or Sunday?"
    },
    {
        id: "p10", name: "Devon", age: 30, neighborhood: "U Street", intent: "looking for a spark",
        color: "#2f5d62", profile: { pace: 80, depth: 66, battery: 70, planning: 50, play: 78 },
        quirk: "played competitive ultimate frisbee on the National Mall",
        mismatch: "knows every Metro Red Line stop in exact order",
        chatReply: "Count me in! Honestly that was the most fun Thursday I've had in DC all year."
    },
    {
        id: "p11", name: "Claire", age: 29, neighborhood: "Georgetown", intent: "romance + open to friends",
        color: "#7c5832", profile: { pace: 46, depth: 84, battery: 36, planning: 66, play: 54 },
        quirk: "collects vintage postcards from estate sales",
        mismatch: "prefers DC winter coats over August humidity every time",
        chatReply: "I would love that! So refreshing to skip straight to a real hangout without two weeks of texting."
    },
    {
        id: "p12", name: "Tariq", age: 33, neighborhood: "NoMa", intent: "just curious / trying it out",
        color: "#525e8c", profile: { pace: 66, depth: 68, battery: 62, planning: 56, play: 64 },
        quirk: "accidentally joined a DC run club mid-jog at mile 4",
        mismatch: "packs only a backpack even for two-week international trips",
        chatReply: "You read my mind—I was literally just thinking we should keep that conversation going!"
    }
];

export const DC_DATE_NUDGES = {
    pace_low: "Sunday morning pastries at Yellow + a quiet Georgetown stroll",
    pace_high: "Saturday coffee at The Wydown + a loop through Rock Creek Park",
    depth_high: "Corner-booth wine & unhurried conversation at The Royal in LeDroit Park",
    depth_low: "Playful patio pizzas & banter at Sonny's Pizza in Park View",
    battery_low: "Browse books & grab a cozy table at Kramers in Dupont Circle",
    battery_high: "Lively shared plates & music at Tryst in Adams Morgan",
    planning_low: "Spontaneous taco & gelato wander down 14th Street",
    planning_high: "Reserved window seats at Dauphine's or late-night Smithsonian hours",
    play_high: "Indie film at Suns Cinema + late-night dumplings in Mount Pleasant",
    play_low: "Classic neighborhood pasta & natural wine at Red Hen in Bloomingdale"
};
