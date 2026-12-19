export const THEMES = [
    {
        id: "loom",
        name: "The Loom & Stitch",
        shortName: "Loom & Stitch",
        tagline: "Tactile textile craft — indigo denim, unbleached cotton, ochre stitch & woven teal",
        inspiration: "Handwoven tapestries, indie craft studios & the literal Common Thread name",
        swatches: ["#FAF8F4", "#263B5E", "#D99A2E", "#2A6B62"],
        fontLabel: "Newsreader + DM Sans",
        signatureDetail: "Woven Thursday ticket with dashed gold stitching, indigo evening rounds & vertical stitched thread linking your 3 live prompts",
        heroBadge: "Woven in Washington, DC • Photo-Blind & Human-Verified",
        sparkLabel: "Interlaced Spark",
        friendLabel: "Woven Friend",
        passTitlePrefix: "Your woven seat is ready"
    },
    {
        id: "golden",
        name: "Golden Hour Patio",
        shortName: "Golden Hour Patio",
        tagline: "Daylight-to-twilight warmth — apricot mist, sunset rose, honey glow & plum dusk",
        inspiration: "14th Street golden-hour patios shifting smoothly into string-lit DC dusk",
        swatches: ["#FFF5EB", "#4A2E4B", "#D64F6C", "#E8A333"],
        fontLabel: "Outfit + Plus Jakarta Sans",
        signatureDetail: "Sunlit-to-twilight ambient washes, soft rounded patio cards, sunset boarding pass & cozy plum-dusk evening rounds",
        heroBadge: "Golden Hour in DC • 7:00 PM Rounds → 8:15 PM Hangout",
        sparkLabel: "Golden Spark",
        friendLabel: "Twilight Friend",
        passTitlePrefix: "Saved your patio seat"
    }
];

export function getThemeById(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
}
