export const DIMENSIONS = [
    { id: "pace", label: "Weekend Pace", low: "Slow & Cozy", high: "Out & Moving" },
    { id: "depth", label: "Talk Style", low: "Playful Banter", high: "Deep Rabbit Holes" },
    { id: "battery", label: "Social Battery", low: "Small Circles", high: "Big Room Energy" },
    { id: "planning", label: "Plans vs. Flow", low: "Wing It Live", high: "Mapped Ahead" },
    { id: "play", label: "Curiosity & Play", low: "Grounded Classics", high: "Offbeat Experiments" }
];

export const DC_NEIGHBORHOODS = [
    "Adams Morgan", "Dupont Circle", "Mount Pleasant", "Shaw", "Capitol Hill",
    "Logan Circle", "Petworth", "U Street", "Columbia Heights", "Navy Yard",
    "Georgetown", "Bloomingdale", "Glover Park", "NoMa"
];

export const DEFAULT_EVENT = {
    title: "Common Thread DC Pilot #01 — Adams Morgan",
    venue: "Tryst Back Lounge",
    neighborhood: "Adams Morgan",
    dateLabel: "Thursday • 7:00 PM",
    poolSize: 16,
    roundMinutes: 6,
    postActivity: "Neighborhood Team Trivia & Wine-Bar Mingle (8:15 PM)"
};

export const DEFAULT_ROSTER = [
    // Track A (8 guests)
    { id: "a1", name: "Maya", track: "A", neighborhood: "Mount Pleasant", intent: "Romance + Open to Friends", vaultVerified: true, checkedIn: true, profile: { pace: 68, depth: 78, battery: 45, planning: 42, play: 76 }, quirk: "once lived on a sailboat for a summer", mismatchTake: "arrives at the airport 3 hours early just to people-watch" },
    { id: "a2", name: "Priya", track: "A", neighborhood: "Dupont Circle", intent: "Romance-First", vaultVerified: true, checkedIn: true, profile: { pace: 72, depth: 82, battery: 52, planning: 58, play: 70 }, quirk: "ran the Marine Corps Marathon last fall", mismatchTake: "swears pineapple on pizza is genuinely underrated" },
    { id: "a3", name: "Hannah", track: "A", neighborhood: "Capitol Hill", intent: "Romance + Open to Friends", vaultVerified: true, checkedIn: true, profile: { pace: 58, depth: 70, battery: 48, planning: 50, play: 66 }, quirk: "keeps a ranked spreadsheet of DC breakfast tacos", mismatchTake: "loves noisy coffee shops way more than quiet libraries" },
    { id: "a4", name: "Elena", track: "A", neighborhood: "Shaw", intent: "Curious & Testing It Out", vaultVerified: true, checkedIn: true, profile: { pace: 75, depth: 66, battery: 64, planning: 46, play: 80 }, quirk: "bakes sourdough every Sunday afternoon", mismatchTake: "never skips movie trailers and gets there 20 minutes early" },
    { id: "a5", name: "Aisha", track: "A", neighborhood: "Logan Circle", intent: "Romance-First", vaultVerified: true, checkedIn: true, profile: { pace: 62, depth: 74, battery: 56, planning: 60, play: 68 }, quirk: "volunteers with a Potomac watershed cleanup crew", mismatchTake: "would happily eat breakfast for dinner four nights a week" },
    { id: "a6", name: "Claire", track: "A", neighborhood: "Adams Morgan", intent: "Romance + Open to Friends", vaultVerified: true, checkedIn: false, profile: { pace: 64, depth: 80, battery: 40, planning: 48, play: 72 }, quirk: "collects vintage postcards from estate sales", mismatchTake: "prefers DC winter coats over August humidity every time" },
    { id: "a7", name: "Zoe", track: "A", neighborhood: "Petworth", intent: "Romance-First", vaultVerified: true, checkedIn: true, profile: { pace: 70, depth: 68, battery: 60, planning: 55, play: 78 }, quirk: "learned to throw pottery on a whim last winter", mismatchTake: "packs only a backpack even for two-week international trips" },
    { id: "a8", name: "Nora", track: "A", neighborhood: "Bloomingdale", intent: "Romance + Open to Friends", vaultVerified: true, checkedIn: true, profile: { pace: 60, depth: 76, battery: 50, planning: 44, play: 74 }, quirk: "is a proud, lifelong cilantro skeptic", mismatchTake: "reads the last page of a mystery novel first sometimes" },

    // Track B (8 guests)
    { id: "b1", name: "Jordan", track: "B", neighborhood: "Adams Morgan", intent: "Romance-First", vaultVerified: true, checkedIn: true, profile: { pace: 70, depth: 76, battery: 48, planning: 45, play: 74 }, quirk: "has seen the same indie band seven times", mismatchTake: "still owns and plays a working Nintendo 64" },
    { id: "b2", name: "Marcus", track: "B", neighborhood: "U Street", intent: "Romance + Open to Friends", vaultVerified: true, checkedIn: true, profile: { pace: 64, depth: 80, battery: 50, planning: 54, play: 72 }, quirk: "makes homemade hot sauce for friends every holiday", mismatchTake: "has never had a cup of coffee and runs purely on chai" },
    { id: "b3", name: "Devon", track: "B", neighborhood: "Mount Pleasant", intent: "Romance-First", vaultVerified: true, checkedIn: true, profile: { pace: 74, depth: 72, battery: 58, planning: 48, play: 78 }, quirk: "played competitive ultimate frisbee on the National Mall", mismatchTake: "knows every Metro Red Line stop in exact order" },
    { id: "b4", name: "Sam", track: "B", neighborhood: "Capitol Hill", intent: "Curious & Testing It Out", vaultVerified: true, checkedIn: true, profile: { pace: 56, depth: 74, battery: 44, planning: 52, play: 68 }, quirk: "hosts a monthly soup-and-board-games night", mismatchTake: "takes neighborhood architecture walks with a 35mm film camera" },
    { id: "b5", name: "Nolan", track: "B", neighborhood: "Dupont Circle", intent: "Romance + Open to Friends", vaultVerified: true, checkedIn: true, profile: { pace: 66, depth: 70, battery: 54, planning: 56, play: 70 }, quirk: "spent two months house-sitting in Lisbon", mismatchTake: "keeps an emergency hammock in the trunk at all times" },
    { id: "b6", name: "Mateo", track: "B", neighborhood: "Columbia Heights", intent: "Romance-First", vaultVerified: true, checkedIn: true, profile: { pace: 72, depth: 78, battery: 52, planning: 46, play: 76 }, quirk: "has a strongly defended ranking of every Smithsonian museum", mismatchTake: "can name almost any 90s sitcom theme song in 3 seconds" },
    { id: "b7", name: "Tariq", track: "B", neighborhood: "Shaw", intent: "Romance + Open to Friends", vaultVerified: true, checkedIn: false, profile: { pace: 62, depth: 68, battery: 60, planning: 58, play: 66 }, quirk: "accidentally joined a DC run club mid-jog at mile 4", mismatchTake: "swears the best bookstores also serve espresso" },
    { id: "b8", name: "Owen", track: "B", neighborhood: "Glover Park", intent: "Romance-First", vaultVerified: true, checkedIn: true, profile: { pace: 60, depth: 74, battery: 46, planning: 42, play: 72 }, quirk: "speaks three languages (one mostly for ordering food)", mismatchTake: "prefers rainy-day cooking over sunny weekend brunch patios" }
];
