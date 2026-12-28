import { getCurrentSeason, toCamelHashtag } from '../utils/helpers.js';

export const TAXON_META = {
    Aves: {
        badge: 'Bird',
        role: 'controlling insect populations, dispersing native seeds, and signaling healthy local tree canopy and waterways',
        habitatNeed: 'layered native shrubs, safe flight corridors, and clean freshwater',
        stewardship: {
            neighbors: 'Turn off non-essential outdoor lights between 11 PM and 6 AM and add simple window-collision decals to reflective glass panes to protect local and migrating birds.',
            gardeners: 'Plant berry- and seed-producing native shrubs and keep a shallow, refreshed birdbath available, skipping broad-spectrum lawn pesticides that wipe out nestling food.',
            stewards: 'Give nesting and foraging birds generous buffer distance along shorelines and trails, and log unusual seasonal sightings to help biologists track migration shifts.'
        }
    },
    Mammalia: {
        badge: 'Mammal',
        role: 'shaping understory habitats, cycling nutrients, and anchoring local food webs from neighborhood parks to open corridors',
        habitatNeed: 'connected green corridors, undisturbed shelter, and conflict-free coexistence with people',
        stewardship: {
            neighbors: 'Keep neighborhood coexistence smooth by securing trash bins, feeding pets indoors, and keeping dogs leashed on natural trails so wild mammals keep their natural foraging habits.',
            gardeners: 'Preserve a quiet brush pile or mature native tree snag at the edge of your yard to give native mammals natural shelter without relying on human food sources.',
            stewards: 'Back local wildlife-crossing projects and connected public-land corridors that keep seasonal mammal movement safe from high-speed roadways.'
        }
    },
    Insecta: {
        badge: 'Pollinator / Insect',
        role: 'pollinating native wildflowers and crops while supplying essential protein for songbirds and freshwater fish',
        habitatNeed: 'native host plants, chemical-free soil, and undisturbed leaf litter',
        stewardship: {
            neighbors: 'Swap harsh patio insecticides for native-friendly yard care, and leave a patch of fallen leaves in garden beds where overwintering pollinators shelter.',
            gardeners: 'Plant clustered drifts of region-specific native perennials that bloom across spring, summer, and fall so local insects have reliable nectar and larval host plants.',
            stewards: 'Join a neighborhood pollinator count or community meadow restoration day to replace mowed turf strips with native flowering corridors.'
        }
    },
    Reptilia: {
        badge: 'Reptile',
        role: 'keeping rodent and insect populations balanced while indicating healthy wetlands, sun-warmed banks, and connected soil habitats',
        habitatNeed: 'undisturbed basking banks, clean water edges, and safe road crossings',
        stewardship: {
            neighbors: 'Watch slow-moving road crossings near wetlands after rainstorms; if helping a turtle cross safely, always move it in the exact direction it was already headed.',
            gardeners: 'Skip plastic landscaping netting, which frequently traps snakes and turtles, and retain natural rock or log edges near sunny garden borders.',
            stewards: 'Support local wetland buffer protections and keep shoreline fishing line and litter out of basking zones.'
        }
    },
    Amphibia: {
        badge: 'Amphibian',
        role: 'acting as living water-quality barometers whose permeable skin reflects the health of local streams, vernal pools, and stormwater runoff',
        habitatNeed: 'clean, pesticide-free streams, damp leaf cover, and intact vernal pools',
        stewardship: {
            neighbors: 'Reduce lawn fertilizer and storm-drain runoff, every drop washing off neighborhood driveways flows straight into local amphibian breeding creeks.',
            gardeners: 'Install a small rain barrel or native rain garden to filter roof runoff naturally while creating moist, shaded micro-habitats.',
            stewards: 'Protect ephemeral spring vernal pools during wet-weather trail hikes by staying on marked paths and keeping pets out of breeding ponds.'
        }
    },
    Plantae: {
        badge: 'Local Flora',
        role: 'anchoring local soil, cooling urban heat islands, filtering stormwater runoff, and feeding native insects and wildlife',
        habitatNeed: 'healthy living soil, natural rainfall infiltration, and protection from aggressive invasive vines',
        stewardship: {
            neighbors: 'Check whether aggressive invasives like English ivy or bush honeysuckle are crowding out native trees in your neighborhood park, and join a local weekend pull.',
            gardeners: 'Choose regionally native species matched to your sun and soil conditions; native roots run deeper, need far less watering, and support dramatically more local wildlife.',
            stewards: 'Clean mud and seeds off hiking boots before moving between trailheads to prevent spreading invasive plants into intact native habitats.'
        }
    },
    default: {
        badge: 'Local Wildlife',
        role: 'strengthening local biodiversity and keeping neighborhood ecosystems resilient through changing seasons',
        habitatNeed: 'clean water, native vegetation, and connected green space',
        stewardship: {
            neighbors: 'Reduce single-use plastics and chemical runoff around your block, everyday household habits directly shape water and habitat quality downstream.',
            gardeners: 'Replace even a small corner of turf grass with regionally native plants to create an immediate stepping-stone habitat for local wildlife.',
            stewards: 'Keep logging community observations on open platforms like iNaturalist so conservation planners have accurate, ground-level local data.'
        }
    }
};

export const LENS_META = {
    neighbors: {
        label: 'Everyday Neighbors',
        hookPrefix: 'Spotted right around',
        emailLeadMagnet: 'Seasonal Local Wildlife Alerts & Family Nature Guide',
        conversionPath: 'Low-friction community pledge → Entry-level digital or print-magazine membership welcome offer',
        crmSegmentPrefix: 'community_explorer'
    },
    gardeners: {
        label: 'Backyard Habitat',
        hookPrefix: 'Wild neighbor near',
        emailLeadMagnet: 'ZIP-Matched Native Plant Checklist & Seasonal Yard Calendar',
        conversionPath: '3-part habitat welcome series → Backyard Wildlife Habitat certification or native plant kit conversion',
        crmSegmentPrefix: 'habitat_gardener'
    },
    stewards: {
        label: 'Outdoor Stewards',
        hookPrefix: 'Field report from',
        emailLeadMagnet: 'Regional Conservation Field Brief & State Affiliate Dispatch',
        conversionPath: 'State-level public-lands action alert → Recurring conservation supporter & affiliate membership',
        crmSegmentPrefix: 'outdoor_steward'
    }
};

export function buildStrategistBlueprint(species, location, lens = 'neighbors') {
    const season = getCurrentSeason();
    const meta = TAXON_META[species.iconicTaxon] || TAXON_META.default;
    const lensInfo = LENS_META[lens] || LENS_META.neighbors;
    const stateSlug = String(location.state || 'US').toLowerCase();
    const taxonSlug = String(species.iconicTaxon || 'wildlife').toLowerCase();

    const seoQuery = `"${species.commonName} in ${location.city} ${location.state}" / "${season.label.toLowerCase()} ${meta.badge.toLowerCase()} sightings ${location.zip}"`;
    const gaEvent = `local_wild_kit_engage { zip: "${location.zip}", taxon: "${taxonSlug}", voice: "${lens}" }`;
    const crmSegment = `${lensInfo.crmSegmentPrefix}_${stateSlug}_${taxonSlug}`;

    let nextStepCta = '';
    if (lens === 'gardeners') {
        nextStepCta = `Offer a ${location.state}-specific native plant list supporting ${species.commonName} habitat in exchange for email opt-in.`;
    } else if (lens === 'stewards') {
        nextStepCta = `Route into ${location.state} affiliate corridor & habitat advocacy alerts tagged for ${meta.badge.toLowerCase()} conservation.`;
    } else {
        nextStepCta = `Trigger a ${season.label.toLowerCase()} "${location.city} Wild Neighbors" email opt-in leading into a 3-step member welcome series.`;
    }

    return {
        seoQuery,
        gaEvent,
        crmSegment,
        nextStepCta,
        stageTags: {
            story: 'Stage 1 • SEO / AEO Discovery',
            social: 'Stage 2 • Social Share & Reach',
            stewardship: 'Stage 3–4 • Opt-In & Action Bridge'
        }
    };
}

export function buildMacroFunnelData(location, lens = 'neighbors', taxon = 'all') {
    const season = getCurrentSeason();
    const lensInfo = LENS_META[lens] || LENS_META.neighbors;
    const placeLabel = `${location.city}, ${location.state}`;
    const taxonLabel = taxon === 'all' ? 'Multi-Species Wildlife Mix' : (TAXON_META[taxon]?.badge || taxon);

    return {
        contextSummary: `${placeLabel} (${location.zip}) • ${lensInfo.label} • ${taxonLabel}`,
        stages: [
            {
                step: 'Stage 1 • Acquisition',
                title: 'Organic SEO & AEO Discovery',
                detail: `Captures high-intent local search and AI-overview queries (e.g., "what wildlife is active in ${placeLabel} this ${season.label.toLowerCase()}") using structured common + scientific entity pairs.`,
                kpi: 'Organic entrance rate & AI search citation share'
            },
            {
                step: 'Stage 2 • Engagement',
                title: 'Low friction Interactive Tool',
                detail: `Turns passive readers into active participants through instant ZIP personalization and voice switching, generating first-party behavioral signals without gated paywalls.`,
                kpi: 'GA4 custom events: zip_lookup, voice_toggle & kit_copy'
            },
            {
                step: 'Stage 3 • Capture',
                title: 'Contextual Email Welcome Series',
                detail: `Pairs the local stewardship tip with a high-relevance opt-in ("${lensInfo.emailLeadMagnet}"), automatically tagging CRM records by ZIP (${location.zip}), state (${location.state}), and persona.`,
                kpi: 'Tool-to-email conversion rate & 30-day welcome open rate'
            },
            {
                step: 'Stage 4 • Conversion',
                title: 'Advocacy & Membership ROI',
                detail: `Routes tagged ${location.state} subscribers into the highest-fit conversion path: ${lensInfo.conversionPath}. Bridges organic web traffic to both digital fundraising and offline mail-in membership.`,
                kpi: 'Advocacy action rate, donor conversion & affiliate growth'
            }
        ]
    };
}

export function buildEditorialKit(species, location, lens = 'neighbors') {
    const season = getCurrentSeason();
    const meta = TAXON_META[species.iconicTaxon] || TAXON_META.default;
    const lensInfo = LENS_META[lens] || LENS_META.neighbors;
    const placeLabel = `${location.city}, ${location.state}`;
    const countText = species.observationsCount
        ? `${species.observationsCount} verified community sightings`
        : 'recent community sightings';

    let microStory = '';
    if (lens === 'gardeners') {
        microStory = `You don’t need a national park to spot the ${species.commonName} (${species.scientificName}), citizen scientists around ${placeLabel} logged ${countText} recently. During ${season.cue}, this ${meta.badge.toLowerCase()} plays a quiet, vital role by ${meta.role}, thriving wherever yards and neighborhood parks offer ${meta.habitatNeed}.`;
    } else if (lens === 'stewards') {
        microStory = `Recent field logs around ${placeLabel} highlight ${countText} of the ${species.commonName} (${species.scientificName}). Tracking this ${meta.badge.toLowerCase()} through ${season.cue} gives local conservationists a practical pulse check on ecosystem health, as the species supports the region by ${meta.role}.`;
    } else {
        microStory = `Look closely on your next walk around ${placeLabel}: neighbors and community scientists have logged ${countText} of the ${species.commonName} (${species.scientificName}) nearby. Especially active during ${season.cue}, this ${meta.badge.toLowerCase()} helps keep local ecosystems healthy by ${meta.role}.`;
    }

    const speciesTag = toCamelHashtag(species.commonName);
    const locationTag = toCamelHashtag(`${location.city} ${location.state}`);

    const socialQuestion = lens === 'gardeners'
        ? `Have you spotted a ${species.commonName} visiting your yard or neighborhood park this ${season.label.toLowerCase()}?`
        : lens === 'stewards'
            ? `Where have you been spotting ${species.commonName} activity on local trails or waterways lately?`
            : `Have you spotted a ${species.commonName} around ${location.city} lately? Drop your favorite sighting spot below!`;

    const socialCaption = `${lensInfo.hookPrefix} ${placeLabel}: the ${species.commonName}! Community naturalists logged ${countText} nearby this season. ${socialQuestion} #LocalWild #CitizenScience ${season.hashtag} ${speciesTag} ${locationTag}`;

    const stewardshipTip = meta.stewardship[lens] || meta.stewardship.neighbors;

    const suggestedAltText = `Close-up wildlife photograph of a ${species.commonName} (${species.scientificName}), a ${meta.badge.toLowerCase()} recently observed near ${placeLabel}.`;

    const strategy = buildStrategistBlueprint(species, location, lens);

    return {
        badge: meta.badge,
        seasonLabel: season.label,
        microStory,
        socialCaption,
        stewardshipTip,
        suggestedAltText,
        strategy
    };
}