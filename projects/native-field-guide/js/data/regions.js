export const SPACES = {
    balcony: {
        id: 'balcony',
        label: 'Balcony / Container',
        shortLabel: 'Balcony',
        hint: 'Compact native perennials & dwarf shrubs that thrive in 12–18" pots.'
    },
    yard: {
        id: 'yard',
        label: 'Home Yard',
        shortLabel: 'Home Yard',
        hint: 'Resilient native beds, border shrubs, and understory trees for residential lots.'
    },
    park: {
        id: 'park',
        label: 'Community Park',
        shortLabel: 'Community Park',
        hint: 'High-impact canopy trees, meadow drifts, and sturdy native shrubs for shared spaces.'
    }
};

export const PRESETS = {
    '20001': {
        zip: '20001',
        city: 'Washington',
        state: 'DC',
        ecoregionId: 'mid-atlantic'
    },
    '27954': {
        zip: '27954',
        city: 'Outer Banks (Nags Head)',
        state: 'NC',
        ecoregionId: 'southeast'
    },
    '59715': {
        zip: '59715',
        city: 'Bozeman',
        state: 'MT',
        ecoregionId: 'mountain-west'
    },
    '98101': {
        zip: '98101',
        city: 'Seattle',
        state: 'WA',
        ecoregionId: 'pacific-nw'
    }
};

export const STATE_TO_ECOREGION = {
    DC: 'mid-atlantic', MD: 'mid-atlantic', VA: 'mid-atlantic', DE: 'mid-atlantic',
    PA: 'mid-atlantic', NJ: 'mid-atlantic', NY: 'mid-atlantic', CT: 'mid-atlantic',
    RI: 'mid-atlantic', MA: 'mid-atlantic', VT: 'mid-atlantic', NH: 'mid-atlantic',
    ME: 'mid-atlantic', WV: 'mid-atlantic',

    NC: 'southeast', SC: 'southeast', GA: 'southeast', FL: 'southeast',
    AL: 'southeast', MS: 'southeast', LA: 'southeast', TN: 'southeast',
    AR: 'southeast', KY: 'southeast',

    OH: 'midwest', MI: 'midwest', IN: 'midwest', IL: 'midwest',
    WI: 'midwest', MN: 'midwest', IA: 'midwest', MO: 'midwest',
    ND: 'midwest', SD: 'midwest', NE: 'midwest', KS: 'midwest',

    MT: 'mountain-west', WY: 'mountain-west', ID: 'mountain-west',
    CO: 'mountain-west', UT: 'mountain-west', NV: 'mountain-west',

    TX: 'southwest', OK: 'southwest', NM: 'southwest',
    AZ: 'southwest', CA: 'southwest', HI: 'southwest',

    WA: 'pacific-nw', OR: 'pacific-nw', AK: 'pacific-nw'
};

export const ECOREGIONS = {
    'mid-atlantic': {
        id: 'mid-atlantic',
        name: 'Mid-Atlantic & Northeast',
        summary: 'Deciduous forests, urban river corridors, and Chesapeake/Atlantic watersheds.',
        lookalikes: [
            {
                id: 'ivy-creeper',
                label: 'English Ivy vs. Virginia Creeper',
                invasive: {
                    commonName: 'English Ivy',
                    scientificName: 'Hedera helix',
                    idCue: 'Glossy, dark evergreen 3- to 5-lobed leaves that stay green all winter; thick hairy vines cling tightly to tree trunks.',
                    threat: 'Smothers forest floors, blocks native wildflowers, and adds heavy sail weight that topples mature canopy trees in windstorms.'
                },
                native: {
                    commonName: 'Virginia Creeper',
                    scientificName: 'Parthenocissus quinquefolia',
                    idCue: 'Compound leaves divided into 5 distinct toothed leaflets that turn brilliant crimson in autumn and drop in winter.',
                    benefit: 'Feeds over 35 songbird species with high-fat fall berries and hosts native sphinx moth caterpillars without strangling healthy trees.'
                },
                spotDifference: 'Count the leaflets: Virginia Creeper has 5 separate leaflets on one stem ("leaves of five, let it thrive"), while English Ivy has a single waxy, evergreen lobed leaf.'
            },
            {
                id: 'pear-serviceberry',
                label: 'Bradford Pear vs. Serviceberry',
                invasive: {
                    commonName: 'Callery / Bradford Pear',
                    scientificName: 'Pyrus calleryana',
                    idCue: 'Dense, foul-smelling white spring blooms, glossy teardrop leaves with wavy edges, and brittle V-shaped branch crotches.',
                    threat: 'Escapes yards to form thorny, impenetrable thickets in meadows and roadsides that crowd out native pollinators and grassland birds.'
                },
                native: {
                    commonName: 'Downy Serviceberry',
                    scientificName: 'Amelanchier arborea',
                    idCue: 'Airy, starry white spring blossoms with 5 narrow petals, smooth gray bark with vertical streaks, and sweet purple June berries.',
                    benefit: 'Supports 120+ native butterfly and moth species and delivers early-summer berries prized by cedar waxwings, robins, and orioles.'
                },
                spotDifference: 'Smell and petals: Bradford Pear flowers smell fishy with round overlapping petals, while Serviceberry has delicate, strap-like petals and smooth striped bark.'
            },
            {
                id: 'barberry-sweetspire',
                label: 'Japanese Barberry vs. Sweetspire',
                invasive: {
                    commonName: 'Japanese Barberry',
                    scientificName: 'Berberis thunbergii',
                    idCue: 'Small spoon-shaped leaves (often burgundy), sharp single spines along arched branches, and bright red oval berries.',
                    threat: 'Creates humid, deer-resistant thickets that harbor dramatically higher densities of Lyme-carrying blacklegged ticks while displacing native understory.'
                },
                native: {
                    commonName: 'Virginia Sweetspire',
                    scientificName: 'Itea virginica',
                    idCue: 'Thornless arching branches, fragrant cascading white flower spikes in late spring, and glowing scarlet-to-plum fall foliage.',
                    benefit: 'Provides rich nectar for native bees and butterflies, stabilizes damp soils, and delivers four-season garden beauty with zero thorns.'
                },
                spotDifference: 'Check the stems: Japanese Barberry hides needle-sharp thorns at every leaf node; Virginia Sweetspire is completely thornless with long nodding white blooms.'
            }
        ],
        natives: [
            {
                id: 'ma-coneflower',
                commonName: 'Purple Coneflower',
                scientificName: 'Echinacea purpurea',
                sun: 'Full Sun',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Magnet for native bumblebees, swallowtail butterflies, and goldfinches that eat winter seedheads.',
                spaceTips: {
                    balcony: 'Thrives in a 14-inch well-drained pot; skip deadheading in fall so songbirds can visit.',
                    yard: 'Plant in sunny clusters of 3–5 for effortless drought-tolerant summer color.',
                    park: 'Ideal for sunny pollinator borders and low-mow civic entryways.'
                }
            },
            {
                id: 'ma-beebalm',
                commonName: 'Wild Bergamot (Bee Balm)',
                scientificName: 'Monarda fistulosa',
                sun: 'Full–Part Sun',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Essential nectar source for ruby-throated hummingbirds, hummingbird moths, and specialist native bees.',
                spaceTips: {
                    balcony: 'Choose a roomy 16-inch container with good airflow to keep foliage crisp.',
                    yard: 'Forms fragrant lavender drifts that resist deer browsing naturally.',
                    park: 'Anchors community pollinator meadows and blooms heavily in midsummer.'
                }
            },
            {
                id: 'ma-cardinal',
                commonName: 'Cardinal Flower',
                scientificName: 'Lobelia cardinalis',
                sun: 'Part Shade',
                water: 'Medium–Moist',
                spaces: ['balcony', 'yard'],
                wildlife: 'Brilliant scarlet spires evolved specifically to feed migrating ruby-throated hummingbirds.',
                spaceTips: {
                    balcony: 'Great for shaded apartment balconies—use a self-watering planter to keep soil evenly damp.',
                    yard: 'Excels in rain gardens, downspout basins, and moist shaded borders.'
                }
            },
            {
                id: 'ma-blackeyed',
                commonName: 'Black-eyed Susan',
                scientificName: 'Rudbeckia hirta',
                sun: 'Full Sun',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Hosts silvery checkerspot caterpillars and feeds dozens of native sweat bees and hoverflies.',
                spaceTips: {
                    balcony: 'Easy starter native for sunny railings and 12-inch containers.',
                    yard: 'Re-seeds gently to fill bare spots and outcompete lawn weeds.',
                    park: 'High-visibility golden blooms that thrive in lean urban soils.'
                }
            },
            {
                id: 'ma-sweetspire',
                commonName: 'Virginia Sweetspire',
                scientificName: 'Itea virginica',
                sun: 'Sun–Part Shade',
                water: 'Medium–Moist',
                spaces: ['yard', 'park'],
                wildlife: 'Fragrant spring nectar spikes for butterflies plus dense, thornless nesting cover for songbirds.',
                spaceTips: {
                    yard: 'Direct, thornless swap for Japanese Barberry along foundation beds.',
                    park: 'Stabilizes stormwater bioswales and shaded park stream banks.'
                }
            },
            {
                id: 'ma-redbud',
                commonName: 'Eastern Redbud',
                scientificName: 'Cercis canadensis',
                sun: 'Sun–Part Shade',
                water: 'Medium',
                spaces: ['yard', 'park'],
                wildlife: 'Early-spring magenta blooms feed emerging bumblebee queens and leafcutter bees use the heart-shaped leaves.',
                spaceTips: {
                    yard: 'Compact understory tree (20–30 ft) that fits comfortably in urban front yards.',
                    park: 'Stunning native street-tree and park-edge replacement for invasive Bradford Pear.'
                }
            }
        ]
    },

    southeast: {
        id: 'southeast',
        name: 'Southeast & Coastal Plain',
        summary: 'Maritime forests, coastal barrier islands, wetlands, and warm piedmont habitats.',
        lookalikes: [
            {
                id: 'privet-yaupon',
                label: 'Chinese Privet vs. Yaupon Holly',
                invasive: {
                    commonName: 'Chinese Privet',
                    scientificName: 'Ligustrum sinense',
                    idCue: 'Opposite oval leaves on fuzzy twigs, clusters of tiny white flowers, and dark blue-black winter berries.',
                    threat: 'Forms dense evergreen walls along coastal woods and creeks that block sunlight and starve out native wildflowers and tree seedlings.'
                },
                native: {
                    commonName: 'Yaupon Holly',
                    scientificName: 'Ilex vomitoria',
                    idCue: 'Alternate, small glossy evergreen leaves with gently scalloped edges and bright translucent red berries on female shrubs.',
                    benefit: 'Salt-tolerant coastal powerhouse that feeds migrating songbirds, supports Henry’s elfin butterflies, and resists drought and wind.'
                },
                spotDifference: 'Leaf arrangement & berries: Privet leaves grow directly opposite each other with dark purple-black berries; Yaupon Holly leaves alternate along the stem with bright red berries.'
            },
            {
                id: 'kudzu-honeysuckle',
                label: 'Kudzu vs. Coral Honeysuckle',
                invasive: {
                    commonName: 'Kudzu',
                    scientificName: 'Pueraria montana',
                    idCue: 'Huge fuzzy 3-leaflet leaves on fast-growing hairy vines that can surge up to a foot per day in summer.',
                    threat: 'Blankets entire forest edges and coastal thickets, collapsing mature trees under its weight and wiping out native plant diversity.'
                },
                native: {
                    commonName: 'Coral Honeysuckle',
                    scientificName: 'Lonicera sempervirens',
                    idCue: 'Smooth, blue-green opposite leaves (top pairs fused around the stem) with vivid coral-red tubular flowers.',
                    benefit: 'Well-behaved native vine that acts as a top nectar refueling station for ruby-throated hummingbirds and hosts snowberry clearwing moths.'
                },
                spotDifference: 'Look at the leaf texture and blooms: Kudzu has massive hairy 3-part leaves; Coral Honeysuckle has smooth paired leaves and bright red hummingbird trumpets.'
            },
            {
                id: 'japhoney-jessamine',
                label: 'Japanese Honeysuckle vs. Carolina Jessamine',
                invasive: {
                    commonName: 'Japanese Honeysuckle',
                    scientificName: 'Lonicera japonica',
                    idCue: 'Twining woody vine with white-to-yellow fragrant flowers and glossy black berries in fall.',
                    threat: 'Girdles young native saplings and creates choking ground mats across piedmont and coastal woodlands.'
                },
                native: {
                    commonName: 'Carolina Jessamine',
                    scientificName: 'Gelsemium sempervirens',
                    idCue: 'Slender reddish stems, narrow glossy evergreen leaves, and cheerful bright yellow trumpet blooms in late winter and early spring.',
                    benefit: 'Delivers vital early-season nectar for emerging native bees and hummingbirds without strangling neighboring trees.'
                },
                spotDifference: 'Bloom shape & berries: Japanese Honeysuckle has split two-lipped white/yellow flowers and black berries; Carolina Jessamine has smooth golden trumpets and dry seed pods.'
            }
        ],
        natives: [
            {
                id: 'se-blanket',
                commonName: 'Indian Blanket Flower',
                scientificName: 'Gaillardia pulchella',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Long-blooming coastal native that feeds native bees, painted ladies, and coastal butterflies all summer.',
                spaceTips: {
                    balcony: 'Loves hot, breezy balconies and sandy potting mixes with minimal watering.',
                    yard: 'Thrives in coastal sandy yards where turf grass struggles.',
                    park: 'Creates vibrant, salt-tolerant dune and parkway pollinator strips.'
                }
            },
            {
                id: 'se-scarletsage',
                commonName: 'Scarlet Sage',
                scientificName: 'Salvia coccinea',
                sun: 'Sun–Part Shade',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Nonstop red flower spikes that draw hummingbirds, sulfur butterflies, and bumblebees from spring to frost.',
                spaceTips: {
                    balcony: 'Compact, heat-proof performer in 12-inch containers.',
                    yard: 'Fills sunny or dappled beds effortlessly and tolerates humid summers.',
                    park: 'High-impact seasonal nectar strip for community gardens.'
                }
            },
            {
                id: 'se-goldenrod',
                commonName: 'Seaside Goldenrod',
                scientificName: 'Solidago sempervirens',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Keystone fall nectar fuel for migrating Monarch butterflies along the Atlantic flyway (does not cause hay fever).',
                spaceTips: {
                    balcony: 'Deep 16-inch pot gives late-season Monarchs a balcony pit stop.',
                    yard: 'Salt-spray tolerant and virtually indestructible in sunny yards.',
                    park: 'Essential coastal corridor plant for fall pollinator migrations.'
                }
            },
            {
                id: 'se-passionflower',
                commonName: 'Purple Passionflower',
                scientificName: 'Passiflora incarnata',
                sun: 'Full Sun',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard'],
                wildlife: 'Primary larval host plant for Gulf Fritillary and Variegated Fritillary butterflies.',
                spaceTips: {
                    balcony: 'Train up a small balcony trellis in a 16-inch planter for exotic native blooms.',
                    yard: 'Vigorous native vine for sunny fences—replaces invasive vines with butterfly habitat.'
                }
            },
            {
                id: 'se-beautyberry',
                commonName: 'American Beautyberry',
                scientificName: 'Callicarpa americana',
                sun: 'Sun–Part Shade',
                water: 'Medium',
                spaces: ['yard', 'park'],
                wildlife: 'Clusters of electric-magenta fall berries feed mockingbirds, catbirds, and cardinals well into winter.',
                spaceTips: {
                    yard: 'Show-stopping arching shrub for woodland edges and backyard bird corners.',
                    park: 'Hardy, deer-resistant native shrub for trailheads and shade-park borders.'
                }
            },
            {
                id: 'se-yaupon',
                commonName: 'Yaupon Holly',
                scientificName: 'Ilex vomitoria',
                sun: 'Sun–Part Shade',
                water: 'Low–Medium',
                spaces: ['yard', 'park'],
                wildlife: 'Evergreen winter shelter and red berry buffet for coastal songbirds.',
                spaceTips: {
                    yard: 'Dwarf cultivars make neat hedges; standard forms replace invasive Chinese Privet.',
                    park: 'Wind- and salt-tolerant native backbone for coastal parks and stormwater edges.'
                }
            }
        ]
    },

    midwest: {
        id: 'midwest',
        name: 'Midwest & Great Lakes',
        summary: 'Tallgrass prairies, oak savannas, Great Lakes dunes, and riparian woodlands.',
        lookalikes: [
            {
                id: 'buckthorn-plum',
                label: 'Common Buckthorn vs. American Plum',
                invasive: {
                    commonName: 'Common Buckthorn',
                    scientificName: 'Rhamnus cathartica',
                    idCue: 'Sub-opposite oval leaves that stay green late into November, dark purple berries, and a tiny spine at twig tips.',
                    threat: 'Alters soil chemistry, leafs out earlier than native trees, and creates sterile woodland thickets devoid of native wildflowers.'
                },
                native: {
                    commonName: 'American Plum',
                    scientificName: 'Prunus americana',
                    idCue: 'Alternate sharply toothed leaves, fragrant clouds of white spring blossoms, and edible red-yellow late-summer plums.',
                    benefit: 'Hosts over 400 native caterpillar species (including tiger swallowtails) and creates vital songbird nesting thickets.'
                },
                spotDifference: 'Look at the bark and fall leaves: Buckthorn stays bright green long after other trees drop leaves and has orange inner bark; American Plum turns golden-red and drops early.'
            },
            {
                id: 'garlicmustard-violet',
                label: 'Garlic Mustard vs. Wild Violet',
                invasive: {
                    commonName: 'Garlic Mustard',
                    scientificName: 'Alliaria petiolata',
                    idCue: 'Scalloped kidney-shaped basal leaves that smell strongly of garlic when crushed; tall second-year stalks with tiny 4-petal white flowers.',
                    threat: 'Releases root chemicals that kill beneficial soil fungi needed by native oak and maple seedlings.'
                },
                native: {
                    commonName: 'Common Blue Violet',
                    scientificName: 'Viola sororia',
                    idCue: 'Smooth heart-shaped leaves with zero garlic odor and cheerful purple-blue 5-petal spring flowers.',
                    benefit: 'Sole larval host for native fritillary butterflies and an early-spring pollen source for native mining bees.'
                },
                spotDifference: 'Crush a leaf: Garlic Mustard smells unmistakably like garlic and sends up tall white flower spikes; Wild Violets are scentless with low purple blooms.'
            }
        ],
        natives: [
            {
                id: 'mw-butterflyweed',
                commonName: 'Butterfly Weed',
                scientificName: 'Asclepias tuberosa',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Essential Monarch butterfly host plant and summer nectar hub for native bees.',
                spaceTips: {
                    balcony: 'Needs a deep 16-inch pot for its taproot and bright sun—minimal watering needed.',
                    yard: 'Brilliant orange centerpiece for dry, sunny front-yard prairie beds.',
                    park: 'Iconic Monarch corridor anchor for municipal parkway plantings.'
                }
            },
            {
                id: 'mw-blazingstar',
                commonName: 'Prairie Blazing Star',
                scientificName: 'Liatris pycnostachya',
                sun: 'Full Sun',
                water: 'Medium',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Tall purple spikes act like magnets for migrating Monarchs, painted ladies, and bumblebees.',
                spaceTips: {
                    balcony: 'Adds vertical drama to sunny deck planters paired with native grasses.',
                    yard: 'Deep prairie roots absorb heavy rainstorms and stand tall without staking.',
                    park: 'High-impact prairie restoration staple for public greenways.'
                }
            },
            {
                id: 'mw-bluestem',
                commonName: 'Little Bluestem',
                scientificName: 'Schizachyrium scoparium',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Hosts skipper butterflies, feeds winter sparrows, and shelters overwintering native bees.',
                spaceTips: {
                    balcony: 'Blue-green summer blades turn copper-red in fall inside 14-inch planters.',
                    yard: 'Replaces high-water turf grass with four-season prairie texture.',
                    park: 'Drought-proof ornamental grass for bioswales and trail margins.'
                }
            },
            {
                id: 'mw-columbine',
                commonName: 'Wild Columbine',
                scientificName: 'Aquilegia canadensis',
                sun: 'Part Shade',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard'],
                wildlife: 'Red-and-yellow nodding lanterns feed arriving spring hummingbirds and long-tongued bumblebees.',
                spaceTips: {
                    balcony: 'Thrives in shaded porch planters where sun-loving flowers flop.',
                    yard: 'Graceful spring groundcover beneath mature shade trees.'
                }
            },
            {
                id: 'mw-dogwood',
                commonName: 'Red Osier Dogwood',
                scientificName: 'Cornus sericea',
                sun: 'Sun–Part Shade',
                water: 'Medium–Moist',
                spaces: ['yard', 'park'],
                wildlife: 'Supports 100+ moth and butterfly species and feeds migrating songbirds with white late-summer berries.',
                spaceTips: {
                    yard: 'Vivid crimson winter stems light up snowy backyards.',
                    park: 'Direct native replacement for buckthorn along wet park edges and creeks.'
                }
            },
            {
                id: 'mw-buroak',
                commonName: 'Bur Oak',
                scientificName: 'Quercus macrocarpa',
                sun: 'Full Sun',
                water: 'Low–Medium',
                spaces: ['park'],
                wildlife: 'Keystone prairie giant supporting over 500 native caterpillar species, woodpeckers, and mammals.',
                spaceTips: {
                    park: 'Generational shade tree for large community parks and school campuses.'
                }
            }
        ]
    },

    'mountain-west': {
        id: 'mountain-west',
        name: 'Mountain West & Northern Rockies',
        summary: 'High-elevation valleys, sagebrush steppe, foothills, and cold-water riparian corridors.',
        lookalikes: [
            {
                id: 'russianolive-buffaloberry',
                label: 'Russian Olive vs. Silver Buffaloberry',
                invasive: {
                    commonName: 'Russian Olive',
                    scientificName: 'Elaeagnus angustifolia',
                    idCue: 'Silvery-gray alternate leaves on thorny branches with dry, mealy olive-shaped yellow-tan fruits.',
                    threat: 'Outcompetes native cottonwoods and willows along western rivers, drinking heavy groundwater and degrading trout stream habitat.'
                },
                native: {
                    commonName: 'Silver Buffaloberry',
                    scientificName: 'Shepherdia argentea',
                    idCue: 'Silvery-green opposite leaves and bright translucent red-orange tart berries clustered along twigs.',
                    benefit: 'Fixes soil nitrogen naturally, withstands harsh mountain winters, and feeds waxwings, grouse, and native pollinators.'
                },
                spotDifference: 'Leaves & berries: Russian Olive leaves alternate along the twig with dull tan olives; Silver Buffaloberry leaves sit directly opposite each other with bright red berries.'
            },
            {
                id: 'knapweed-penstemon',
                label: 'Spotted Knapweed vs. Rocky Mountain Penstemon',
                invasive: {
                    commonName: 'Spotted Knapweed',
                    scientificName: 'Centaurea stoebe',
                    idCue: 'Gray-green deeply divided leaves and pink-purple thistle-like blooms with black-tipped bracts underneath.',
                    threat: 'Invades dry western meadows and trails, accelerating hillside erosion and crowding out native forage for elk and pollinators.'
                },
                native: {
                    commonName: 'Rocky Mountain Penstemon',
                    scientificName: 'Penstemon strictus',
                    idCue: 'Smooth lance-shaped dark green leaves and upright spikes of deep violet-blue tubular flowers.',
                    benefit: 'Premier western mountain wildflower for native bumblebees, mason bees, and broad-tailed hummingbirds.'
                },
                spotDifference: 'Check the flower base: Knapweed has tiny black-tipped scales under fuzzy pink tufts; Penstemon has smooth tubular blue-purple bells along a clean stalk.'
            }
        ],
        natives: [
            {
                id: 'mt-penstemon',
                commonName: 'Rocky Mountain Penstemon',
                scientificName: 'Penstemon strictus',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Magnet for native mountain bumblebees, mason bees, and migrating hummingbirds.',
                spaceTips: {
                    balcony: 'Thrives in gritty, fast-draining potting mix on sunny mountain decks.',
                    yard: 'Ultra-low-water anchor for xeric front yards and rocky slopes.',
                    park: 'Resilient native perennial for dry trailheads and municipal medians.'
                }
            },
            {
                id: 'mt-blanketflower',
                commonName: 'Blanketflower',
                scientificName: 'Gaillardia aristata',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Long-season nectar for western swallowtails, native sweat bees, and seed-eating finches.',
                spaceTips: {
                    balcony: 'Compact, wind-tolerant blooms that shrug off dry mountain air.',
                    yard: 'Blooms from early summer into fall with virtually no supplemental watering.',
                    park: 'Bright, deer-resistant meadow border for public parks.'
                }
            },
            {
                id: 'mt-blueflax',
                commonName: 'Lewis Blue Flax',
                scientificName: 'Linum lewisii',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard'],
                wildlife: 'Airy sky-blue morning blooms support native bees and offer delicate winter seed stalks.',
                spaceTips: {
                    balcony: 'Pairs beautifully with penstemon in 12–14 inch sunny deck planters.',
                    yard: 'Self-seeds gently through gravel paths and rock gardens.'
                }
            },
            {
                id: 'mt-wheatgrass',
                commonName: 'Bluebunch Wheatgrass',
                scientificName: 'Pseudoroegneria spicata',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Keystone western bunchgrass providing ground-nesting bird cover and butterfly host habitat.',
                spaceTips: {
                    balcony: 'Sculptural blue-green tufts add movement to sunny containers.',
                    yard: 'Replaces thirsty bluegrass lawns with authentic Montana/Rockies prairie texture.',
                    park: 'Stabilizes dry hillsides and resists invasive weed encroachment.'
                }
            },
            {
                id: 'mt-currant',
                commonName: 'Golden Currant',
                scientificName: 'Ribes aureum',
                sun: 'Sun–Part Shade',
                water: 'Low–Medium',
                spaces: ['yard', 'park'],
                wildlife: 'Clove-scented yellow spring flowers feed hummingbirds and summer berries sustain songbirds.',
                spaceTips: {
                    yard: 'Thornless, cold-hardy shrub with vivid red-orange fall foliage.',
                    park: 'Excellent native streamside and park-border replacement for Russian Olive.'
                }
            },
            {
                id: 'mt-woodsrose',
                commonName: 'Woods’ Rose',
                scientificName: 'Rosa woodsii',
                sun: 'Sun–Part Shade',
                water: 'Low–Medium',
                spaces: ['yard', 'park'],
                wildlife: 'Fragrant pink blooms for native bees plus vitamin-rich winter rose hips for cedar waxwings and grouse.',
                spaceTips: {
                    yard: 'Creates a hardy, wildlife-rich privacy border along sunny property lines.',
                    park: 'Anchors foothill stream banks and wildlife corridor buffers.'
                }
            }
        ]
    },

    southwest: {
        id: 'southwest',
        name: 'Southwest & Arid West',
        summary: 'Desert basins, chaparral, arid grasslands, and heat-adapted urban oases.',
        lookalikes: [
            {
                id: 'saltcedar-desertwillow',
                label: 'Saltcedar (Tamarisk) vs. Desert Willow',
                invasive: {
                    commonName: 'Saltcedar (Tamarisk)',
                    scientificName: 'Tamarix ramosissima',
                    idCue: 'Feathery cedar-like scale leaves coated in salt crystals and wispy pink flower plumes along dry washes.',
                    threat: 'Concentrates salt on the soil surface—poisoning neighboring native plants—while consuming scarce desert groundwater.'
                },
                native: {
                    commonName: 'Desert Willow',
                    scientificName: 'Chilopsis linearis',
                    idCue: 'Slender, smooth willow-like leaves and orchid-shaped pink, lavender, and white trumpet flowers.',
                    benefit: 'Drought-adapted desert jewel that attracts hummingbirds, verdins, and native carpenter bees with a fraction of the water.'
                },
                spotDifference: 'Look closely at the leaves and flowers: Saltcedar has tiny scaly evergreen-like needles; Desert Willow has true narrow leaves and large orchid-like blooms.'
            },
            {
                id: 'buffelgrass-bluegrama',
                label: 'Buffelgrass vs. Blue Grama',
                invasive: {
                    commonName: 'Buffelgrass',
                    scientificName: 'Cenchrus ciliaris',
                    idCue: 'Dense, straw-colored clumping grass with bristly bottlebrush seed heads that turn dry and flammable in heat.',
                    threat: 'Carries fast, hot wildfires through desert habitats where native saguaro and desert shrubs did not evolve to survive fire.'
                },
                native: {
                    commonName: 'Blue Grama',
                    scientificName: 'Bouteloua gracilis',
                    idCue: 'Low, graceful tufts topped with distinctive horizontal "eyelash" seed heads along delicate stems.',
                    benefit: 'Water-wise native grass that hosts skipper butterflies, cools bare soil, and stays low and tidy without fueling desert brushfires.'
                },
                spotDifference: 'Check the seed heads: Buffelgrass forms upright fuzzy bottlebrushes; Blue Grama sports unmistakable curved "eyebrow" seed combs.'
            }
        ],
        natives: [
            {
                id: 'sw-marigold',
                commonName: 'Desert Marigold',
                scientificName: 'Baileya multiradiata',
                sun: 'Full Sun',
                water: 'Very Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Cheery papery-yellow blooms supply nectar for native desert bees and painted lady butterflies.',
                spaceTips: {
                    balcony: 'Thrives in terracotta pots on scorching west-facing balconies.',
                    yard: 'Effortless desert wildflower for gravel yards and sunny curbsides.',
                    park: 'Bright, zero-irrigation accent for arid civic walkways.'
                }
            },
            {
                id: 'sw-autumnsage',
                commonName: 'Autumn Sage',
                scientificName: 'Salvia greggii',
                sun: 'Full–Part Sun',
                water: 'Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Top hummingbird and native bee shrub blooming in waves from spring straight through late autumn.',
                spaceTips: {
                    balcony: 'Compact woody perennial that loves 14-inch sunlit planters.',
                    yard: 'Fragrant foliage resists deer and thrives in heat-island yards.',
                    park: 'Durable, heat-proof pollinator border for public plazas.'
                }
            },
            {
                id: 'sw-bluegrama',
                commonName: 'Blue Grama',
                scientificName: 'Bouteloua gracilis',
                sun: 'Full Sun',
                water: 'Very Low',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Larval host for native skippers and winter seed source for desert sparrows.',
                spaceTips: {
                    balcony: 'Soft, sculptural accent grass for low-water container combos.',
                    yard: 'Replaces high-water turf with an ultra-drought-tolerant native lawn.',
                    park: 'Fire-wise native meadow grass for arid parks and greenbelts.'
                }
            },
            {
                id: 'sw-poppy',
                commonName: 'California Poppy',
                scientificName: 'Eschscholzia californica',
                sun: 'Full Sun',
                water: 'Very Low',
                spaces: ['balcony', 'yard'],
                wildlife: 'Vibrant golden-orange cups offer abundant pollen for native mining bees and bumblebees.',
                spaceTips: {
                    balcony: 'Direct-sow seeds into sandy container soil for bright spring blooms.',
                    yard: 'Naturalizes easily in sunny, unwatered rock beds.'
                }
            },
            {
                id: 'sw-desertwillow',
                commonName: 'Desert Willow',
                scientificName: 'Chilopsis linearis',
                sun: 'Full Sun',
                water: 'Low',
                spaces: ['yard', 'park'],
                wildlife: 'Orchid-like summer flowers feed hummingbirds and native bees while casting airy shade.',
                spaceTips: {
                    yard: 'Patio-sized native tree (15–25 ft) that cools sun-baked yards.',
                    park: 'Ideal water-wise shade tree for arid streetscapes and desert washes.'
                }
            },
            {
                id: 'sw-laurel',
                commonName: 'Texas Mountain Laurel',
                scientificName: 'Dermatophyllum secundiflorum',
                sun: 'Full Sun',
                water: 'Very Low',
                spaces: ['yard', 'park'],
                wildlife: 'Grape-scented purple spring clusters draw native bees and evergreen foliage shelters nesting songbirds.',
                spaceTips: {
                    yard: 'Slow-growing evergreen focal shrub for heat-tolerant residential beds.',
                    park: 'Long-lived native specimen tree for dry public courtyards.'
                }
            }
        ]
    },

    'pacific-nw': {
        id: 'pacific-nw',
        name: 'Pacific Northwest',
        summary: 'Temperate coastal rainforests, Puget Sound corridors, and mossy conifer understories.',
        lookalikes: [
            {
                id: 'blackberry-trailing',
                label: 'Himalayan vs. Trailing Blackberry',
                invasive: {
                    commonName: 'Himalayan Blackberry',
                    scientificName: 'Rubus armeniacus',
                    idCue: 'Thick, angled canes up to 10 feet tall with heavy curved thorns and 5-leaflet leaves.',
                    threat: 'Swallows wetlands, stream banks, and forest edges in impenetrable brambles that block native salmon-cooling trees from regenerating.'
                },
                native: {
                    commonName: 'Trailing Blackberry',
                    scientificName: 'Rubus ursinus',
                    idCue: 'Slender, low-growing rounded vines with delicate prickles, 3-leaflet leaves, and intensely sweet small berries.',
                    benefit: 'Provides vital nectar for native mason bees and feeds songbirds and wildlife without smothering young conifers.'
                },
                spotDifference: 'Count the leaflets & check cane size: Himalayan Blackberry has thick, rigid 5-leaflet canes; native Trailing Blackberry stays low with slender vines and 3 leaflets.'
            },
            {
                id: 'broom-oregongrape',
                label: 'Scotch Broom vs. Tall Oregon Grape',
                invasive: {
                    commonName: 'Scotch Broom',
                    scientificName: 'Cytisus scoparius',
                    idCue: 'Green, broom-like ridged twigs with tiny sparse leaves and bright yellow pea-shaped spring flowers.',
                    threat: 'Drops tens of thousands of long-lived seeds per shrub, crowding out native prairies and elevating summer wildfire risk.'
                },
                native: {
                    commonName: 'Tall Oregon Grape',
                    scientificName: 'Mahonia aquifolium',
                    idCue: 'Glossy, holly-like evergreen leaflets that bronze in winter, fragrant yellow spring clusters, and dusty-blue berries.',
                    benefit: 'Year-round Northwest staple feeding overwintering Anna’s hummingbirds, early bumblebees, and berry-loving robins.'
                },
                spotDifference: 'Check the leaves: Scotch Broom has nearly bare green stick-like stems; Oregon Grape has bold, glossy holly-shaped evergreen leaflets and blue berries.'
            }
        ],
        natives: [
            {
                id: 'pnw-currant',
                commonName: 'Red Flowering Currant',
                scientificName: 'Ribes sanguineum',
                sun: 'Sun–Part Shade',
                water: 'Low once established',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Early-spring pink flower cascades are a critical fuel source for Rufous hummingbirds and native bumblebee queens.',
                spaceTips: {
                    balcony: 'Thornless compact shrub that thrives in a large 18-inch deck planter.',
                    yard: 'Show-stopping spring focal shrub that handles dry Pacific NW summers.',
                    park: 'Keystone early-blooming pollinator shrub for urban parks and trailheads.'
                }
            },
            {
                id: 'pnw-onion',
                commonName: 'Nodding Onion',
                scientificName: 'Allium cernuum',
                sun: 'Full–Part Sun',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Drooping pink-white umbels draw dozens of native sweat bees, bumblebees, and butterflies.',
                spaceTips: {
                    balcony: 'Compact, deer-resistant bulbs ideal for sunny 10–12 inch balcony boxes.',
                    yard: 'Easy edging perennial that thrives through dry summers.',
                    park: 'Tough, self-sustaining pollinator drift for civic planting strips.'
                }
            },
            {
                id: 'pnw-swordfern',
                commonName: 'Western Sword Fern',
                scientificName: 'Polystichum munitum',
                sun: 'Part–Full Shade',
                water: 'Low–Medium',
                spaces: ['balcony', 'yard', 'park'],
                wildlife: 'Evergreen architectural fronds shelter winter wrens, native salamanders, and beneficial ground beetles.',
                spaceTips: {
                    balcony: 'Unbeatable year-round lush greenery for north-facing or shaded balconies.',
                    yard: 'Effortless native groundcover under cedars, firs, and shaded north walls.',
                    park: 'Erosion-stopping Pacific Northwest forest floor icon.'
                }
            },
            {
                id: 'pnw-bleedingheart',
                commonName: 'Pacific Bleeding Heart',
                scientificName: 'Dicentra formosa',
                sun: 'Part–Full Shade',
                water: 'Medium',
                spaces: ['balcony', 'yard'],
                wildlife: 'Fern-like foliage and rose-pink spring hearts feed early bumblebees and hummingbirds.',
                spaceTips: {
                    balcony: 'Pairs cleanly with sword ferns in cool, shaded patio pots.',
                    yard: 'Spreads into a soft, weed-suppressing woodland carpet.'
                }
            },
            {
                id: 'pnw-oregongrape',
                commonName: 'Tall Oregon Grape',
                scientificName: 'Mahonia aquifolium',
                sun: 'Sun–Shade',
                water: 'Low',
                spaces: ['yard', 'park'],
                wildlife: 'Four-season wildlife shrub delivering early yellow nectar and blue late-summer berries.',
                spaceTips: {
                    yard: 'Low-maintenance evergreen privacy hedge replacing invasive Scotch Broom.',
                    park: 'Hardy, drought-tolerant native backbone for urban slopes and bioswales.'
                }
            },
            {
                id: 'pnw-vinemaple',
                commonName: 'Vine Maple',
                scientificName: 'Acer circinatum',
                sun: 'Part Shade',
                water: 'Medium',
                spaces: ['yard', 'park'],
                wildlife: 'Hosts dozens of native moth species, provides songbird nesting perches, and glows scarlet in fall.',
                spaceTips: {
                    yard: 'Graceful multi-stem understory tree (15–25 ft) tailored for city lots.',
                    park: 'Classic Northwest riparian and woodland-edge canopy accent.'
                }
            }
        ]
    }
};