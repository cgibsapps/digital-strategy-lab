export const THEMES = [
    {
        id: "loom",
        name: "The Loom & Stitch",
        shortName: "Loom & Stitch",
        tagline: "Tactile textile craft — woven indigo, cotton & stitched threads",
        inspiration: "Handwoven tapestries, indie craft studios & the literal Common Thread name",
        swatches: ["#FAF8F4", "#263B5E", "#D65A38", "#E2A43B"],
        fontLabel: "Newsreader + DM Sans",
        signatureDetail: "Woven Thursday ticket, dashed stitch borders & vertical thread connecting your 3 live prompts",
        heroBadge: "Woven in Washington, DC • Photo-Blind & Human-Verified",
        sparkLabel: "Interlaced Spark",
        friendLabel: "Woven Friend",
        passTitlePrefix: "Your woven seat is ready"
    },
    {
        id: "riso",
        name: "Neighborhood Risograph",
        shortName: "Risograph Flyer",
        tagline: "Indie DC print shop — newsprint, vermilion, cobalt & ink stamps",
        inspiration: "Adams Morgan risograph posters, indie bakery menus & letterpress coasters",
        swatches: ["#FBF7EE", "#E84C2B", "#214CE0", "#F6C33B"],
        fontLabel: "Bricolage Grotesque + DM Sans",
        signatureDetail: "Bold flyer hero, tilted ink-stamp badges, offset print shadows & perforated tear-off ticket stub",
        heroBadge: "DC PRINT EDITION • NO SWIPING • ZERO VELVET ROPE",
        sparkLabel: "MUTUAL SPARK",
        friendLabel: "FRIEND STAMP",
        passTitlePrefix: "ADMIT ONE — THURSDAY POOL"
    },
    {
        id: "matchbook",
        name: "Collectible Bar Matchbook",
        shortName: "Bar Matchbook",
        tagline: "Playful retro hospitality — diner cream, cherry red & booth teal",
        inspiration: "Neighborhood diner menus, vintage cocktail matchbooks & retro DC postcards",
        swatches: ["#FDF8EE", "#D63A2F", "#1E6F73", "#E8A825"],
        fontLabel: "Fraunces Bold + IBM Plex Mono",
        signatureDetail: "Thursday Night Specials menu picker, collectible matchbook door pass with striker strip & Strike-a-Match reveals",
        heroBadge: "A GOOD MATCH • EST. WASHINGTON, DC • NO. 01",
        sparkLabel: "Struck a Match",
        friendLabel: "Table Regular",
        passTitlePrefix: "Close Cover Before Striking"
    },
    {
        id: "golden",
        name: "Golden Hour Patio",
        shortName: "Golden Hour Patio",
        tagline: "Daylight-to-twilight warmth — apricot mist, persimmon & plum dusk",
        inspiration: "14th Street golden-hour patios shifting smoothly into string-lit dusk",
        swatches: ["#FFF6EE", "#E85D3F", "#4A2E4B", "#F4B041"],
        fontLabel: "Outfit + Plus Jakarta Sans",
        signatureDetail: "Sunlit-to-twilight ambient washes, bubbly neighborhood chips & cozy plum-dusk evening rounds",
        heroBadge: "Golden Hour in DC • 7:00 PM Rounds → 8:15 PM Hangout",
        sparkLabel: "Golden Spark",
        friendLabel: "Twilight Friend",
        passTitlePrefix: "Saved your patio seat"
    }
];

export function getThemeById(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
}
