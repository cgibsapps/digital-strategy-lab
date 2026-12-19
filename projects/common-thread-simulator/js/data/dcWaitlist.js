const FIRST_NAMES = [
    "Maya", "Jordan", "Priya", "Marcus", "Hannah", "Devon", "Elena", "Sam",
    "Tessa", "Nolan", "Aisha", "Caleb", "Claire", "Mateo", "Zoe", "Tariq",
    "Nora", "Miles", "Keiko", "Owen", "Camille", "Julian", "Sonia", "Ben",
    "Leila", "Grant", "Ruby", "Andre", "Mina", "Theo", "Simone", "Lucas",
    "Naomi", "Eli", "Chloe", "Dante", "Amara", "Will", "Talia", "Gavin",
    "Freya", "Isaac", "Lydia", "Rohan", "Gemma", "Malik", "Iris", "Noah",
    "Bryn", "Victor", "Margo", "Leo", "Kendra", "Finn", "Sasha", "Cole",
    "Daphne", "Adrian", "Nina", "Wyatt", "Jada", "Henry", "Paloma", "Evan"
];

const NEIGHBORHOODS = [
    "Adams Morgan", "Dupont Circle", "Mount Pleasant", "Shaw", "Capitol Hill",
    "Logan Circle", "Petworth", "U Street", "Columbia Heights", "Navy Yard",
    "Georgetown", "Bloomingdale", "Glover Park", "NoMa", "Cleveland Park", "H Street"
];

const INTENTS = [
    "Romance-First",
    "Romance + Open to Friends",
    "Romance + Open to Friends",
    "Curious & Testing It Out"
];

const QUIRKS = [
    "ran the Marine Corps Marathon last fall",
    "is a passionate cilantro skeptic",
    "once lived on a sailboat for a summer",
    "keeps a ranked spreadsheet of DC breakfast tacos",
    "has seen the same indie band seven times",
    "bakes sourdough every Sunday afternoon",
    "knows every Metro Red Line stop in order",
    "volunteers with a Potomac watershed cleanup crew",
    "collects weird vintage postcards from estate sales",
    "still owns a working Nintendo 64",
    "speaks three languages (one mostly for ordering food)",
    "has never had a cup of coffee and runs on chai",
    "can name almost any 90s sitcom theme in 3 seconds",
    "spent two months house-sitting in Lisbon",
    "takes neighborhood architectural walks with a film camera",
    "makes homemade hot sauce for friends every holiday",
    "played competitive ultimate frisbee on the National Mall",
    "swears the best bookstores also serve espresso",
    "has a strong, defensible ranking of Smithsonian museums",
    "hosts a monthly soup-and-board-games night",
    "learned to throw pottery on a whim last winter",
    "keeps an emergency hammock in their trunk",
    "once accidentally joined a local DC run club at mile 4",
    "prefers rainy-day cooking over sunny brunch patios"
];

const MISMATCH_TAKES = [
    "thinks getting to the airport 3 hours early is deeply relaxing",
    "will happily eat breakfast food for dinner four nights a week",
    "believes pineapple on pizza is genuinely underrated",
    "prefers winter layering over DC August humidity every time",
    "never skips movie trailers and arrives 20 minutes early",
    "reads the last page of a mystery novel first sometimes",
    "likes loud lively coffee shops more than silent libraries",
    "packs only a backpack even for a two-week trip"
];

export const DC_DATE_SPOTS = {
    pace_low: "Sunday morning pastries at Yellow + a slow stroll down Georgetown's quiet side streets",
    pace_high: "Saturday morning coffee at The Wydown + a loop through Rock Creek Park",
    depth_high: "Corner booth wine & conversation at The Royal in LeDroit Park",
    depth_low: "Playful patio pizzas & banter at Sonny's Pizza in Park View",
    battery_low: "Cozy table for two at Kramers in Dupont Circle (browse books first)",
    battery_high: "Lively Thursday trivia or shared plates at Tryst in Adams Morgan",
    planning_low: "Spontaneous taco & gelato wander along 14th Street",
    planning_high: "Booked window seats at Dauphine's or a planned Smithsonian late-night visit",
    play_high: "Indie movie at Suns Cinema followed by late-night dumplings in Mount Pleasant",
    play_low: "Classic neighborhood pasta & natural wine at Red Hen in Bloomingdale"
};

function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

export function generateDcWaitlist(count = 64, seedOffset = 0) {
    const people = [];
    for (let i = 0; i < count; i++) {
        // Use natural bell-ish spread across 0-100 on all 5 dimensions
        const r = () => clamp(Math.round((Math.random() + Math.random()) * 50), 8, 92);
        const profile = {
            pace: r(),
            depth: r(),
            battery: r(),
            planning: r(),
            play: r()
        };
        const name = FIRST_NAMES[(i + seedOffset) % FIRST_NAMES.length];
        people.push({
            id: `dc_${seedOffset}_${i}`,
            name,
            age: 25 + ((i * 3 + seedOffset) % 13),
            neighborhood: NEIGHBORHOODS[(i * 5 + seedOffset) % NEIGHBORHOODS.length],
            intent: INTENTS[(i + seedOffset) % INTENTS.length],
            profile,
            quirk: QUIRKS[(i + seedOffset) % QUIRKS.length],
            mismatchTake: MISMATCH_TAKES[(i * 3 + seedOffset) % MISMATCH_TAKES.length]
        });
    }
    return people;
}
