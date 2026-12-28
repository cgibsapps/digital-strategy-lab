/**
 * The Pairing Table — Layer 1 Curated Aesthetic DNA Anchor Graph
 * 80 cross-media cultural anchors (20 Books · 20 Films · 20 Music · 20 Fine Art)
 *
 * 8 Universal Aesthetic DNA Axes (0–100):
 *   luminosity : 0 Nocturnal   ↔ 100 Sunlit
 *   tempo      : 0 Meditative  ↔ 100 Kinetic
 *   warmth     : 0 Detached    ↔ 100 Tender
 *   density    : 0 Spare       ↔ 100 Ornate
 *   reality    : 0 Grounded    ↔ 100 Dreamlike
 *   friction   : 0 Restorative ↔ 100 Unsettling
 *   texture    : 0 Organic     ↔ 100 Synthetic
 *   scale      : 0 Intimate    ↔ 100 Sweeping
 */

export const DNA_AXES = [
    {
        key: 'luminosity',
        label: 'Luminosity',
        low: 'Nocturnal',
        high: 'Sunlit',
        desc: 'Light, shadow, and atmospheric brightness.'
    },
    {
        key: 'tempo',
        label: 'Tempo',
        low: 'Meditative',
        high: 'Kinetic',
        desc: 'Pacing, rhythm, and edit or brushstroke velocity.'
    },
    {
        key: 'warmth',
        label: 'Warmth',
        low: 'Detached',
        high: 'Tender',
        desc: 'Emotional temperature and human closeness.'
    },
    {
        key: 'density',
        label: 'Density',
        low: 'Spare',
        high: 'Ornate',
        desc: 'Structural restraint versus layered sensory richness.'
    },
    {
        key: 'reality',
        label: 'Reality',
        low: 'Grounded',
        high: 'Dreamlike',
        desc: 'Literal realism versus mythic, surreal, or speculative framing.'
    },
    {
        key: 'friction',
        label: 'Friction',
        low: 'Restorative',
        high: 'Unsettling',
        desc: 'Psychological ease versus dread, dissonance, or sharp social edge.'
    },
    {
        key: 'texture',
        label: 'Texture',
        low: 'Organic',
        high: 'Synthetic',
        desc: 'Handcrafted, acoustic, and natural grain versus electric or glossy sheen.'
    },
    {
        key: 'scale',
        label: 'Scale',
        low: 'Intimate',
        high: 'Sweeping',
        desc: 'Chamber-sized interior focus versus panoramic, world-spanning scope.'
    }
];

export const MEDIUM_META = {
    book: {
        key: 'book',
        label: 'Book',
        plural: 'Books',
        companionLabel: 'Companion Book',
        accentVar: '--accent-book',
        icon: 'BOOK'
    },
    film: {
        key: 'film',
        label: 'Film',
        plural: 'Films',
        companionLabel: 'Companion Film',
        accentVar: '--accent-film',
        icon: 'FILM'
    },
    music: {
        key: 'music',
        label: 'Music',
        plural: 'Music',
        companionLabel: 'Companion Track',
        accentVar: '--accent-music',
        icon: 'AUDIO'
    },
    art: {
        key: 'art',
        label: 'Visual Art',
        plural: 'Visual Art',
        companionLabel: 'Companion Artwork',
        accentVar: '--accent-art',
        icon: 'ART'
    }
};

export const FEATURED_SEEDS = [
    'film-the-prestige',
    'book-overstory',
    'music-sacrifice-mariah',
    'art-nighthawks',
    'film-someone-great',
    'music-kind-of-blue',
    'art-great-wave',
    'book-secret-history'
];

export const ANCHOR_WORKS = [
    {
        id: 'book-overstory',
        medium: 'book',
        title: 'The Overstory',
        creator: 'Richard Powers',
        year: 2018,
        subLabel: 'Climate Fiction · 502 pp.',
        movement: 'Contemporary Climate Fiction',
        dna: { luminosity: 56, tempo: 34, warmth: 64, density: 86, reality: 42, friction: 68, texture: 84, scale: 94 },
        tags: ['trees', 'ecology', 'climate fiction', 'forests', 'wonder', 'nature', 'epic'],
        essence: 'Nine interlocking lives braided into the patient intelligence of trees, permanently rewiring how you see every street canopy and forest walk.',
        imageUrl: '',
        openLibraryIsbn: '9780393635522',
        wikiTitle: 'The_Overstory',
        lineage: { roots: ['art-great-wave', 'book-invisible-cities'], ripples: ['film-the-prestige'] }
    },
    {
        id: 'film-someone-great',
        medium: 'film',
        title: 'Someone Great',
        creator: 'Jennifer Kaytin Robinson',
        year: 2019,
        subLabel: 'NYC Heartbreak & Friendship · 92 min',
        movement: 'Modern Romantic Postmortem',
        dna: { luminosity: 68, tempo: 64, warmth: 78, density: 58, reality: 24, friction: 56, texture: 48, scale: 32 },
        tags: ['heartbreak', 'friendship', 'music', 'city', 'warm', 'modern', 'craft'],
        essence: 'One luminous farewell day in New York with best friends that turns heartbreak, music memory, and letting go into pure screenwriting craft.',
        imageUrl: '',
        wikiTitle: 'Someone_Great_(film)',
        tmdbQuery: 'Someone Great',
        lineage: { roots: ['film-in-the-mood-for-love'], ripples: ['music-sacrifice-mariah'] }
    },
    {
        id: 'music-sacrifice-mariah',
        medium: 'music',
        title: 'Sacrifice',
        creator: 'Mariah the Scientist',
        year: 2021,
        subLabel: 'Alt R&B · Instant 30s Hook',
        movement: 'Contemporary Atmospheric R&B',
        dna: { luminosity: 42, tempo: 54, warmth: 70, density: 52, reality: 30, friction: 62, texture: 46, scale: 44 },
        tags: ['r&b', 'hook', 'atmospheric', 'vocals', 'late night', 'vinyl', 'modern'],
        essence: 'Magnetic opening thirty seconds that hook you every single time without rushing, pairing warm restraint with unmistakable vocal gravity.',
        imageUrl: '',
        wikiTitle: 'Mariah_the_Scientist',
        itunesQuery: 'Mariah the Scientist Sacrifice',
        lineage: { roots: ['music-blonde', 'music-kind-of-blue'], ripples: ['film-someone-great'] }
    },
    // =========================================================================
    // VISUAL & FINE ART (20)
    // =========================================================================
    {
        id: 'art-nighthawks',
        medium: 'art',
        title: 'Nighthawks',
        creator: 'Edward Hopper',
        year: 1942,
        subLabel: 'Oil on canvas · Art Institute of Chicago',
        movement: 'American Realism',
        dna: { luminosity: 18, tempo: 16, warmth: 24, density: 30, reality: 20, friction: 52, texture: 36, scale: 26 },
        tags: ['nocturnal', 'solitude', 'urban', 'diner', 'neon', 'quiet', 'melancholy', 'american', 'glass', 'loneliness'],
        essence: 'Fluorescent late-night stillness framed behind curved urban glass, where four figures share a room without ever meeting.',
        imageUrl: 'https://www.artic.edu/iiif/2/831a05de-d3f6-f4fa-a460-23008dd58dda/full/843,/0/default.jpg',
        aicId: 111628,
        wikiTitle: 'Nighthawks_(Hopper)',
        museumUrl: 'https://www.artic.edu/artworks/111628',
        plaqueOnly: false,
        lineage: {
            roots: ['book-big-sleep', 'art-cafe-terrace'],
            ripples: ['film-blade-runner', 'film-lost-in-translation', 'film-drive', 'music-almost-blue']
        }
    },
    {
        id: 'art-great-wave',
        medium: 'art',
        title: 'The Great Wave off Kanagawa',
        creator: 'Katsushika Hokusai',
        year: 1831,
        subLabel: 'Polychrome woodblock print · The Met / AIC',
        movement: 'Ukiyo-e',
        dna: { luminosity: 62, tempo: 74, warmth: 42, density: 62, reality: 38, friction: 58, texture: 18, scale: 88 },
        tags: ['ocean', 'wave', 'woodblock', 'japan', 'nature', 'awe', 'prussian blue', 'storm', 'mountain', 'sublime'],
        essence: 'Clawing Prussian-blue surf poised over tiny wooden boats, holding Mount Fuji perfectly still at the center of chaos.',
        imageUrl: 'https://www.artic.edu/iiif/2/b3974542-b9b4-7568-fc4b-966738f61d78/full/843,/0/default.jpg',
        aicId: 24645,
        wikiTitle: 'The_Great_Wave_off_Kanagawa',
        museumUrl: 'https://www.artic.edu/artworks/24645',
        plaqueOnly: false,
        lineage: {
            roots: ['art-wanderer-sea-fog'],
            ripples: ['music-la-mer', 'art-starry-night', 'film-spirited-away', 'book-moby-dick']
        }
    },
    {
        id: 'art-starry-night',
        medium: 'art',
        title: 'The Starry Night',
        creator: 'Vincent van Gogh',
        year: 1889,
        subLabel: 'Oil on canvas · MoMA, New York',
        movement: 'Post-Impressionism',
        dna: { luminosity: 34, tempo: 66, warmth: 58, density: 84, reality: 68, friction: 46, texture: 14, scale: 82 },
        tags: ['night', 'swirl', 'cosmos', 'impasto', 'longing', 'village', 'sky', 'turbulent', 'luminous', 'rapture'],
        essence: 'Turbulent cobalt skies coiled with thick impasto light above a quiet sleeping village.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg',
        wikiTitle: 'The_Starry_Night',
        museumUrl: 'https://www.moma.org/collection/works/79802',
        plaqueOnly: false,
        lineage: {
            roots: ['art-great-wave', 'art-cafe-terrace'],
            ripples: ['music-clair-de-lune', 'book-invisible-cities', 'film-2001']
        }
    },
    {
        id: 'art-water-lilies',
        medium: 'art',
        title: 'Water Lilies',
        creator: 'Claude Monet',
        year: 1906,
        subLabel: 'Oil on canvas · Art Institute of Chicago',
        movement: 'Impressionism',
        dna: { luminosity: 84, tempo: 18, warmth: 76, density: 58, reality: 56, friction: 10, texture: 12, scale: 62 },
        tags: ['garden', 'water', 'reflection', 'sunlight', 'tranquil', 'impressionism', 'pastel', 'botanical', 'shimmer'],
        essence: 'Horizonless pond reflections where floating petals and sky dissolve into pure shifting daylight.',
        imageUrl: 'https://www.artic.edu/iiif/2/3c27b499-af56-f0d5-93b5-a7f2f1ad5813/full/843,/0/default.jpg',
        aicId: 16568,
        wikiTitle: 'Water_Lilies_(Monet_series)',
        museumUrl: 'https://www.artic.edu/artworks/16568',
        plaqueOnly: false,
        lineage: {
            roots: ['art-great-wave'],
            ripples: ['music-clair-de-lune', 'music-ambient-1', 'film-paterson', 'book-devotions']
        }
    },
    {
        id: 'art-sunday-grande-jatte',
        medium: 'art',
        title: 'A Sunday on La Grande Jatte',
        creator: 'Georges Seurat',
        year: 1884,
        subLabel: 'Oil on canvas · Art Institute of Chicago',
        movement: 'Pointillism / Neo-Impressionism',
        dna: { luminosity: 86, tempo: 24, warmth: 52, density: 86, reality: 32, friction: 18, texture: 28, scale: 72 },
        tags: ['park', 'sunlit', 'geometry', 'order', 'paris', 'dots', 'leisure', 'structured', 'summer', 'composed'],
        essence: 'Thousands of tiny optical dots assembled into a sunlit riverside afternoon frozen with architectural precision.',
        imageUrl: 'https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/843,/0/default.jpg',
        aicId: 27992,
        wikiTitle: 'A_Sunday_Afternoon_on_the_Island_of_La_Grande_Jatte',
        museumUrl: 'https://www.artic.edu/artworks/27992',
        plaqueOnly: false,
        lineage: {
            roots: ['art-water-lilies'],
            ripples: ['film-grand-budapest', 'film-amelie', 'book-gentleman-in-moscow']
        }
    },
    {
        id: 'art-pearl-earring',
        medium: 'art',
        title: 'Girl with a Pearl Earring',
        creator: 'Johannes Vermeer',
        year: 1665,
        subLabel: 'Oil on canvas · Mauritshuis, The Hague',
        movement: 'Dutch Golden Age',
        dna: { luminosity: 48, tempo: 14, warmth: 64, density: 28, reality: 16, friction: 22, texture: 14, scale: 14 },
        tags: ['portrait', 'chiaroscuro', 'intimate', 'gaze', 'pearl', 'silence', 'luminous', 'dutch', 'stillness'],
        essence: 'A fleeting turn over the shoulder caught in soft window light—radiant, quiet, and impossibly close.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/1665_Girl_with_a_Pearl_Earring.jpg/800px-1665_Girl_with_a_Pearl_Earring.jpg',
        wikiTitle: 'Girl_with_a_Pearl_Earring',
        museumUrl: 'https://www.mauritshuis.nl/en/our-collection/artworks/670-girl-with-a-pearl-earring/',
        plaqueOnly: false,
        lineage: {
            roots: ['art-calling-st-matthew'],
            ripples: ['film-portrait-lady-on-fire', 'book-remains-of-the-day', 'music-pink-moon']
        }
    },
    {
        id: 'art-wanderer-sea-fog',
        medium: 'art',
        title: 'Wanderer above the Sea of Fog',
        creator: 'Caspar David Friedrich',
        year: 1818,
        subLabel: 'Oil on canvas · Kunsthalle Hamburg',
        movement: 'German Romanticism',
        dna: { luminosity: 54, tempo: 22, warmth: 36, density: 44, reality: 38, friction: 42, texture: 16, scale: 92 },
        tags: ['mountains', 'mist', 'solitude', 'sublime', 'romanticism', 'contemplation', 'cliff', 'vast', 'horizon'],
        essence: 'A solitary figure poised on a rocky crag gazing into an endless, mist-choked alpine expanse.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg/800px-Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg',
        wikiTitle: 'Wanderer_above_the_Sea_of_Fog',
        museumUrl: 'https://online-sammlung.hamburger-kunsthalle.de/en/objekt/HK-5161',
        plaqueOnly: false,
        lineage: {
            roots: [],
            ripples: ['book-frankenstein', 'book-dune', 'film-stalker', 'music-la-mer']
        }
    },
    {
        id: 'art-bedroom-arles',
        medium: 'art',
        title: 'The Bedroom',
        creator: 'Vincent van Gogh',
        year: 1889,
        subLabel: 'Oil on canvas · Art Institute of Chicago',
        movement: 'Post-Impressionism',
        dna: { luminosity: 76, tempo: 26, warmth: 74, density: 44, reality: 34, friction: 16, texture: 14, scale: 18 },
        tags: ['interior', 'sanctuary', 'wood', 'ochre', 'cobalt', 'domestic', 'warmth', 'rest', 'handcrafted'],
        essence: 'Tilted floorboards, golden pine furniture, and cobalt walls painted to embody pure domestic refuge.',
        imageUrl: 'https://www.artic.edu/iiif/2/25c31d8d-21a4-9ea1-1d73-6a2eca4dda7e/full/843,/0/default.jpg',
        aicId: 28560,
        wikiTitle: 'Bedroom_in_Arles',
        museumUrl: 'https://www.artic.edu/artworks/28560',
        plaqueOnly: false,
        lineage: {
            roots: ['art-pearl-earring'],
            ripples: ['film-paterson', 'book-devotions', 'music-lovely-day']
        }
    },
    {
        id: 'art-the-kiss',
        medium: 'art',
        title: 'The Kiss',
        creator: 'Gustav Klimt',
        year: 1908,
        subLabel: 'Oil & gold leaf on canvas · Belvedere, Vienna',
        movement: 'Vienna Secession / Art Nouveau',
        dna: { luminosity: 72, tempo: 28, warmth: 92, density: 95, reality: 62, friction: 18, texture: 24, scale: 42 },
        tags: ['gold', 'ornate', 'romance', 'mosaic', 'embrace', 'lush', 'decadent', 'intimate', 'pattern', 'devotion'],
        essence: 'Two lovers suspended on a cliff of wildflowers, wrapped in shimmering Byzantine gold leaf and geometric silk.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg/800px-The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg',
        wikiTitle: 'The_Kiss_(Klimt)',
        museumUrl: 'https://sammlung.belvedere.at/objects/6678/der-kuss-liebespaar',
        plaqueOnly: false,
        lineage: {
            roots: [],
            ripples: ['film-in-the-mood-for-love', 'book-one-hundred-years', 'music-clair-de-lune']
        }
    },
    {
        id: 'art-saturn-devouring',
        medium: 'art',
        title: 'Saturn Devouring His Son',
        creator: 'Francisco Goya',
        year: 1823,
        subLabel: 'Oil mural transferred to canvas · Museo del Prado',
        movement: 'Romanticism / Black Paintings',
        dna: { luminosity: 12, tempo: 64, warmth: 8, density: 56, reality: 72, friction: 96, texture: 16, scale: 60 },
        tags: ['dread', 'myth', 'darkness', 'horror', 'visceral', 'shadow', 'tragedy', 'power', 'unsettling'],
        essence: 'A fever-dream mural of ancient paranoia and raw dread painted directly onto the plaster walls of Goya’s house.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Francisco_de_Goya%2C_Saturno_devorando_a_su_hijo_%281819-1823%29.jpg/800px-Francisco_de_Goya%2C_Saturno_devorando_a_su_hijo_%281819-1823%29.jpg',
        wikiTitle: 'Saturn_Devouring_His_Son',
        museumUrl: 'https://www.museodelprado.es/en/the-collection/art-work/saturn/18110a75-b0e7-430c-bc73-2a4d55893bd6',
        plaqueOnly: false,
        lineage: {
            roots: ['art-calling-st-matthew'],
            ripples: ['book-blood-meridian', 'film-parasite', 'music-teardrop', 'book-frankenstein']
        }
    },
    {
        id: 'art-calling-st-matthew',
        medium: 'art',
        title: 'The Calling of Saint Matthew',
        creator: 'Caravaggio',
        year: 1600,
        subLabel: 'Oil on canvas · San Luigi dei Francesi, Rome',
        movement: 'Baroque / Tenebrism',
        dna: { luminosity: 20, tempo: 38, warmth: 38, density: 64, reality: 24, friction: 62, texture: 16, scale: 56 },
        tags: ['chiaroscuro', 'shaft of light', 'drama', 'baroque', 'shadow', 'reckoning', 'tavern', 'theatrical'],
        essence: 'A razor-sharp diagonal beam of light slicing through a dark Roman counting room at the exact second fate intervenes.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/The_Calling_of_Saint_Matthew-Caravaggo_%281599-1600%29.jpg/960px-The_Calling_of_Saint_Matthew-Caravaggo_%281599-1600%29.jpg',
        wikiTitle: 'The_Calling_of_St_Matthew',
        museumUrl: 'https://en.wikipedia.org/wiki/The_Calling_of_St_Matthew',
        plaqueOnly: false,
        lineage: {
            roots: [],
            ripples: ['film-godfather', 'art-pearl-earring', 'book-secret-history', 'art-nighthawks']
        }
    },
    {
        id: 'art-cafe-terrace',
        medium: 'art',
        title: 'Café Terrace at Night',
        creator: 'Vincent van Gogh',
        year: 1888,
        subLabel: 'Oil on canvas · Kröller-Müller Museum',
        movement: 'Post-Impressionism',
        dna: { luminosity: 42, tempo: 34, warmth: 80, density: 64, reality: 32, friction: 14, texture: 14, scale: 38 },
        tags: ['cafe', 'evening', 'cobblestone', 'amber', 'indigo', 'paris', 'glow', 'convivial', 'stars', 'warmth'],
        essence: 'Gas-lit amber awnings spilling golden warmth onto indigo cobblestones under a star-dusted Provençal sky.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Vincent_Willem_van_Gogh_-_Cafe_Terrace_at_Night_%28Yorck%29.jpg/800px-Vincent_Willem_van_Gogh_-_Cafe_Terrace_at_Night_%28Yorck%29.jpg',
        wikiTitle: 'Caf%C3%A9_Terrace_at_Night',
        museumUrl: 'https://krollermuller.nl/en/vincent-van-gogh-terrace-of-a-cafe-at-night-place-du-forum',
        plaqueOnly: false,
        lineage: {
            roots: [],
            ripples: ['art-nighthawks', 'film-amelie', 'music-autumn-leaves', 'book-gentleman-in-moscow']
        }
    },
    {
        id: 'art-sky-above-clouds',
        medium: 'art',
        title: 'Sky above Clouds IV',
        creator: 'Georgia O’Keeffe',
        year: 1965,
        subLabel: 'Oil on canvas (24 ft mural) · Art Institute of Chicago',
        movement: 'American Modernism',
        dna: { luminosity: 88, tempo: 14, warmth: 58, density: 20, reality: 54, friction: 8, texture: 24, scale: 96 },
        tags: ['clouds', 'horizon', 'expansive', 'serene', 'modernism', 'minimal', 'sky', 'altitude', 'meditative'],
        essence: 'A twenty-four-foot horizon of crisp white cloud ovals receding endlessly into calm peach-and-cerulean air.',
        imageUrl: '',
        aicId: 100858,
        wikiTitle: 'Sky_Above_Clouds',
        museumUrl: 'https://www.artic.edu/artworks/100858',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct Art Institute catalog link.',
        lineage: {
            roots: ['art-water-lilies', 'art-wanderer-sea-fog'],
            ripples: ['music-ambient-1', 'film-2001', 'book-left-hand-of-darkness']
        }
    },
    {
        id: 'art-starry-night-alma-thomas',
        medium: 'art',
        title: 'Starry Night and the Astronauts',
        creator: 'Alma Thomas',
        year: 1972,
        subLabel: 'Acrylic on canvas · Art Institute of Chicago',
        movement: 'Washington Color School / Abstract Expressionism',
        dna: { luminosity: 74, tempo: 52, warmth: 76, density: 68, reality: 66, friction: 10, texture: 26, scale: 86 },
        tags: ['mosaic', 'space', 'joy', 'color', 'dc', 'rhythm', 'abstract', 'radiant', 'cosmic', 'optimism'],
        essence: 'Hand-dabbed tesserae of radiant ultramarine pulsing around a tiny scarlet-and-gold burst of human spaceflight.',
        imageUrl: '',
        aicId: 129884,
        wikiTitle: 'Starry_Night_and_the_Astronauts',
        museumUrl: 'https://www.artic.edu/artworks/129884',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct Art Institute catalog link.',
        lineage: {
            roots: ['art-starry-night', 'art-sunday-grande-jatte'],
            ripples: ['music-time-moves-slow', 'book-psalm-for-the-wild-built', 'film-spirited-away']
        }
    },
    {
        id: 'art-the-migration-series',
        medium: 'art',
        title: 'The Migration Series (Panel No. 1)',
        creator: 'Jacob Lawrence',
        year: 1941,
        subLabel: 'Casein tempera on hardboard · The Phillips Collection, DC',
        movement: 'Harlem Renaissance / Dynamic Cubism',
        dna: { luminosity: 54, tempo: 72, warmth: 62, density: 64, reality: 26, friction: 68, texture: 22, scale: 78 },
        tags: ['history', 'movement', 'crowd', 'dc', 'narrative', 'train', 'resilience', 'geometric', 'american'],
        essence: 'Angular color blocks surging toward Chicago, New York, and St. Louis—turning epic American history into visual jazz.',
        imageUrl: '',
        wikiTitle: 'The_Migration_Series',
        museumUrl: 'https://www.phillipscollection.org/collection/migration-series',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct Phillips Collection link.',
        lineage: {
            roots: ['art-calling-st-matthew'],
            ripples: ['music-alright', 'book-kindred', 'film-do-the-right-thing']
        }
    },
    {
        id: 'art-rothko-no-61',
        medium: 'art',
        title: 'No. 61 (Rust and Blue)',
        creator: 'Mark Rothko',
        year: 1953,
        subLabel: 'Oil on canvas · MOCA, Los Angeles',
        movement: 'Color Field Painting',
        dna: { luminosity: 26, tempo: 8, warmth: 42, density: 14, reality: 62, friction: 36, texture: 18, scale: 74 },
        tags: ['color field', 'minimal', 'meditative', 'deep blue', 'rust', 'hushed', 'transcendent', 'stillness'],
        essence: 'Soft-edged bands of midnight indigo and smoldering rust hovering like an emotional weather front.',
        imageUrl: '',
        wikiTitle: 'No._61_(Rust_and_Blue)',
        museumUrl: 'https://www.moca.org/collection/work/no-61-rust-and-blue',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct museum catalog link.',
        lineage: {
            roots: ['art-water-lilies'],
            ripples: ['music-ambient-1', 'music-kind-of-blue', 'film-stalker', 'book-piranesi']
        }
    },
    {
        id: 'art-persistence-of-memory',
        medium: 'art',
        title: 'The Persistence of Memory',
        creator: 'Salvador Dalí',
        year: 1931,
        subLabel: 'Oil on canvas · MoMA, New York',
        movement: 'Surrealism',
        dna: { luminosity: 58, tempo: 18, warmth: 26, density: 48, reality: 96, friction: 54, texture: 34, scale: 68 },
        tags: ['surreal', 'time', 'desert', 'dream', 'clocks', 'uncanny', 'memory', 'coast', 'metaphysical'],
        essence: 'Soft pocket watches draping across a bleached Catalan shoreline where linear time simply gives up.',
        imageUrl: '',
        wikiTitle: 'The_Persistence_of_Memory',
        museumUrl: 'https://www.moma.org/collection/works/79018',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct MoMA catalog link.',
        lineage: {
            roots: ['art-wanderer-sea-fog'],
            ripples: ['book-invisible-cities', 'film-eternal-sunshine', 'film-2001', 'music-paranoid-android']
        }
    },
    {
        id: 'art-sleeping-gypsy',
        medium: 'art',
        title: 'The Sleeping Gypsy',
        creator: 'Henri Rousseau',
        year: 1897,
        subLabel: 'Oil on canvas · MoMA, New York',
        movement: 'Naïve Art / Post-Impressionism',
        dna: { luminosity: 40, tempo: 16, warmth: 66, density: 42, reality: 82, friction: 24, texture: 18, scale: 58 },
        tags: ['moonlight', 'desert', 'lion', 'dream', 'fable', 'quiet', 'mandolin', 'magical', 'stillness'],
        essence: 'A traveler asleep beside a mandolin under a crisp desert moon while a curious lion pauses in hushed wonder.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Henri_Rousseau_-_La_Boh%C3%A9mienne_endormie.jpg/960px-Henri_Rousseau_-_La_Boh%C3%A9mienne_endormie.jpg',
        wikiTitle: 'The_Sleeping_Gypsy',
        museumUrl: 'https://www.moma.org/collection/works/80172',
        plaqueOnly: false,
        lineage: {
            roots: ['art-starry-night'],
            ripples: ['book-one-hundred-years', 'film-spirited-away', 'music-khruangbin-white-gloves']
        }
    },
    {
        id: 'art-basquiat-skull',
        medium: 'art',
        title: 'Untitled (Skull)',
        creator: 'Jean-Michel Basquiat',
        year: 1981,
        subLabel: 'Acrylic & oilstick on canvas · The Broad, Los Angeles',
        movement: 'Neo-Expressionism',
        dna: { luminosity: 46, tempo: 88, warmth: 38, density: 86, reality: 68, friction: 84, texture: 48, scale: 54 },
        tags: ['graffiti', 'raw', 'kinetic', 'street', 'punk', 'jazz', 'fractured', 'electric', 'urgent', 'anatomy'],
        essence: 'An X-ray collision of street-wall scrawl, jazz improvisation, and furious anatomical color.',
        imageUrl: '',
        wikiTitle: 'Untitled_(Basquiat,_1981)',
        museumUrl: 'https://www.thebroad.org/art/jean-michel-basquiat/untitled',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct museum catalog link.',
        lineage: {
            roots: ['art-saturn-devouring', 'art-the-migration-series'],
            ripples: ['music-alright', 'film-do-the-right-thing', 'music-paranoid-android']
        }
    },
    {
        id: 'art-hockney-bigger-splash',
        medium: 'art',
        title: 'A Bigger Splash',
        creator: 'David Hockney',
        year: 1967,
        subLabel: 'Acrylic on canvas · Tate Modern, London',
        movement: 'Pop Art',
        dna: { luminosity: 94, tempo: 52, warmth: 42, density: 28, reality: 28, friction: 26, texture: 72, scale: 48 },
        tags: ['pool', 'california', 'sunlight', 'turquoise', 'modernist', 'clean', 'cool', 'pop', 'architecture'],
        essence: 'Sun-bleached California geometry interrupted for two seconds by a crisp turquoise explosion of pool water.',
        imageUrl: '',
        wikiTitle: 'A_Bigger_Splash',
        museumUrl: 'https://www.tate.org.uk/art/artworks/hockney-a-bigger-splash-t03254',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct Tate catalog link.',
        lineage: {
            roots: ['art-sunday-grande-jatte'],
            ripples: ['music-blonde', 'film-grand-budapest', 'music-nightcall']
        }
    },

    // =========================================================================
    // BOOKS (20)
    // =========================================================================
    {
        id: 'book-secret-history',
        medium: 'book',
        title: 'The Secret History',
        creator: 'Donna Tartt',
        year: 1992,
        subLabel: 'Literary Suspense · 559 pp.',
        movement: 'Dark Academia / Contemporary Classic',
        dna: { luminosity: 28, tempo: 38, warmth: 26, density: 76, reality: 28, friction: 74, texture: 20, scale: 36 },
        tags: ['autumn', 'vermont', 'classics', 'guilt', 'snow', 'obsessive', 'academic', 'tragedy', 'atmospheric'],
        essence: 'Snowy Vermont cloisters, Greek tragedy, and the suffocating winter aftermath of an irreversible act.',
        openLibraryIsbn: '9781400031702',
        wikiTitle: 'The_Secret_History',
        lineage: {
            roots: ['art-calling-st-matthew', 'book-frankenstein'],
            ripples: ['film-parasite', 'film-godfather', 'music-pyramid-song']
        }
    },
    {
        id: 'book-big-sleep',
        medium: 'book',
        title: 'The Big Sleep',
        creator: 'Raymond Chandler',
        year: 1939,
        subLabel: 'Hardboiled Noir · 231 pp.',
        movement: 'American Noir',
        dna: { luminosity: 20, tempo: 52, warmth: 24, density: 46, reality: 16, friction: 66, texture: 30, scale: 32 },
        tags: ['noir', 'rain', 'los angeles', 'detective', 'neon', 'cynical', 'shadow', 'urban', 'sharp'],
        essence: 'Rain-slicked Los Angeles boulevards, razor-dry wit, and moral fog drifting through orchid greenhouses.',
        openLibraryIsbn: '9780394758282',
        wikiTitle: 'The_Big_Sleep',
        lineage: {
            roots: [],
            ripples: ['art-nighthawks', 'film-blade-runner', 'film-drive', 'music-almost-blue']
        }
    },
    {
        id: 'book-invisible-cities',
        medium: 'book',
        title: 'Invisible Cities',
        creator: 'Italo Calvino',
        year: 1972,
        subLabel: 'Speculative Fable · 165 pp.',
        movement: 'Postmodern / Oulipo',
        dna: { luminosity: 60, tempo: 24, warmth: 62, density: 66, reality: 92, friction: 20, texture: 24, scale: 76 },
        tags: ['cities', 'architecture', 'memory', 'dream', 'poetic', 'labyrinth', 'fable', 'mirage', 'travel'],
        essence: 'Marco Polo whispering fifty-five impossible cities of mirrors, spiderwebs, and memory to an aging Kublai Khan.',
        openLibraryIsbn: '9780156453806',
        wikiTitle: 'Invisible_Cities',
        lineage: {
            roots: ['art-persistence-of-memory', 'art-starry-night'],
            ripples: ['book-piranesi', 'film-spirited-away', 'music-clair-de-lune']
        }
    },
    {
        id: 'book-piranesi',
        medium: 'book',
        title: 'Piranesi',
        creator: 'Susanna Clarke',
        year: 2020,
        subLabel: 'Speculative Mystery · 245 pp.',
        movement: 'Contemporary Fantasy',
        dna: { luminosity: 52, tempo: 24, warmth: 74, density: 50, reality: 88, friction: 38, texture: 16, scale: 72 },
        tags: ['labyrinth', 'statues', 'tides', 'wonder', 'solitude', 'mystery', 'marble', 'reverent', 'gentle'],
        essence: 'Ocean tides crashing up endless marble staircases inside an infinite House of statues and quiet awe.',
        openLibraryIsbn: '9781635575637',
        wikiTitle: 'Piranesi_(novel)',
        lineage: {
            roots: ['book-invisible-cities', 'art-rothko-no-61'],
            ripples: ['film-spirited-away', 'music-ambient-1']
        }
    },
    {
        id: 'book-dune',
        medium: 'book',
        title: 'Dune',
        creator: 'Frank Herbert',
        year: 1965,
        subLabel: 'Ecological Science Fiction · 688 pp.',
        movement: 'New Wave Sci-Fi',
        dna: { luminosity: 66, tempo: 52, warmth: 32, density: 88, reality: 82, friction: 70, texture: 44, scale: 98 },
        tags: ['desert', 'ecology', 'empire', 'prophecy', 'epic', 'politics', 'sand', 'mythic', 'sweeping'],
        essence: 'Desert hydrology, feudal intrigue, and prophetic burden unfolding on a sun-scorched planetary stage.',
        openLibraryIsbn: '9780441172719',
        wikiTitle: 'Dune_(novel)',
        lineage: {
            roots: ['art-wanderer-sea-fog', 'book-moby-dick'],
            ripples: ['film-blade-runner', 'film-mad-max-fury-road', 'film-2001']
        }
    },
    {
        id: 'book-left-hand-of-darkness',
        medium: 'book',
        title: 'The Left Hand of Darkness',
        creator: 'Ursula K. Le Guin',
        year: 1969,
        subLabel: 'Anthropological Sci-Fi · 304 pp.',
        movement: 'Literary Science Fiction',
        dna: { luminosity: 48, tempo: 28, warmth: 62, density: 54, reality: 78, friction: 44, texture: 24, scale: 84 },
        tags: ['winter', 'glacier', 'diplomacy', 'trust', 'ice', 'philosophical', 'journey', 'endurance', 'quiet'],
        essence: 'Two strangers hauling a sledge across an endless sub-zero ice sheet, discovering trust inside total stillness.',
        openLibraryIsbn: '9780441478125',
        wikiTitle: 'The_Left_Hand_of_Darkness',
        lineage: {
            roots: ['art-sky-above-clouds', 'art-wanderer-sea-fog'],
            ripples: ['film-arrival', 'book-psalm-for-the-wild-built', 'music-ambient-1']
        }
    },
    {
        id: 'book-psalm-for-the-wild-built',
        medium: 'book',
        title: 'A Psalm for the Wild-Built',
        creator: 'Becky Chambers',
        year: 2021,
        subLabel: 'Solarpunk Novella · 160 pp.',
        movement: 'Solarpunk / Cozy Sci-Fi',
        dna: { luminosity: 86, tempo: 26, warmth: 92, density: 36, reality: 68, friction: 10, texture: 30, scale: 36 },
        tags: ['solarpunk', 'tea', 'forest', 'robot', 'kindness', 'restorative', 'bicycle', 'hope', 'nature'],
        essence: 'A traveling tea monk and a polite wilderness robot sharing warm cups over what humans actually need.',
        openLibraryIsbn: '9781250236210',
        wikiTitle: 'A_Psalm_for_the_Wild-Built',
        lineage: {
            roots: ['book-left-hand-of-darkness', 'art-starry-night-alma-thomas'],
            ripples: ['film-paterson', 'music-lovely-day', 'book-devotions']
        }
    },
    {
        id: 'book-one-hundred-years',
        medium: 'book',
        title: 'One Hundred Years of Solitude',
        creator: 'Gabriel García Márquez',
        year: 1967,
        subLabel: 'Magical Realism · 417 pp.',
        movement: 'Latin American Boom',
        dna: { luminosity: 74, tempo: 56, warmth: 68, density: 94, reality: 84, friction: 46, texture: 14, scale: 88 },
        tags: ['magical realism', 'family', 'tropics', 'butterflies', 'myth', 'lush', 'memory', 'generations', 'rain'],
        essence: 'Seven generations in sun-drenched Macondo where yellow butterflies, ice blocks, and ghosts share one veranda.',
        openLibraryIsbn: '9780060883287',
        wikiTitle: 'One_Hundred_Years_of_Solitude',
        lineage: {
            roots: ['art-sleeping-gypsy', 'art-the-kiss'],
            ripples: ['film-spirited-away', 'film-grand-budapest', 'music-khruangbin-white-gloves']
        }
    },
    {
        id: 'book-remains-of-the-day',
        medium: 'book',
        title: 'The Remains of the Day',
        creator: 'Kazuo Ishiguro',
        year: 1989,
        subLabel: 'Literary Fiction · 258 pp.',
        movement: 'Contemporary British Literature',
        dna: { luminosity: 48, tempo: 16, warmth: 46, density: 40, reality: 12, friction: 42, texture: 16, scale: 22 },
        tags: ['restraint', 'regret', 'countryside', 'autumn', 'memory', 'unspoken', 'dignity', 'quiet', 'twilight'],
        essence: 'A quiet motoring trip through English twilight where everything unsaid weighs heavier than every spoken word.',
        openLibraryIsbn: '9780679731726',
        wikiTitle: 'The_Remains_of_the_Day',
        lineage: {
            roots: ['art-pearl-earring'],
            ripples: ['film-in-the-mood-for-love', 'film-past-lives', 'music-pink-moon']
        }
    },
    {
        id: 'book-blood-meridian',
        medium: 'book',
        title: 'Blood Meridian',
        creator: 'Cormac McCarthy',
        year: 1985,
        subLabel: 'Revisionist Western · 351 pp.',
        movement: 'American Gothic / Southern Gothic',
        dna: { luminosity: 32, tempo: 54, warmth: 8, density: 84, reality: 42, friction: 96, texture: 16, scale: 92 },
        tags: ['desert', 'biblical', 'stark', 'violence', 'dread', 'borderlands', 'apocalyptic', 'mythic', 'brutal'],
        essence: 'Biblical prose scorched across an unforgiving desert horizon where human conscience is stripped to bone.',
        openLibraryIsbn: '9780679728757',
        wikiTitle: 'Blood_Meridian',
        lineage: {
            roots: ['art-saturn-devouring', 'book-moby-dick'],
            ripples: ['film-mad-max-fury-road', 'music-teardrop']
        }
    },
    {
        id: 'book-neuromancer',
        medium: 'book',
        title: 'Neuromancer',
        creator: 'William Gibson',
        year: 1984,
        subLabel: 'Cyberpunk · 271 pp.',
        movement: 'Cyberpunk',
        dna: { luminosity: 14, tempo: 82, warmth: 20, density: 78, reality: 72, friction: 76, texture: 96, scale: 72 },
        tags: ['cyberpunk', 'neon', 'tokyo', 'chrome', 'hacker', 'rain', 'future', 'static', 'noir', 'synthetic'],
        essence: 'Skies the color of a dead television channel, Chiba City neon, and high-velocity console cowboy heists.',
        openLibraryIsbn: '9780441569595',
        wikiTitle: 'Neuromancer',
        lineage: {
            roots: ['film-blade-runner', 'book-big-sleep'],
            ripples: ['film-drive', 'music-nightcall', 'music-harder-better']
        }
    },
    {
        id: 'book-kindred',
        medium: 'book',
        title: 'Kindred',
        creator: 'Octavia E. Butler',
        year: 1979,
        subLabel: 'Speculative Historical Fiction · 287 pp.',
        movement: 'Afrofuturism / Speculative Fiction',
        dna: { luminosity: 38, tempo: 66, warmth: 50, density: 48, reality: 56, friction: 86, texture: 24, scale: 62 },
        tags: ['history', 'time travel', 'survival', 'maryland', 'reckoning', 'urgent', 'memory', 'truth', 'visceral'],
        essence: 'A modern woman yanked back into antebellum Maryland, turning American history from abstraction into immediate gravity.',
        openLibraryIsbn: '9780807083697',
        wikiTitle: 'Kindred_(novel)',
        lineage: {
            roots: ['art-the-migration-series'],
            ripples: ['film-get-out', 'music-alright', 'film-do-the-right-thing']
        }
    },
    {
        id: 'book-devotions',
        medium: 'book',
        title: 'Devotions',
        creator: 'Mary Oliver',
        year: 2017,
        subLabel: 'Selected Poems · 464 pp.',
        movement: 'Contemporary American Poetry',
        dna: { luminosity: 88, tempo: 18, warmth: 92, density: 22, reality: 26, friction: 8, texture: 8, scale: 28 },
        tags: ['nature', 'morning', 'birds', 'gratitude', 'simplicity', 'attention', 'woods', 'sunlight', 'calm'],
        essence: 'Morning walks through salt marshes and pine woods distilled into clear, unhurried gratitude.',
        openLibraryIsbn: '9780399563249',
        wikiTitle: 'Mary_Oliver',
        lineage: {
            roots: ['art-water-lilies', 'art-bedroom-arles'],
            ripples: ['film-paterson', 'book-psalm-for-the-wild-built', 'music-pink-moon']
        }
    },
    {
        id: 'book-norwegian-wood',
        medium: 'book',
        title: 'Norwegian Wood',
        creator: 'Haruki Murakami',
        year: 1987,
        subLabel: 'Coming-of-Age Novel · 296 pp.',
        movement: 'Contemporary Japanese Literature',
        dna: { luminosity: 38, tempo: 28, warmth: 62, density: 44, reality: 34, friction: 46, texture: 26, scale: 24 },
        tags: ['tokyo', 'records', 'nostalgia', 'rain', 'melancholy', 'youth', 'grief', 'jazz', 'autumn'],
        essence: 'Late-1960s Tokyo record shops, quiet autumn woods, and the bittersweet ache of first loss.',
        openLibraryIsbn: '9780375704024',
        wikiTitle: 'Norwegian_Wood_(novel)',
        lineage: {
            roots: ['music-kind-of-blue', 'art-nighthawks'],
            ripples: ['film-lost-in-translation', 'music-blonde', 'film-past-lives']
        }
    },
    {
        id: 'book-gentleman-in-moscow',
        medium: 'book',
        title: 'A Gentleman in Moscow',
        creator: 'Amor Towles',
        year: 2016,
        subLabel: 'Historical Fiction · 462 pp.',
        movement: 'Contemporary Historical Fiction',
        dna: { luminosity: 68, tempo: 44, warmth: 84, density: 72, reality: 24, friction: 24, texture: 18, scale: 40 },
        tags: ['hotel', 'wit', 'hospitality', 'charm', 'history', 'civilized', 'friendship', 'wine', 'whimsical'],
        essence: 'Three decades of Russian upheaval weathered inside one grand hotel with impeccable manners, wit, and chosen family.',
        openLibraryIsbn: '9780143110439',
        wikiTitle: 'A_Gentleman_in_Moscow',
        lineage: {
            roots: ['art-sunday-grande-jatte', 'art-cafe-terrace'],
            ripples: ['film-grand-budapest', 'film-amelie']
        }
    },
    {
        id: 'book-moby-dick',
        medium: 'book',
        title: 'Moby-Dick',
        creator: 'Herman Melville',
        year: 1851,
        subLabel: 'Maritime Epic · 635 pp.',
        movement: 'American Romanticism',
        dna: { luminosity: 44, tempo: 48, warmth: 34, density: 92, reality: 46, friction: 76, texture: 12, scale: 98 },
        tags: ['ocean', 'obsession', 'whaling', 'philosophical', 'storm', 'myth', 'salt', 'epic', 'sublime'],
        essence: 'Salt spray, encyclopedic wonder, and monomaniacal reckoning out on an indifferent global ocean.',
        openLibraryIsbn: '9780142437247',
        wikiTitle: 'Moby-Dick',
        lineage: {
            roots: ['art-great-wave', 'art-wanderer-sea-fog'],
            ripples: ['book-blood-meridian', 'book-dune', 'music-la-mer']
        }
    },
    {
        id: 'book-frankenstein',
        medium: 'book',
        title: 'Frankenstein',
        creator: 'Mary Shelley',
        year: 1818,
        subLabel: 'Gothic Science Fiction · 280 pp.',
        movement: 'Gothic Romanticism',
        dna: { luminosity: 24, tempo: 46, warmth: 38, density: 68, reality: 62, friction: 80, texture: 24, scale: 76 },
        tags: ['gothic', 'lightning', 'creation', 'isolation', 'alps', 'hubris', 'tragedy', 'snow', 'reckoning'],
        essence: 'Candlelit obsession, glacial desolation, and the enduring grief of an unloved creation.',
        openLibraryIsbn: '9780141439471',
        wikiTitle: 'Frankenstein',
        lineage: {
            roots: ['art-wanderer-sea-fog', 'art-saturn-devouring'],
            ripples: ['film-blade-runner', 'book-secret-history', 'film-2001']
        }
    },
    {
        id: 'book-pachinko',
        medium: 'book',
        title: 'Pachinko',
        creator: 'Min Jin Lee',
        year: 2017,
        subLabel: 'Generational Saga · 490 pp.',
        movement: 'Contemporary Historical Epic',
        dna: { luminosity: 52, tempo: 52, warmth: 74, density: 64, reality: 12, friction: 58, texture: 18, scale: 78 },
        tags: ['family', 'korea', 'japan', 'resilience', 'history', 'sacrifice', 'belonging', 'generational', 'grounded'],
        essence: 'Four generations of fierce love and endurance stretching from a fishing village in Busan to postwar Osaka.',
        openLibraryIsbn: '9781455563920',
        wikiTitle: 'Pachinko_(novel)',
        lineage: {
            roots: ['art-the-migration-series'],
            ripples: ['film-past-lives', 'film-parasite']
        }
    },
    {
        id: 'book-station-eleven',
        medium: 'book',
        title: 'Station Eleven',
        creator: 'Emily St. John Mandel',
        year: 2014,
        subLabel: 'Speculative Literary Fiction · 333 pp.',
        movement: 'Post-Apocalyptic Literary Fiction',
        dna: { luminosity: 48, tempo: 42, warmth: 70, density: 58, reality: 56, friction: 52, texture: 30, scale: 74 },
        tags: ['memory', 'art', 'symphony', 'snow', 'survival', 'interconnected', 'elegiac', 'hope', 'ruins'],
        essence: 'A traveling Shakespeare troupe wandering the quiet Great Lakes after collapse, proving survival is insufficient.',
        openLibraryIsbn: '9780804172448',
        wikiTitle: 'Station_Eleven',
        lineage: {
            roots: ['book-left-hand-of-darkness', 'art-starry-night'],
            ripples: ['film-arrival', 'music-pyramid-song']
        }
    },
    {
        id: 'book-kitchen-confidential',
        medium: 'book',
        title: 'Kitchen Confidential',
        creator: 'Anthony Bourdain',
        year: 2000,
        subLabel: 'Culinary Memoir · 312 pp.',
        movement: 'Gonzo Culinary Memoir',
        dna: { luminosity: 56, tempo: 84, warmth: 72, density: 64, reality: 10, friction: 54, texture: 28, scale: 34 },
        tags: ['food', 'kitchen', 'nyc', 'punk', 'craft', 'midnight', 'fire', 'swagger', 'appetizing', 'kinetic'],
        essence: 'Clanging stainless steel, garlic-scented midnight camaraderie, and unapologetic devotion to craft.',
        openLibraryIsbn: '9780060899226',
        wikiTitle: 'Kitchen_Confidential',
        lineage: {
            roots: ['art-basquiat-skull'],
            ripples: ['film-chef', 'film-do-the-right-thing', 'music-alright']
        }
    },

    // =========================================================================
    // FILMS (20)
    // =========================================================================
    {
        id: 'film-blade-runner',
        medium: 'film',
        title: 'Blade Runner',
        creator: 'Ridley Scott',
        year: 1982,
        subLabel: 'Neo-Noir Sci-Fi · 117 min',
        movement: 'Tech-Noir / Cyberpunk Cinema',
        dna: { luminosity: 12, tempo: 32, warmth: 28, density: 82, reality: 70, friction: 68, texture: 90, scale: 82 },
        tags: ['neon', 'rain', 'synth', 'noir', 'dystopia', 'memory', 'humanity', 'shadow', 'futuristic', 'atmospheric'],
        essence: 'Perpetual acid rain, towering neon holograms, and Vangelis synthesizers mourning what it means to be alive.',
        wikiTitle: 'Blade_Runner',
        tmdbQuery: 'Blade Runner',
        lineage: {
            roots: ['art-nighthawks', 'book-big-sleep', 'book-frankenstein'],
            ripples: ['book-neuromancer', 'film-drive', 'music-nightcall', 'film-lost-in-translation']
        }
    },
    {
        id: 'film-lost-in-translation',
        medium: 'film',
        title: 'Lost in Translation',
        creator: 'Sofia Coppola',
        year: 2003,
        subLabel: 'Atmospheric Drama · 102 min',
        movement: 'American Indie Cinema',
        dna: { luminosity: 26, tempo: 22, warmth: 58, density: 34, reality: 30, friction: 34, texture: 54, scale: 28 },
        tags: ['tokyo', 'hotel', 'insomnia', 'neon', 'tenderness', 'drifting', 'shoegaze', 'quiet', 'ephemeral'],
        essence: 'Jet-lagged 3 a.m. whiskey glasses overlooking Tokyo’s glowing skyline, held together by brief, unspoken tenderness.',
        wikiTitle: 'Lost_in_Translation_(film)',
        tmdbQuery: 'Lost in Translation',
        lineage: {
            roots: ['art-nighthawks', 'book-norwegian-wood', 'film-in-the-mood-for-love'],
            ripples: ['film-past-lives', 'music-blonde', 'music-time-moves-slow']
        }
    },
    {
        id: 'film-in-the-mood-for-love',
        medium: 'film',
        title: 'In the Mood for Love',
        creator: 'Wong Kar-wai',
        year: 2000,
        subLabel: 'Romantic Drama · 98 min',
        movement: 'Hong Kong Second Wave',
        dna: { luminosity: 32, tempo: 20, warmth: 76, density: 70, reality: 38, friction: 44, texture: 30, scale: 24 },
        tags: ['hong kong', 'silk', 'rain', 'longing', 'slow motion', 'crimson', 'strings', 'restraint', 'gorgeous'],
        essence: 'Emerald hallways, noodle steam in midnight rain, and slow-motion strings carrying a love never quite spoken aloud.',
        wikiTitle: 'In_the_Mood_for_Love',
        tmdbQuery: 'In the Mood for Love',
        lineage: {
            roots: ['art-the-kiss', 'book-remains-of-the-day'],
            ripples: ['film-lost-in-translation', 'film-past-lives', 'music-almost-blue']
        }
    },
    {
        id: 'film-spirited-away',
        medium: 'film',
        title: 'Spirited Away',
        creator: 'Hayao Miyazaki',
        year: 2001,
        subLabel: 'Animated Fantasy · 125 min',
        movement: 'Studio Ghibli',
        dna: { luminosity: 66, tempo: 52, warmth: 84, density: 86, reality: 94, friction: 32, texture: 18, scale: 74 },
        tags: ['animation', 'bathhouse', 'spirits', 'train', 'wonder', 'hand-drawn', 'folklore', 'coming of age', 'magical'],
        essence: 'Lantern-lit spirit bathhouses and silent ocean trains drawn with breathless hand-painted warmth and wonder.',
        wikiTitle: 'Spirited_Away',
        tmdbQuery: 'Spirited Away',
        lineage: {
            roots: ['art-great-wave', 'art-sleeping-gypsy', 'book-invisible-cities'],
            ripples: ['book-piranesi', 'music-clair-de-lune']
        }
    },
    {
        id: 'film-paterson',
        medium: 'film',
        title: 'Paterson',
        creator: 'Jim Jarmusch',
        year: 2016,
        subLabel: 'Poetic Slice-of-Life · 118 min',
        movement: 'Slow American Indie',
        dna: { luminosity: 74, tempo: 14, warmth: 86, density: 24, reality: 16, friction: 8, texture: 18, scale: 14 },
        tags: ['poetry', 'bus', 'routine', 'morning', 'kindness', 'ordinary', 'gentle', 'notebook', 'human'],
        essence: 'Seven quiet days of driving a New Jersey city bus and finding quiet grace in matchboxes, waterfalls, and notebooks.',
        wikiTitle: 'Paterson_(film)',
        tmdbQuery: 'Paterson',
        lineage: {
            roots: ['art-bedroom-arles', 'book-devotions', 'art-water-lilies'],
            ripples: ['book-psalm-for-the-wild-built', 'music-pink-moon', 'music-lovely-day']
        }
    },
    {
        id: 'film-grand-budapest',
        medium: 'film',
        title: 'The Grand Budapest Hotel',
        creator: 'Wes Anderson',
        year: 2014,
        subLabel: 'Capers & Melancholy · 99 min',
        movement: 'Auteur Storybook Cinema',
        dna: { luminosity: 84, tempo: 78, warmth: 70, density: 92, reality: 56, friction: 30, texture: 42, scale: 52 },
        tags: ['pastel', 'symmetry', 'hotel', 'pastry', 'whimsical', 'clockwork', 'nostalgia', 'capers', 'ornate'],
        essence: 'Pink pastry boxes, deadpan clockwork choreography, and a wistful elegy for a vanished Central European world.',
        wikiTitle: 'The_Grand_Budapest_Hotel',
        tmdbQuery: 'The Grand Budapest Hotel',
        lineage: {
            roots: ['art-sunday-grande-jatte', 'art-hockney-bigger-splash', 'book-gentleman-in-moscow'],
            ripples: ['film-amelie']
        }
    },
    {
        id: 'film-parasite',
        medium: 'film',
        title: 'Parasite',
        creator: 'Bong Joon-ho',
        year: 2019,
        subLabel: 'Social Thriller · 132 min',
        movement: 'Korean New Wave',
        dna: { luminosity: 42, tempo: 72, warmth: 28, density: 74, reality: 24, friction: 88, texture: 54, scale: 50 },
        tags: ['architecture', 'class', 'rain', 'stairs', 'razor-sharp', 'suspense', 'satire', 'seoul', 'tension'],
        essence: 'Razor-sharp modernist glass and basement rainwater colliding in a darkly comic thriller about gravity and class.',
        wikiTitle: 'Parasite_(2019_film)',
        tmdbQuery: 'Parasite',
        lineage: {
            roots: ['art-saturn-devouring', 'book-secret-history'],
            ripples: ['film-get-out', 'music-paranoid-android']
        }
    },
    {
        id: 'film-drive',
        medium: 'film',
        title: 'Drive',
        creator: 'Nicolas Winding Refn',
        year: 2011,
        subLabel: 'Neo-Noir Thriller · 100 min',
        movement: 'Synthwave Neo-Noir',
        dna: { luminosity: 20, tempo: 56, warmth: 26, density: 36, reality: 34, friction: 76, texture: 88, scale: 38 },
        tags: ['los angeles', 'neon', 'synthwave', 'night', 'car', 'minimal dialogue', 'jacket', 'tension', 'cool'],
        essence: 'Midnight LA freeways bathed in sodium-vapor amber, pulsing synth bass, and hair-trigger silence.',
        wikiTitle: 'Drive_(2011_film)',
        tmdbQuery: 'Drive',
        lineage: {
            roots: ['art-nighthawks', 'book-big-sleep', 'film-blade-runner'],
            ripples: ['music-nightcall', 'book-neuromancer']
        }
    },
    {
        id: 'film-arrival',
        medium: 'film',
        title: 'Arrival',
        creator: 'Denis Villeneuve',
        year: 2016,
        subLabel: 'Cerebral Sci-Fi · 116 min',
        movement: 'Modern Prestige Sci-Fi',
        dna: { luminosity: 44, tempo: 24, warmth: 66, density: 44, reality: 74, friction: 46, texture: 54, scale: 86 },
        tags: ['language', 'time', 'mist', 'ink', 'grief', 'awe', 'first contact', 'strings', 'philosophical'],
        essence: 'Misty Montana meadows, circular ink logograms, and a heartbreaking meditation on time, language, and choosing love anyway.',
        wikiTitle: 'Arrival_(film)',
        tmdbQuery: 'Arrival',
        lineage: {
            roots: ['film-2001', 'book-left-hand-of-darkness', 'book-station-eleven'],
            ripples: ['music-pyramid-song', 'music-ambient-1']
        }
    },
    {
        id: 'film-2001',
        medium: 'film',
        title: '2001: A Space Odyssey',
        creator: 'Stanley Kubrick',
        year: 1968,
        subLabel: 'Philosophical Sci-Fi · 149 min',
        movement: 'Modernist Cinema',
        dna: { luminosity: 46, tempo: 14, warmth: 12, density: 46, reality: 82, friction: 52, texture: 82, scale: 100 },
        tags: ['space', 'monolith', 'classical', 'symmetry', 'awe', 'silence', 'future', 'detached', 'cosmic'],
        essence: 'Spinning white space stations waltzing to Strauss in the silent vacuum between human dawn and cosmic mystery.',
        wikiTitle: '2001:_A_Space_Odyssey',
        tmdbQuery: '2001: A Space Odyssey',
        lineage: {
            roots: ['art-sky-above-clouds', 'book-dune', 'book-frankenstein'],
            ripples: ['film-arrival', 'film-blade-runner', 'music-ambient-1']
        }
    },
    {
        id: 'film-amelie',
        medium: 'film',
        title: 'Amélie',
        creator: 'Jean-Pierre Jeunet',
        year: 2001,
        subLabel: 'Whimsical Romance · 122 min',
        movement: 'French Poetic Whimsy',
        dna: { luminosity: 86, tempo: 72, warmth: 92, density: 84, reality: 62, friction: 12, texture: 28, scale: 34 },
        tags: ['paris', 'emerald', 'accordion', 'charm', 'mischief', 'sunlit', 'kindness', 'whimsy', 'tactile'],
        essence: 'Crème brûlée crusts cracked with a spoon, emerald-and-gold Montmartre alleys, and mischievous anonymous kindness.',
        wikiTitle: 'Am%C3%A9lie',
        tmdbQuery: 'Amelie',
        lineage: {
            roots: ['art-cafe-terrace', 'art-sunday-grande-jatte'],
            ripples: ['film-grand-budapest', 'book-gentleman-in-moscow', 'music-lovely-day']
        }
    },
    {
        id: 'film-mad-max-fury-road',
        medium: 'film',
        title: 'Mad Max: Fury Road',
        creator: 'George Miller',
        year: 2015,
        subLabel: 'Kinetic Action Opera · 120 min',
        movement: 'Australian Action Auteur',
        dna: { luminosity: 78, tempo: 98, warmth: 34, density: 86, reality: 64, friction: 86, texture: 68, scale: 94 },
        tags: ['desert', 'chrome', 'fire', 'relentless', 'kinetic', 'orange', 'opera', 'chase', 'visceral'],
        essence: 'Two hours of chrome-and-ochre desert velocity staged with the visual clarity of a silent-film symphony.',
        wikiTitle: 'Mad_Max:_Fury_Road',
        tmdbQuery: 'Mad Max: Fury Road',
        lineage: {
            roots: ['book-dune', 'book-blood-meridian'],
            ripples: ['music-harder-better']
        }
    },
    {
        id: 'film-portrait-lady-on-fire',
        medium: 'film',
        title: 'Portrait of a Lady on Fire',
        creator: 'Céline Sciamma',
        year: 2019,
        subLabel: 'Historical Romance · 122 min',
        movement: 'Contemporary French Cinema',
        dna: { luminosity: 58, tempo: 18, warmth: 84, density: 42, reality: 22, friction: 36, texture: 12, scale: 32 },
        tags: ['painting', 'coast', 'candlelight', 'gaze', 'memory', 'crackle', 'brushstroke', 'tender', 'fire'],
        essence: 'Charcoal scratching on linen, crackling hearth fires, and an island gaze so attentive every frame feels painted.',
        wikiTitle: 'Portrait_of_a_Lady_on_Fire',
        tmdbQuery: 'Portrait of a Lady on Fire',
        lineage: {
            roots: ['art-pearl-earring'],
            ripples: ['film-past-lives', 'music-clair-de-lune']
        }
    },
    {
        id: 'film-eternal-sunshine',
        medium: 'film',
        title: 'Eternal Sunshine of the Spotless Mind',
        creator: 'Michel Gondry',
        year: 2004,
        subLabel: 'Surreal Sci-Fi Romance · 108 min',
        movement: '2000s Surreal Indie',
        dna: { luminosity: 42, tempo: 64, warmth: 74, density: 72, reality: 86, friction: 52, texture: 36, scale: 32 },
        tags: ['memory', 'snow', 'beach', 'dream', 'heartbreak', 'handmade', 'surreal', 'tender', 'chaotic'],
        essence: 'Crumbling beach houses and Montauk snowdrifts collapsing inward as two lovers race to hide one last memory.',
        wikiTitle: 'Eternal_Sunshine_of_the_Spotless_Mind',
        tmdbQuery: 'Eternal Sunshine of the Spotless Mind',
        lineage: {
            roots: ['art-persistence-of-memory'],
            ripples: ['music-blonde', 'film-past-lives']
        }
    },
    {
        id: 'film-do-the-right-thing',
        medium: 'film',
        title: 'Do the Right Thing',
        creator: 'Spike Lee',
        year: 1989,
        subLabel: 'Urban Social Drama · 120 min',
        movement: 'New Black Cinema',
        dna: { luminosity: 86, tempo: 84, warmth: 60, density: 84, reality: 22, friction: 84, texture: 42, scale: 48 },
        tags: ['brooklyn', 'heat', 'summer', 'community', 'jazz', 'urgent', 'saturated', 'rhythm', 'reckoning'],
        essence: 'A sweltering Bedford-Stuyvesant block saturated in crimson sunlight, boombox pulse, and simmering civic reckoning.',
        wikiTitle: 'Do_the_Right_Thing',
        tmdbQuery: 'Do the Right Thing',
        lineage: {
            roots: ['art-the-migration-series', 'art-basquiat-skull', 'book-kindred'],
            ripples: ['music-alright', 'film-get-out']
        }
    },
    {
        id: 'film-godfather',
        medium: 'film',
        title: 'The Godfather',
        creator: 'Francis Ford Coppola',
        year: 1972,
        subLabel: 'Crime Tragedy · 175 min',
        movement: 'New Hollywood',
        dna: { luminosity: 22, tempo: 34, warmth: 36, density: 72, reality: 16, friction: 76, texture: 18, scale: 76 },
        tags: ['shadow', 'amber', 'family', 'power', 'tragedy', 'opera', 'ritual', 'chiaroscuro', 'gravity'],
        essence: 'Venetian-blind shadows, sunlit wedding courtyards, and the slow operatic corruption of an American dynasty.',
        wikiTitle: 'The_Godfather',
        tmdbQuery: 'The Godfather',
        lineage: {
            roots: ['art-calling-st-matthew'],
            ripples: ['book-secret-history', 'film-parasite']
        }
    },
    {
        id: 'film-stalker',
        medium: 'film',
        title: 'Stalker',
        creator: 'Andrei Tarkovsky',
        year: 1979,
        subLabel: 'Metaphysical Sci-Fi · 162 min',
        movement: 'Soviet Poetic Cinema',
        dna: { luminosity: 30, tempo: 8, warmth: 34, density: 44, reality: 72, friction: 58, texture: 20, scale: 68 },
        tags: ['ruins', 'water', 'moss', 'silence', 'pilgrimage', 'hypnotic', 'meditative', 'zone', 'philosophical'],
        essence: 'Overgrown railway tracks, dripping moss, and long hypnotic tracking shots into a quiet Zone of human desire.',
        wikiTitle: 'Stalker_(1979_film)',
        tmdbQuery: 'Stalker',
        lineage: {
            roots: ['art-wanderer-sea-fog', 'art-rothko-no-61'],
            ripples: ['film-arrival', 'music-ambient-1', 'book-station-eleven']
        }
    },
    {
        id: 'film-chef',
        medium: 'film',
        title: 'Chef',
        creator: 'Jon Favreau',
        year: 2014,
        subLabel: 'Culinary Road Comedy · 114 min',
        movement: 'Modern Feel-Good Indie',
        dna: { luminosity: 88, tempo: 72, warmth: 92, density: 58, reality: 10, friction: 14, texture: 26, scale: 40 },
        tags: ['food', 'cubanos', 'miami', 'new orleans', 'music', 'sunshine', 'joy', 'craft', 'father-son'],
        essence: 'Sizzling Cubano sandwiches, horn-drenched Miami-to-Austin road stops, and the uncomplicated joy of making something honest.',
        wikiTitle: 'Chef_(2014_film)',
        tmdbQuery: 'Chef',
        lineage: {
            roots: ['book-kitchen-confidential'],
            ripples: ['music-lovely-day', 'music-khruangbin-white-gloves']
        }
    },
    {
        id: 'film-past-lives',
        medium: 'film',
        title: 'Past Lives',
        creator: 'Celine Song',
        year: 2023,
        subLabel: 'Intimate Drama · 106 min',
        movement: 'Contemporary A24 Indie',
        dna: { luminosity: 50, tempo: 22, warmth: 78, density: 30, reality: 24, friction: 32, texture: 28, scale: 28 },
        tags: ['nyc', 'seoul', 'fate', 'memory', 'tenderness', 'quiet', 'bridge', 'longing', 'restraint'],
        essence: 'East Village twilight walks and the quiet grace of saying goodbye to the parallel life you almost lived.',
        wikiTitle: 'Past_Lives_(film)',
        tmdbQuery: 'Past Lives',
        lineage: {
            roots: ['film-in-the-mood-for-love', 'film-lost-in-translation', 'book-remains-of-the-day'],
            ripples: ['music-blonde', 'music-time-moves-slow']
        }
    },
    {
        id: 'film-get-out',
        medium: 'film',
        title: 'Get Out',
        creator: 'Jordan Peele',
        year: 2017,
        subLabel: 'Social Horror Thriller · 104 min',
        movement: 'Elevated Social Thriller',
        dna: { luminosity: 56, tempo: 66, warmth: 20, density: 58, reality: 56, friction: 90, texture: 48, scale: 42 },
        tags: ['suburbia', 'uncanny', 'teacup', 'satire', 'paranoia', 'sharp', 'suspense', 'psychological'],
        essence: 'Sunlit upstate lawns masking razor-edged psychological dread, where a clinking teacup drops you into cold silence.',
        wikiTitle: 'Get_Out',
        tmdbQuery: 'Get Out',
        lineage: {
            roots: ['book-kindred', 'film-do-the-right-thing'],
            ripples: ['film-parasite', 'music-redbone']
        }
    },

    // =========================================================================
    // MUSIC (20)
    // =========================================================================
    {
        id: 'music-kind-of-blue',
        medium: 'music',
        title: 'Blue in Green',
        creator: 'Miles Davis (Kind of Blue)',
        year: 1959,
        subLabel: 'Modal Jazz · Columbia',
        movement: 'Modal Jazz',
        dna: { luminosity: 22, tempo: 18, warmth: 56, density: 32, reality: 38, friction: 26, texture: 16, scale: 26 },
        tags: ['jazz', 'trumpet', 'midnight', 'rain', 'piano', 'smoke', 'cool', 'timeless', 'intimate'],
        essence: 'Muted trumpet phrasing suspended over Bill Evans’ soft midnight chords like breath on cold window glass.',
        itunesQuery: 'Miles Davis Blue in Green',
        wikiTitle: 'Kind_of_Blue',
        lineage: {
            roots: ['art-rothko-no-61', 'art-nighthawks'],
            ripples: ['book-norwegian-wood', 'music-almost-blue', 'music-time-moves-slow']
        }
    },
    {
        id: 'music-almost-blue',
        medium: 'music',
        title: 'Almost Blue',
        creator: 'Chet Baker',
        year: 1988,
        subLabel: 'Cool Jazz Ballad · Let’s Get Lost',
        movement: 'West Coast Cool Jazz',
        dna: { luminosity: 18, tempo: 16, warmth: 44, density: 22, reality: 24, friction: 42, texture: 18, scale: 16 },
        tags: ['nocturnal', 'trumpet', 'solitude', 'melancholy', 'late night', 'fragile', 'diner', 'noir'],
        essence: 'Fragile, weathered vocals and lonely trumpet lines built for 2 a.m. streetlamps and half-empty coffee cups.',
        itunesQuery: 'Chet Baker Almost Blue',
        wikiTitle: 'Almost_Blue_(song)',
        lineage: {
            roots: ['art-nighthawks', 'book-big-sleep', 'music-kind-of-blue'],
            ripples: ['film-in-the-mood-for-love', 'film-lost-in-translation']
        }
    },
    {
        id: 'music-ambient-1',
        medium: 'music',
        title: '1/1 (Music for Airports)',
        creator: 'Brian Eno',
        year: 1978,
        subLabel: 'Ambient · EG Records',
        movement: 'Ambient Music',
        dna: { luminosity: 64, tempo: 6, warmth: 54, density: 18, reality: 70, friction: 6, texture: 62, scale: 78 },
        tags: ['ambient', 'piano', 'spacious', 'calm', 'architecture', 'tape loops', 'minimal', 'serene', 'drifting'],
        essence: 'Slowly drifting acoustic piano loops and weightless synth tones designed to turn any room into calm horizon.',
        itunesQuery: 'Brian Eno 1/1 Music for Airports',
        wikiTitle: 'Ambient_1:_Music_for_Airports',
        lineage: {
            roots: ['art-rothko-no-61', 'art-sky-above-clouds', 'art-water-lilies'],
            ripples: ['film-arrival', 'book-piranesi', 'film-2001']
        }
    },
    {
        id: 'music-nightcall',
        medium: 'music',
        title: 'Nightcall',
        creator: 'Kavinsky',
        year: 2010,
        subLabel: 'Synthwave / Outrun · Record Makers',
        movement: 'French Synthwave',
        dna: { luminosity: 14, tempo: 56, warmth: 26, density: 44, reality: 50, friction: 62, texture: 96, scale: 46 },
        tags: ['synthwave', 'neon', 'highway', 'midnight', 'vocoder', 'retro-future', 'pulse', 'cool', 'drive'],
        essence: 'Vocoder confessionals cruising over pulsing analog basslines and wet midnight asphalt.',
        itunesQuery: 'Kavinsky Nightcall',
        wikiTitle: 'Nightcall_(song)',
        lineage: {
            roots: ['film-blade-runner', 'book-neuromancer', 'music-harder-better'],
            ripples: ['film-drive']
        }
    },
    {
        id: 'music-clair-de-lune',
        medium: 'music',
        title: 'Clair de Lune',
        creator: 'Claude Debussy',
        year: 1905,
        subLabel: 'Impressionist Solo Piano · Suite bergamasque',
        movement: 'Musical Impressionism',
        dna: { luminosity: 58, tempo: 18, warmth: 76, density: 46, reality: 70, friction: 10, texture: 10, scale: 52 },
        tags: ['piano', 'moonlight', 'shimmer', 'impressionism', 'silver', 'water', 'dreamlike', 'tender', 'luminous'],
        essence: 'Weightless arpeggios rippling like silver moonlight across still garden water.',
        itunesQuery: 'Debussy Clair de Lune',
        wikiTitle: 'Suite_bergamasque',
        lineage: {
            roots: ['art-water-lilies', 'art-starry-night'],
            ripples: ['film-spirited-away', 'book-invisible-cities', 'film-portrait-lady-on-fire']
        }
    },
    {
        id: 'music-la-mer',
        medium: 'music',
        title: 'La Mer (I. De l’aube à midi sur la mer)',
        creator: 'Claude Debussy',
        year: 1905,
        subLabel: 'Orchestral Symphonic Sketches',
        movement: 'Musical Impressionism',
        dna: { luminosity: 62, tempo: 54, warmth: 52, density: 86, reality: 58, friction: 42, texture: 14, scale: 96 },
        tags: ['ocean', 'orchestra', 'swell', 'waves', 'dawn', 'sweeping', 'brass', 'sublime', 'nature'],
        essence: 'Swell after orchestral swell rising from predawn hush to blinding midday ocean spray—inspired directly by Hokusai’s Great Wave.',
        itunesQuery: 'Debussy La Mer',
        wikiTitle: 'La_mer_(Debussy)',
        lineage: {
            roots: ['art-great-wave', 'art-wanderer-sea-fog', 'book-moby-dick'],
            ripples: ['film-2001']
        }
    },
    {
        id: 'music-blonde',
        medium: 'music',
        title: 'Nights',
        creator: 'Frank Ocean (Blonde)',
        year: 2016,
        subLabel: 'Avant-R&B · Boys Don’t Cry',
        movement: 'Contemporary Avant-R&B',
        dna: { luminosity: 34, tempo: 50, warmth: 64, density: 54, reality: 56, friction: 38, texture: 64, scale: 36 },
        tags: ['nostalgia', 'beat switch', 'twilight', 'intimate', 'summer', 'memory', 'minimal', 'dreamy', 'soulful'],
        essence: 'Sun-faded guitar riffs splitting cleanly at the exact midpoint into a weightless 3 a.m. nocturnal drift.',
        itunesQuery: 'Frank Ocean Nights',
        wikiTitle: 'Nights_(Frank_Ocean_song)',
        lineage: {
            roots: ['film-lost-in-translation', 'art-hockney-bigger-splash', 'book-norwegian-wood'],
            ripples: ['film-past-lives']
        }
    },
    {
        id: 'music-pink-moon',
        medium: 'music',
        title: 'Pink Moon',
        creator: 'Nick Drake',
        year: 1972,
        subLabel: 'Acoustic Folk · Island Records',
        movement: 'British Chamber Folk',
        dna: { luminosity: 38, tempo: 24, warmth: 62, density: 16, reality: 38, friction: 28, texture: 8, scale: 14 },
        tags: ['acoustic', 'guitar', 'autumn', 'quiet', 'spare', 'twilight', 'intimate', 'handcrafted', 'solitude'],
        essence: 'Just one wooden guitar, one piano accent, and a whispered twilight confession stripped of every ornament.',
        itunesQuery: 'Nick Drake Pink Moon',
        wikiTitle: 'Pink_Moon_(song)',
        lineage: {
            roots: ['art-pearl-earring', 'book-remains-of-the-day'],
            ripples: ['film-paterson', 'book-devotions']
        }
    },
    {
        id: 'music-teardrop',
        medium: 'music',
        title: 'Teardrop',
        creator: 'Massive Attack',
        year: 1998,
        subLabel: 'Trip-Hop · Mezzanine',
        movement: 'Bristol Trip-Hop',
        dna: { luminosity: 18, tempo: 40, warmth: 36, density: 56, reality: 60, friction: 68, texture: 76, scale: 42 },
        tags: ['trip-hop', 'heartbeat', 'harpsichord', 'dark', 'hypnotic', 'ethereal', 'midnight', 'pulse'],
        essence: 'A slow subterranean heartbeat and crystalline harpsichord floating beneath Elizabeth Fraser’s haunted vocals.',
        itunesQuery: 'Massive Attack Teardrop',
        wikiTitle: 'Teardrop_(song)',
        lineage: {
            roots: ['art-saturn-devouring', 'film-blade-runner'],
            ripples: ['music-pyramid-song', 'film-parasite']
        }
    },
    {
        id: 'music-alright',
        medium: 'music',
        title: 'Alright',
        creator: 'Kendrick Lamar (To Pimp a Butterfly)',
        year: 2015,
        subLabel: 'Jazz-Rap Anthem · TDE',
        movement: 'Contemporary Hip-Hop / Jazz-Rap',
        dna: { luminosity: 58, tempo: 78, warmth: 66, density: 82, reality: 30, friction: 72, texture: 54, scale: 76 },
        tags: ['hip-hop', 'jazz', 'saxophone', 'resilience', 'street', 'anthem', 'kinetic', 'civic', 'urgent'],
        essence: 'Snapping drums, swirling jazz saxophones, and collective defiance turned into an unmistakable street anthem.',
        itunesQuery: 'Kendrick Lamar Alright',
        wikiTitle: 'Alright_(Kendrick_Lamar_song)',
        lineage: {
            roots: ['art-the-migration-series', 'art-basquiat-skull', 'film-do-the-right-thing', 'book-kindred'],
            ripples: ['film-get-out']
        }
    },
    {
        id: 'music-lovely-day',
        medium: 'music',
        title: 'Lovely Day',
        creator: 'Bill Withers',
        year: 1977,
        subLabel: 'Warm Soul · Columbia',
        movement: '1970s Classic Soul',
        dna: { luminosity: 94, tempo: 60, warmth: 96, density: 44, reality: 12, friction: 4, texture: 24, scale: 36 },
        tags: ['morning', 'sunlight', 'soul', 'groove', 'warmth', 'joy', 'restorative', 'tenderness', 'optimism'],
        essence: 'Morning sunlight pouring over kitchen linoleum, anchored by one of the warmest, steadiest vocal holds ever recorded.',
        itunesQuery: 'Bill Withers Lovely Day',
        wikiTitle: 'Lovely_Day_(song)',
        lineage: {
            roots: ['art-bedroom-arles'],
            ripples: ['film-chef', 'film-paterson', 'book-psalm-for-the-wild-built', 'film-amelie']
        }
    },
    {
        id: 'music-paranoid-android',
        medium: 'music',
        title: 'Paranoid Android',
        creator: 'Radiohead (OK Computer)',
        year: 1997,
        subLabel: 'Art Rock · Parlophone',
        movement: '90s Art Rock',
        dna: { luminosity: 26, tempo: 70, warmth: 20, density: 86, reality: 62, friction: 86, texture: 74, scale: 68 },
        tags: ['anxious', 'futuristic', 'layered', 'alienation', 'electric', 'labyrinthine', 'sharp', 'modern'],
        essence: 'Four jarring movements of glitchy guitars, choral dread, and razor-edged late-modern alienation.',
        itunesQuery: 'Radiohead Paranoid Android',
        wikiTitle: 'Paranoid_Android',
        lineage: {
            roots: ['art-basquiat-skull', 'art-persistence-of-memory', 'book-neuromancer'],
            ripples: ['film-parasite', 'music-pyramid-song']
        }
    },
    {
        id: 'music-pyramid-song',
        medium: 'music',
        title: 'Pyramid Song',
        creator: 'Radiohead (Amnesiac)',
        year: 2001,
        subLabel: 'Chamber Art Rock · Parlophone',
        movement: 'Experimental Chamber Rock',
        dna: { luminosity: 22, tempo: 18, warmth: 42, density: 58, reality: 80, friction: 52, texture: 44, scale: 64 },
        tags: ['piano', 'strings', 'river', 'elegiac', 'haunting', 'dreamlike', 'timeless', 'submerged'],
        essence: 'Swaying minor-key piano chords and swooping strings drifting slowly across a submerged dream-river.',
        itunesQuery: 'Radiohead Pyramid Song',
        wikiTitle: 'Pyramid_Song',
        lineage: {
            roots: ['music-teardrop', 'book-secret-history'],
            ripples: ['film-arrival', 'book-station-eleven']
        }
    },
    {
        id: 'music-khruangbin-white-gloves',
        medium: 'music',
        title: 'White Gloves',
        creator: 'Khruangbin',
        year: 2015,
        subLabel: 'Psychedelic Soul · Late Night Tales',
        movement: 'Global Psychedelic Funk',
        dna: { luminosity: 76, tempo: 42, warmth: 80, density: 38, reality: 56, friction: 16, texture: 34, scale: 40 },
        tags: ['groove', 'reverb', 'warm', 'sunlit', 'desert', 'velvet', 'guitar', 'breezy', 'hypnotic'],
        essence: 'Sun-warmed reverb guitar and velvety bass rolling effortlessly across a golden late-afternoon horizon.',
        itunesQuery: 'Khruangbin White Gloves',
        wikiTitle: 'Khruangbin',
        lineage: {
            roots: ['art-sleeping-gypsy', 'book-one-hundred-years'],
            ripples: ['film-chef']
        }
    },
    {
        id: 'music-harder-better',
        medium: 'music',
        title: 'Digital Love',
        creator: 'Daft Punk (Discovery)',
        year: 2001,
        subLabel: 'French House · Virgin',
        movement: 'French Touch Electronic',
        dna: { luminosity: 76, tempo: 84, warmth: 74, density: 68, reality: 62, friction: 16, texture: 94, scale: 58 },
        tags: ['synth', 'glossy', 'joyful', 'electric', 'dream', 'arcade', 'kinetic', 'chrome', 'nostalgic'],
        essence: 'Sparkling synth chords, glossy robot-helmet warmth, and an ecstatic late-night dream set to four-on-the-floor pulse.',
        itunesQuery: 'Daft Punk Digital Love',
        wikiTitle: 'Digital_Love_(Daft_Punk_song)',
        lineage: {
            roots: ['book-neuromancer'],
            ripples: ['music-nightcall', 'film-mad-max-fury-road']
        }
    },
    {
        id: 'music-time-moves-slow',
        medium: 'music',
        title: 'Time Moves Slow',
        creator: 'BADBADNOTGOOD feat. Samuel T. Herring',
        year: 2016,
        subLabel: 'Neo-Soul Jazz · Innovative Leisure',
        movement: 'Modern Indie Jazz',
        dna: { luminosity: 32, tempo: 24, warmth: 66, density: 44, reality: 38, friction: 36, texture: 34, scale: 26 },
        tags: ['velvet', 'lounge', 'heartbreak', 'twilight', 'analog', 'soulful', 'slow', 'warm'],
        essence: 'Dusty tape drums and amber-lit Rhodes chords aching gently through the slow stretch after goodbye.',
        itunesQuery: 'BADBADNOTGOOD Time Moves Slow',
        wikiTitle: 'IV_(BadBadNotGood_album)',
        lineage: {
            roots: ['music-kind-of-blue', 'film-lost-in-translation'],
            ripples: ['film-past-lives']
        }
    },
    {
        id: 'music-autumn-leaves',
        medium: 'music',
        title: 'Autumn Leaves',
        creator: 'Cannonball Adderley & Miles Davis',
        year: 1958,
        subLabel: 'Hard Bop / Cool Jazz · Blue Note',
        movement: 'Classic Blue Note Jazz',
        dna: { luminosity: 44, tempo: 42, warmth: 76, density: 48, reality: 22, friction: 18, texture: 16, scale: 32 },
        tags: ['autumn', 'cafe', 'saxophone', 'amber', 'paris', 'warm', 'classic', 'swing', 'acoustic'],
        essence: 'Burnished alto saxophone and crisp brush drums strolling down a golden October boulevard at dusk.',
        itunesQuery: 'Cannonball Adderley Autumn Leaves',
        wikiTitle: 'Somethin%27_Else_(Cannonball_Adderley_album)',
        lineage: {
            roots: ['art-cafe-terrace'],
            ripples: ['book-norwegian-wood', 'book-gentleman-in-moscow']
        }
    },
    {
        id: 'music-redbone',
        medium: 'music',
        title: 'Redbone',
        creator: 'Childish Gambino',
        year: 2016,
        subLabel: 'Psychedelic Funk-Soul · Glassnote',
        movement: 'Modern Psychedelic Soul',
        dna: { luminosity: 26, tempo: 40, warmth: 42, density: 58, reality: 52, friction: 62, texture: 64, scale: 42 },
        tags: ['funk', 'paranoia', 'midnight', 'falsetto', 'glow', 'hypnotic', 'tension', 'electric'],
        essence: 'A slow-burn cosmic funk groove laced with midnight warning and electric suspicion.',
        itunesQuery: 'Childish Gambino Redbone',
        wikiTitle: 'Redbone_(song)',
        lineage: {
            roots: ['art-basquiat-skull'],
            ripples: ['film-get-out']
        }
    },
    {
        id: 'music-spiegel-im-spiegel',
        medium: 'music',
        title: 'Spiegel im Spiegel',
        creator: 'Arvo Pärt',
        year: 1978,
        subLabel: 'Minimalist Chamber · Violin & Piano',
        movement: 'Tintinnabuli / Holy Minimalism',
        dna: { luminosity: 56, tempo: 8, warmth: 68, density: 12, reality: 50, friction: 14, texture: 6, scale: 30 },
        tags: ['violin', 'piano', 'mirror', 'minimal', 'stillness', 'sacred', 'clear', 'gentle', 'pure'],
        essence: 'Pure triad bells on piano cradling a single sustained violin line—infinite reflection in complete calm.',
        itunesQuery: 'Arvo Part Spiegel im Spiegel',
        wikiTitle: 'Spiegel_im_Spiegel',
        lineage: {
            roots: ['art-pearl-earring', 'art-rothko-no-61'],
            ripples: ['film-portrait-lady-on-fire', 'book-piranesi', 'film-paterson']
        }
    },
    {
        id: 'music-sultans-or-gybe',
        medium: 'music',
        title: 'Storm (Lift Your Skinny Fists)',
        creator: 'Godspeed You! Black Emperor',
        year: 2000,
        subLabel: 'Post-Rock Orchestral · Kranky',
        movement: 'Montreal Post-Rock',
        dna: { luminosity: 36, tempo: 48, warmth: 44, density: 90, reality: 62, friction: 64, texture: 46, scale: 98 },
        tags: ['crescendo', 'strings', 'vast', 'cinematic', 'apocalyptic', 'hope', 'horizon', 'epic', 'ruins'],
        essence: 'Brass fanfares, weeping violins, and towering guitar crescendos building like weather over an empty continent.',
        itunesQuery: 'Godspeed You Black Emperor Storm',
        wikiTitle: 'Lift_Your_Skinny_Fists_Like_Antennas_to_Heaven',
        lineage: {
            roots: ['art-wanderer-sea-fog', 'music-la-mer'],
            ripples: ['book-station-eleven', 'film-stalker']
        }
    }
// =========================================================================
    // v1.6 HIGH-ENERGY, SURF/GARAGE, POP ART & CULT COMEDY ANCHORS (+12 -> 92)
    // =========================================================================
    ,{
        id: 'art-lichtenstein-whaam',
        medium: 'art',
        title: 'Whaam!',
        creator: 'Roy Lichtenstein',
        year: 1963,
        subLabel: 'Acrylic & oil on canvas · Tate Modern, London',
        movement: 'Pop Art',
        dna: { luminosity: 84, tempo: 92, warmth: 58, density: 64, reality: 54, friction: 52, texture: 62, scale: 82 },
        tags: ['pop art', 'comic', '1960s', 'kinetic', 'bold', 'cartoon', 'explosive', 'primary colors', 'camp'],
        essence: 'Giant comic-book Ben-Day dots and primary-color jet blasts frozen mid-explosion with cheeky 1960s Pop Art punch.',
        imageUrl: '',
        wikiTitle: 'Whaam!',
        museumUrl: 'https://www.tate.org.uk/art/artworks/lichtenstein-whaam-t00897',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct Tate catalog link.',
        lineage: {
            roots: ['art-hockney-bigger-splash'],
            ripples: ['film-pulp-fiction', 'music-rock-lobster', 'book-hitchhikers-guide']
        }
    },
    {
        id: 'art-keith-haring-radiant',
        medium: 'art',
        title: 'Untitled (Dancing Figures)',
        creator: 'Keith Haring',
        year: 1982,
        subLabel: 'Vinyl paint on tarpaulin · Street Pop Art',
        movement: 'Pop Art / Neo-Expressionism',
        dna: { luminosity: 88, tempo: 94, warmth: 84, density: 62, reality: 58, friction: 24, texture: 58, scale: 68 },
        tags: ['pop art', 'dancing', 'cartoon', 'party', 'joyful', 'kinetic', 'street', 'playful', 'bold'],
        essence: 'Radiating cartoon silhouettes bouncing with kinetic 1980s club pulse, bold black outlines, and electric joy.',
        imageUrl: '',
        wikiTitle: 'Keith_Haring',
        museumUrl: 'https://www.haring.com/',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted contemporary artwork — displayed as an archival gallery plaque with direct artist archive link.',
        lineage: {
            roots: ['art-lichtenstein-whaam', 'art-basquiat-skull'],
            ripples: ['music-rock-lobster', 'film-ferris-bueller']
        }
    },
    {
        id: 'art-warhol-soup-cans',
        medium: 'art',
        title: 'Campbell’s Soup Cans',
        creator: 'Andy Warhol',
        year: 1962,
        subLabel: 'Synthetic polymer paint on 32 canvases · MoMA, New York',
        movement: 'Pop Art',
        dna: { luminosity: 82, tempo: 66, warmth: 52, density: 44, reality: 42, friction: 28, texture: 78, scale: 56 },
        tags: ['pop art', '1960s', 'camp', 'ironic', 'repetition', 'americana', 'bold', 'commercial', 'deadpan'],
        essence: 'Thirty-two crisp supermarket soup cans elevated into deadpan, candy-bright 1960s Pop Art irreverence.',
        imageUrl: '',
        wikiTitle: 'Campbell%27s_Soup_Cans',
        museumUrl: 'https://www.moma.org/collection/works/79809',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct MoMA catalog link.',
        lineage: {
            roots: ['art-hockney-bigger-splash'],
            ripples: ['art-lichtenstein-whaam', 'film-pulp-fiction']
        }
    },
    {
        id: 'book-hitchhikers-guide',
        medium: 'book',
        title: 'The Hitchhiker’s Guide to the Galaxy',
        creator: 'Douglas Adams',
        year: 1979,
        subLabel: 'Comic Sci-Fi · 224 pp.',
        movement: 'Absurdist Comic Sci-Fi',
        dna: { luminosity: 80, tempo: 84, warmth: 76, density: 58, reality: 88, friction: 22, texture: 54, scale: 90 },
        tags: ['comedy', 'absurd', 'goofy', 'satire', 'sci-fi', 'playful', 'witty', 'fast', 'cult'],
        essence: 'Earth demolished for a hyperspace bypass, setting off a breathless, cheerfully absurd romp across the cosmos.',
        openLibraryIsbn: '9780345391803',
        wikiTitle: 'The_Hitchhiker%27s_Guide_to_the_Galaxy',
        lineage: {
            roots: ['art-lichtenstein-whaam'],
            ripples: ['film-shaun-of-the-dead', 'music-rock-lobster']
        }
    },
    {
        id: 'book-fear-and-loathing',
        medium: 'book',
        title: 'Fear and Loathing in Las Vegas',
        creator: 'Hunter S. Thompson',
        year: 1971,
        subLabel: 'Gonzo Satire · 204 pp.',
        movement: 'Gonzo Journalism',
        dna: { luminosity: 74, tempo: 94, warmth: 42, density: 78, reality: 76, friction: 68, texture: 46, scale: 62 },
        tags: ['gonzo', 'manic', 'frantic', 'desert', 'road trip', 'chaotic', 'satire', '1970s', 'wild'],
        essence: 'A red convertible tearing across the Mojave at full throttle in a delirious, manic explosion of American satire.',
        openLibraryIsbn: '9780679785897',
        wikiTitle: 'Fear_and_Loathing_in_Las_Vegas',
        lineage: {
            roots: ['art-warhol-soup-cans'],
            ripples: ['film-pulp-fiction', 'book-kitchen-confidential', 'music-misirlou']
        }
    },
    {
        id: 'book-slaughterhouse-five',
        medium: 'book',
        title: 'Slaughterhouse-Five',
        creator: 'Kurt Vonnegut',
        year: 1969,
        subLabel: 'Anti-War Satire · 275 pp.',
        movement: 'Postmodern Dark Comedy',
        dna: { luminosity: 58, tempo: 64, warmth: 58, density: 44, reality: 78, friction: 54, texture: 34, scale: 68 },
        tags: ['satire', 'absurd', 'dark comedy', '1960s', 'time travel', 'witty', 'humanist', 'ironic'],
        essence: 'Unstuck in time with deadpan humor, Tralfamadorians, and a sharp, disarmingly tender stare at human absurdity.',
        openLibraryIsbn: '9780385333849',
        wikiTitle: 'Slaughterhouse-Five',
        lineage: {
            roots: [],
            ripples: ['book-hitchhikers-guide', 'film-shaun-of-the-dead']
        }
    },
    {
        id: 'film-pulp-fiction',
        medium: 'film',
        title: 'Pulp Fiction',
        creator: 'Quentin Tarantino',
        year: 1994,
        subLabel: 'Cult Crime Comedy · 154 min',
        movement: '90s Postmodern Indie',
        dna: { luminosity: 68, tempo: 84, warmth: 48, density: 78, reality: 38, friction: 68, texture: 44, scale: 52 },
        tags: ['surf', 'surf rock', 'cult', 'los angeles', 'diner', 'pop culture', 'kinetic', 'campy', 'witty', '1990s'],
        essence: 'Sun-baked LA diners, surf-guitar needle drops, and rapid-fire pop-culture banter stitched into kinetic pulp cinema.',
        wikiTitle: 'Pulp_Fiction',
        tmdbQuery: 'Pulp Fiction',
        lineage: {
            roots: ['music-misirlou', 'art-lichtenstein-whaam', 'book-fear-and-loathing'],
            ripples: ['film-shaun-of-the-dead']
        }
    },
    {
        id: 'film-shaun-of-the-dead',
        medium: 'film',
        title: 'Shaun of the Dead',
        creator: 'Edgar Wright',
        year: 2004,
        subLabel: 'Kinetic Horror-Comedy · 99 min',
        movement: 'British Cult Comedy',
        dna: { luminosity: 74, tempo: 90, warmth: 78, density: 68, reality: 62, friction: 46, texture: 40, scale: 42 },
        tags: ['comedy', 'fast', 'kinetic', 'playful', 'pub', 'cult', 'goofy', 'pop', 'whip-pan'],
        essence: 'Snap-cut visual gags, pub loyalty, and vinyl records weaponized in a wildly joyful zombie rom-com.',
        wikiTitle: 'Shaun_of_the_Dead',
        tmdbQuery: 'Shaun of the Dead',
        lineage: {
            roots: ['book-hitchhikers-guide', 'film-pulp-fiction'],
            ripples: ['film-ferris-bueller']
        }
    },
    {
        id: 'film-ferris-bueller',
        medium: 'film',
        title: 'Ferris Bueller’s Day Off',
        creator: 'John Hughes',
        year: 1986,
        subLabel: 'Sunlit Teen Comedy · 103 min',
        movement: '1980s American Comedy',
        dna: { luminosity: 90, tempo: 84, warmth: 86, density: 52, reality: 28, friction: 14, texture: 42, scale: 44 },
        tags: ['comedy', 'sunlit', 'chicago', 'parade', 'joyful', 'playful', 'upbeat', 'party', 'mischief'],
        essence: 'Playing hooky across sunlit Chicago—from the Art Institute galleries to a full-blown downtown parade float.',
        wikiTitle: 'Ferris_Bueller%27s_Day_Off',
        tmdbQuery: 'Ferris Buellers Day Off',
        lineage: {
            roots: ['art-sunday-grande-jatte', 'art-keith-haring-radiant'],
            ripples: ['film-chef', 'film-amelie']
        }
    },
    {
        id: 'music-rock-lobster',
        medium: 'music',
        title: 'Rock Lobster',
        creator: 'The B-52’s',
        year: 1978,
        subLabel: 'New Wave / Surf Party · Warner Bros.',
        movement: 'Athens New Wave / Surf Camp',
        dna: { luminosity: 86, tempo: 88, warmth: 78, density: 60, reality: 72, friction: 26, texture: 46, scale: 44 },
        tags: ['surf', 'surf rock', 'party', 'novelty', 'goofy', 'campy', 'beach', 'garage', 'new wave', 'manic'],
        essence: 'Twangy surf-guitar riffs, beehive vocals, and gloriously unhinged beach-party nonsense that never stops grinning.',
        itunesQuery: 'The B-52s Rock Lobster',
        wikiTitle: 'Rock_Lobster',
        lineage: {
            roots: ['music-misirlou', 'art-lichtenstein-whaam'],
            ripples: ['art-keith-haring-radiant', 'film-shaun-of-the-dead']
        }
    },
    {
        id: 'music-misirlou',
        medium: 'music',
        title: 'Misirlou',
        creator: 'Dick Dale & His Del-Tones',
        year: 1962,
        subLabel: '1960s Surf Rock · Deltone',
        movement: 'California Surf Rock',
        dna: { luminosity: 82, tempo: 96, warmth: 56, density: 62, reality: 38, friction: 44, texture: 28, scale: 62 },
        tags: ['surf', 'surf rock', '1960s', 'guitar', 'reverb', 'frantic', 'kinetic', 'beach', 'garage', 'retro'],
        essence: 'Blistering tremolo-picked Fender reverb guitar barreling down a 1962 Pacific wave at breakneck speed.',
        itunesQuery: 'Dick Dale Misirlou',
        wikiTitle: 'Misirlou',
        lineage: {
            roots: ['art-great-wave'],
            ripples: ['film-pulp-fiction', 'music-rock-lobster', 'book-fear-and-loathing']
        }
    },
    {
        id: 'music-blitzkrieg-bop',
        medium: 'music',
        title: 'Blitzkrieg Bop',
        creator: 'Ramones',
        year: 1976,
        subLabel: 'Garage Punk Rock · Sire',
        movement: '1970s New York Punk',
        dna: { luminosity: 74, tempo: 95, warmth: 62, density: 42, reality: 22, friction: 52, texture: 28, scale: 34 },
        tags: ['punk', 'garage', 'garage rock', 'fast', 'upbeat', 'rowdy', '1970s', 'frantic', 'party', 'rock and roll'],
        essence: 'Two minutes of buzzsaw three-chord adrenaline, “Hey Ho, Let’s Go!” chants, and pure garage-rock velocity.',
        itunesQuery: 'Ramones Blitzkrieg Bop',
        wikiTitle: 'Blitzkrieg_Bop',
        lineage: {
            roots: ['music-misirlou'],
            ripples: ['film-shaun-of-the-dead', 'music-rock-lobster']
        }
    }
// =========================================================================
    // v2.0 BALANCED CULTURAL PILLARS (+28 -> 120 Total · 30 Per Medium)
    // =========================================================================
    ,{
        id: 'book-picture-of-dorian-gray',
        medium: 'book',
        title: 'The Picture of Dorian Gray',
        creator: 'Oscar Wilde',
        year: 1890,
        subLabel: 'Victorian Gothic · 254 pp.',
        movement: 'Victorian Decadence / Gothic',
        dna: { luminosity: 26, tempo: 42, warmth: 30, density: 76, reality: 62, friction: 74, texture: 18, scale: 38 },
        tags: ['victorian', 'gothic', 'obsession', 'london', 'double', 'vanity', 'mystery', 'secret', 'decadent', 'portrait'],
        essence: 'Gas-lit Victorian London, glittering epigrams, and a locked attic portrait rotting quietly with its owner’s sins.',
        openLibraryIsbn: '9780141439570',
        wikiTitle: 'The_Picture_of_Dorian_Gray',
        lineage: {
            roots: ['book-frankenstein'],
            ripples: ['book-secret-history', 'film-the-prestige', 'art-madame-x']
        }
    },
    {
        id: 'book-night-circus',
        medium: 'book',
        title: 'The Night Circus',
        creator: 'Erin Morgenstern',
        year: 2011,
        subLabel: 'Historical Fantasy · 387 pp.',
        movement: 'Contemporary Gothic Fantasy',
        dna: { luminosity: 24, tempo: 38, warmth: 58, density: 82, reality: 86, friction: 48, texture: 20, scale: 64 },
        tags: ['magic', 'magicians', 'rivalry', 'victorian', 'black and white', 'illusion', 'mystery', 'atmospheric', 'enchanted'],
        essence: 'Black-and-white tents appearing only after dark, where two rival illusionists wage a lifelong duel of impossible beauty.',
        openLibraryIsbn: '9780307744432',
        wikiTitle: 'The_Night_Circus',
        lineage: {
            roots: ['book-picture-of-dorian-gray', 'book-invisible-cities'],
            ripples: ['book-piranesi', 'film-the-prestige']
        }
    },
    {
        id: 'book-great-gatsby',
        medium: 'book',
        title: 'The Great Gatsby',
        creator: 'F. Scott Fitzgerald',
        year: 1925,
        subLabel: 'American Modernist Classic · 180 pp.',
        movement: 'Jazz Age Modernism',
        dna: { luminosity: 58, tempo: 48, warmth: 44, density: 68, reality: 32, friction: 62, texture: 22, scale: 52 },
        tags: ['glamour', 'jazz age', 'fame', 'wealth', 'longing', 'tragedy', 'new york', 'secrets', 'golden', 'ambition'],
        essence: 'Champagne-lit Long Island mansions, green harbor light, and the hollow ache behind dazzling self-invention.',
        openLibraryIsbn: '9780743273565',
        wikiTitle: 'The_Great_Gatsby',
        lineage: {
            roots: ['art-madame-x'],
            ripples: ['film-sunset-boulevard', 'film-la-la-land', 'music-video-games']
        }
    },
    {
        id: 'book-perks-of-wallflower',
        medium: 'book',
        title: 'The Perks of Being a Wallflower',
        creator: 'Stephen Chbosky',
        year: 1999,
        subLabel: 'Coming-of-Age Epistolary · 213 pp.',
        movement: 'Contemporary Coming-of-Age',
        dna: { luminosity: 44, tempo: 38, warmth: 76, density: 34, reality: 22, friction: 52, texture: 24, scale: 20 },
        tags: ['coming of age', 'high school', 'mixtape', 'friendship', 'grief', 'letters', 'youth', 'melancholy', 'tender', 'teen'],
        essence: 'Anonymous high-school letters, tunnel drives with mixtapes blasting, and learning to survive grief alongside misfit friends.',
        openLibraryIsbn: '9781451696196',
        wikiTitle: 'The_Perks_of_Being_a_Wallflower',
        lineage: {
            roots: ['book-norwegian-wood'],
            ripples: ['film-lady-bird', 'music-motion-sickness', 'art-christinas-world']
        }
    },
    {
        id: 'book-between-the-world-and-me',
        medium: 'book',
        title: 'Between the World and Me',
        creator: 'Ta-Nehisi Coates',
        year: 2015,
        subLabel: 'Epistolary Memoir · 152 pp.',
        movement: 'Contemporary American Nonfiction',
        dna: { luminosity: 32, tempo: 46, warmth: 58, density: 62, reality: 12, friction: 76, texture: 18, scale: 62 },
        tags: ['memoir', 'baltimore', 'howard', 'dc', 'history', 'reckoning', 'identity', 'fatherhood', 'lyrical', 'urgent'],
        essence: 'A fiercely lyrical letter from a father to his teenage son confronting American history, vulnerability, and hard-won clarity.',
        openLibraryIsbn: '9780812993547',
        wikiTitle: 'Between_the_World_and_Me',
        lineage: {
            roots: ['art-the-migration-series', 'book-kindred'],
            ripples: ['film-moonlight', 'music-alright', 'music-ny-state-of-mind']
        }
    },
    {
        id: 'book-daisy-jones',
        medium: 'book',
        title: 'Valley of the Dolls',
        creator: 'Jacqueline Susann',
        year: 1966,
        subLabel: 'Showbiz Melodrama · 442 pp.',
        movement: 'Mid-Century Hollywood Drama',
        dna: { luminosity: 54, tempo: 62, warmth: 42, density: 60, reality: 16, friction: 68, texture: 34, scale: 46 },
        tags: ['hollywood', 'fame', 'glamour', 'actress', 'secrets', 'ambition', 'melodrama', '1960s', 'broadway', 'tragedy'],
        essence: 'Velvet spotlights, Manhattan ambition, and the steep private price paid for mid-century stardom.',
        openLibraryIsbn: '9780802135193',
        wikiTitle: 'Valley_of_the_Dolls',
        lineage: {
            roots: ['book-great-gatsby', 'film-sunset-boulevard'],
            ripples: ['film-la-la-land', 'music-video-games']
        }
    },
    {
        id: 'book-beloved',
        medium: 'book',
        title: 'Beloved',
        creator: 'Toni Morrison',
        year: 1987,
        subLabel: 'Historical Gothic Novel · 324 pp.',
        movement: 'American Literary Modernism',
        dna: { luminosity: 26, tempo: 34, warmth: 62, density: 82, reality: 64, friction: 84, texture: 14, scale: 66 },
        tags: ['haunting', 'memory', 'history', 'grief', 'motherhood', 'lyrical', 'gothic', 'ohio', 'reckoning'],
        essence: 'A haunted Ohio farmhouse where memory refuses to stay buried, written in prose with the cadence of spirituals.',
        openLibraryIsbn: '9781400033416',
        wikiTitle: 'Beloved_(novel)',
        lineage: {
            roots: ['book-kindred', 'art-the-migration-series'],
            ripples: ['film-moonlight', 'art-kerry-james-marshall']
        }
    },
    {
        id: 'film-the-prestige',
        medium: 'film',
        title: 'The Prestige',
        creator: 'Christopher Nolan',
        year: 2006,
        subLabel: 'Victorian Mystery Thriller · 130 min',
        movement: 'Modern Prestige Mystery',
        dna: { luminosity: 24, tempo: 56, warmth: 26, density: 78, reality: 56, friction: 80, texture: 28, scale: 54 },
        tags: ['magicians', 'victorian', 'obsession', 'rivalry', 'london', 'illusion', 'twist', 'mystery', 'secret', 'stage'],
        essence: 'Gas-lit 1890s London theaters, nested diaries, and two rival magicians sacrificing everything for one impossible trick.',
        wikiTitle: 'The_Prestige_(film)',
        tmdbQuery: 'The Prestige',
        lineage: {
            roots: ['book-picture-of-dorian-gray', 'art-whistler-nocturne'],
            ripples: ['book-night-circus', 'film-shutter-island']
        }
    },
    {
        id: 'film-sunset-boulevard',
        medium: 'film',
        title: 'Sunset Boulevard',
        creator: 'Billy Wilder',
        year: 1950,
        subLabel: 'Hollywood Film Noir · 110 min',
        movement: 'Classic Hollywood Noir',
        dna: { luminosity: 22, tempo: 44, warmth: 28, density: 68, reality: 30, friction: 76, texture: 26, scale: 42 },
        tags: ['hollywood', 'fame', 'glamour', 'noir', 'actress', 'mansion', 'tragedy', 'obsession', 'classic', 'secrets'],
        essence: 'A decaying Beverly Hills mansion, razor-edged narration, and a silent-screen legend clinging fiercely to the spotlight.',
        wikiTitle: 'Sunset_Boulevard_(film)',
        tmdbQuery: 'Sunset Boulevard',
        lineage: {
            roots: ['book-great-gatsby', 'book-big-sleep'],
            ripples: ['film-la-la-land', 'music-video-games', 'art-madame-x']
        }
    },
    {
        id: 'film-la-la-land',
        medium: 'film',
        title: 'La La Land',
        creator: 'Damien Chazelle',
        year: 2016,
        subLabel: 'Romantic Musical Drama · 128 min',
        movement: 'Contemporary Cinema Musical',
        dna: { luminosity: 66, tempo: 62, warmth: 76, density: 72, reality: 52, friction: 36, texture: 30, scale: 56 },
        tags: ['hollywood', 'los angeles', 'jazz', 'glamour', 'romance', 'ambition', 'bittersweet', 'dreamers', 'twilight'],
        essence: 'Purple Griffith Park twilights, technicolor musical dreams, and the bittersweet choice between love and ambition.',
        wikiTitle: 'La_La_Land',
        tmdbQuery: 'La La Land',
        lineage: {
            roots: ['film-sunset-boulevard', 'book-great-gatsby', 'music-autumn-leaves'],
            ripples: ['film-past-lives']
        }
    },
    {
        id: 'film-lady-bird',
        medium: 'film',
        title: 'Lady Bird',
        creator: 'Greta Gerwig',
        year: 2017,
        subLabel: 'Coming-of-Age Drama · 94 min',
        movement: 'Contemporary American Indie',
        dna: { luminosity: 68, tempo: 54, warmth: 84, density: 42, reality: 14, friction: 34, texture: 20, scale: 22 },
        tags: ['coming of age', 'high school', 'sacramento', 'mother-daughter', 'youth', 'tender', 'bittersweet', 'growing up'],
        essence: 'Golden Sacramento afternoons, fierce mother-daughter arguments, and realizing you loved home only as you leave it.',
        wikiTitle: 'Lady_Bird_(film)',
        tmdbQuery: 'Lady Bird',
        lineage: {
            roots: ['book-perks-of-wallflower'],
            ripples: ['music-motion-sickness', 'art-christinas-world']
        }
    },
    {
        id: 'film-dead-poets-society',
        medium: 'film',
        title: 'Dead Poets Society',
        creator: 'Peter Weir',
        year: 1989,
        subLabel: 'Boarding-School Drama · 128 min',
        movement: 'Classic Coming-of-Age Drama',
        dna: { luminosity: 48, tempo: 38, warmth: 74, density: 50, reality: 22, friction: 56, texture: 16, scale: 34 },
        tags: ['boarding school', 'poetry', 'autumn', 'youth', 'grief', 'friendship', 'coming of age', 'rebellion', 'tender'],
        essence: 'Autumnal New England cloisters, midnight poetry caves, and the fragile collision between youthful idealism and grief.',
        wikiTitle: 'Dead_Poets_Society',
        tmdbQuery: 'Dead Poets Society',
        lineage: {
            roots: ['book-perks-of-wallflower'],
            ripples: ['book-secret-history', 'film-lady-bird']
        }
    },
    {
        id: 'film-moonlight',
        medium: 'film',
        title: 'Moonlight',
        creator: 'Barry Jenkins',
        year: 2016,
        subLabel: 'Poetic Coming-of-Age · 111 min',
        movement: 'Contemporary A24 Poetic Cinema',
        dna: { luminosity: 34, tempo: 24, warmth: 76, density: 44, reality: 26, friction: 54, texture: 22, scale: 28 },
        tags: ['miami', 'ocean', 'moonlight', 'identity', 'coming of age', 'tender', 'hip-hop', 'strings', 'intimate', 'poetic'],
        essence: 'Indigo Miami moonlight, chopped-and-screwed strings, and three quiet chapters of a boy learning who he is allowed to be.',
        wikiTitle: 'Moonlight_(2016_film)',
        tmdbQuery: 'Moonlight',
        lineage: {
            roots: ['film-in-the-mood-for-love', 'book-between-the-world-and-me'],
            ripples: ['art-kerry-james-marshall', 'music-blonde']
        }
    },
    {
        id: 'film-shutter-island',
        medium: 'film',
        title: 'Shutter Island',
        creator: 'Martin Scorsese',
        year: 2010,
        subLabel: 'Psychological Mystery Thriller · 138 min',
        movement: 'Neo-Gothic Psychological Thriller',
        dna: { luminosity: 20, tempo: 52, warmth: 24, density: 74, reality: 68, friction: 86, texture: 26, scale: 52 },
        tags: ['mystery', 'island', 'storm', 'twist', 'grief', 'psychological', '1950s', 'paranoia', 'gothic', 'detective'],
        essence: 'A hurricane-lashed 1954 island asylum where memory, guilt, and detective noir fold inward on themselves.',
        wikiTitle: 'Shutter_Island_(film)',
        tmdbQuery: 'Shutter Island',
        lineage: {
            roots: ['film-the-prestige', 'book-big-sleep'],
            ripples: ['art-the-scream']
        }
    },
    {
        id: 'music-ny-state-of-mind',
        medium: 'music',
        title: 'N.Y. State of Mind',
        creator: 'Nas (Illmatic)',
        year: 1994,
        subLabel: 'East Coast Boom-Bap · Columbia',
        movement: 'Golden Age Hip-Hop',
        dna: { luminosity: 24, tempo: 56, warmth: 38, density: 68, reality: 14, friction: 76, texture: 46, scale: 42 },
        tags: ['hip-hop', 'rap', 'boom bap', 'new york', 'piano', 'street', 'gritty', 'lyrical', 'nocturnal', 'storytelling'],
        essence: 'DJ Premier’s eerie two-bar piano chop under razor-sharp Queensbridge storytelling that never blinks.',
        itunesQuery: 'Nas N.Y. State of Mind',
        wikiTitle: 'N.Y._State_of_Mind',
        lineage: {
            roots: ['art-basquiat-skull', 'film-do-the-right-thing'],
            ripples: ['music-alright', 'book-between-the-world-and-me']
        }
    },
    {
        id: 'music-motion-sickness',
        medium: 'music',
        title: 'Motion Sickness',
        creator: 'Phoebe Bridgers',
        year: 2017,
        subLabel: 'Indie Folk Rock · Dead Oceans',
        movement: 'Contemporary Indie Singer-Songwriter',
        dna: { luminosity: 48, tempo: 56, warmth: 66, density: 42, reality: 22, friction: 52, texture: 26, scale: 22 },
        tags: ['indie', 'coming of age', 'heartbreak', 'bittersweet', 'guitar', 'youth', 'melancholy', 'honest', 'tender'],
        essence: 'Wry, devastating lyricism wrapped in driving indie guitars—turning emotional wreckage into a sing-along.',
        itunesQuery: 'Phoebe Bridgers Motion Sickness',
        wikiTitle: 'Motion_Sickness_(Phoebe_Bridgers_song)',
        lineage: {
            roots: ['music-pink-moon', 'music-between-the-bars'],
            ripples: ['film-lady-bird', 'book-perks-of-wallflower']
        }
    },
    {
        id: 'music-between-the-bars',
        medium: 'music',
        title: 'Between the Bars',
        creator: 'Elliott Smith',
        year: 1997,
        subLabel: 'Lo-Fi Acoustic Folk · Kill Rock Stars',
        movement: '90s Indie Acoustic',
        dna: { luminosity: 24, tempo: 22, warmth: 60, density: 18, reality: 24, friction: 54, texture: 10, scale: 14 },
        tags: ['acoustic', 'whisper', 'melancholy', 'grief', 'intimate', 'guitar', 'lonely', 'fragile', 'late night'],
        essence: 'Close-mic’d nylon guitar and a double-tracked whisper holding immense tenderness inside quiet sorrow.',
        itunesQuery: 'Elliott Smith Between the Bars',
        wikiTitle: 'Either/Or_(album)',
        lineage: {
            roots: ['music-pink-moon', 'book-perks-of-wallflower'],
            ripples: ['music-motion-sickness', 'film-dead-poets-society']
        }
    },
    {
        id: 'music-video-games',
        medium: 'music',
        title: 'Video Games',
        creator: 'Lana Del Rey',
        year: 2011,
        subLabel: 'Baroque Dream Pop · Interscope',
        movement: 'Cinematic Old-Hollywood Pop',
        dna: { luminosity: 38, tempo: 26, warmth: 66, density: 64, reality: 50, friction: 44, texture: 32, scale: 48 },
        tags: ['hollywood', 'glamour', 'harp', 'strings', 'nostalgia', 'fame', 'vintage', 'melancholy', 'romantic', 'cinematic'],
        essence: 'Sweeping harp arpeggios, church bells, and sepia-toned Old Hollywood glamour mourning modern devotion.',
        itunesQuery: 'Lana Del Rey Video Games',
        wikiTitle: 'Video_Games_(song)',
        lineage: {
            roots: ['film-sunset-boulevard', 'book-great-gatsby'],
            ripples: ['film-la-la-land', 'art-madame-x']
        }
    },
    {
        id: 'music-time-hans-zimmer',
        medium: 'music',
        title: 'Time (Inception)',
        creator: 'Hans Zimmer',
        year: 2010,
        subLabel: 'Minimalist Film Score · WaterTower',
        movement: 'Modern Orchestral Film Score',
        dna: { luminosity: 28, tempo: 28, warmth: 42, density: 72, reality: 62, friction: 60, texture: 44, scale: 90 },
        tags: ['piano', 'strings', 'crescendo', 'ticking', 'obsession', 'cinematic', 'mystery', 'nolan', 'dramatic', 'suspense'],
        essence: 'Four hypnotic minor chords cycling from lonely piano into a towering, clockwork wall of brass and strings.',
        itunesQuery: 'Hans Zimmer Time Inception',
        wikiTitle: 'Inception:_Music_from_the_Motion_Picture',
        lineage: {
            roots: ['music-spiegel-im-spiegel', 'film-the-prestige'],
            ripples: ['film-arrival']
        }
    },
    {
        id: 'music-solitude-billie-holiday',
        medium: 'music',
        title: 'Solitude',
        creator: 'Billie Holiday',
        year: 1952,
        subLabel: 'Torch Jazz Vocal · Clef / Verve',
        movement: 'Classic Vocal Jazz',
        dna: { luminosity: 24, tempo: 18, warmth: 62, density: 30, reality: 20, friction: 46, texture: 14, scale: 20 },
        tags: ['jazz', 'torch song', 'glamour', 'heartbreak', 'vintage', 'velvet', 'late night', 'smoke', 'intimate'],
        essence: 'Unrushed phrasing and smoky, lived-in heartbreak glowing like a single spotlight in an empty supper club.',
        itunesQuery: 'Billie Holiday Solitude',
        wikiTitle: 'Billie_Holiday',
        lineage: {
            roots: ['book-great-gatsby'],
            ripples: ['music-almost-blue', 'film-sunset-boulevard']
        }
    },
    {
        id: 'music-ex-factor',
        medium: 'music',
        title: 'Ex-Factor',
        creator: 'Lauryn Hill',
        year: 1998,
        subLabel: 'Neo-Soul Hip-Hop · Ruffhouse',
        movement: '90s Neo-Soul / Hip-Hop',
        dna: { luminosity: 34, tempo: 46, warmth: 72, density: 62, reality: 20, friction: 64, texture: 34, scale: 34 },
        tags: ['neo-soul', 'hip-hop', 'heartbreak', 'truth', 'warm', 'drums', 'vocals', '1990s', 'vulnerable', 'soul'],
        essence: 'Boom-bap drums cradling raw vocal vulnerability, turning personal reckoning into timeless soul architecture.',
        itunesQuery: 'Lauryn Hill Ex-Factor',
        wikiTitle: 'Ex-Factor',
        lineage: {
            roots: ['music-ny-state-of-mind', 'music-lovely-day'],
            ripples: ['music-blonde', 'music-alright']
        }
    },
    {
        id: 'art-madame-x',
        medium: 'art',
        title: 'Portrait of Madame X',
        creator: 'John Singer Sargent',
        year: 1884,
        subLabel: 'Oil on canvas · The Met, New York',
        movement: 'Belle Époque / Society Portraiture',
        dna: { luminosity: 32, tempo: 24, warmth: 42, density: 54, reality: 16, friction: 52, texture: 16, scale: 46 },
        tags: ['glamour', 'portrait', 'scandal', 'black gown', 'fame', 'paris', 'dramatic', 'elegance', 'high society'],
        essence: 'A razor-sharp profile in black satin against dark shadow—the portrait that electrified and scandalized Belle Époque Paris.',
        imageUrl: 'https://images.metmuseum.org/CRDImages/ad/web-large/DT1970.jpg',
        metId: 12127,
        wikiTitle: 'Portrait_of_Madame_X',
        museumUrl: 'https://www.metmuseum.org/art/collection/search/12127',
        plaqueOnly: false,
        lineage: {
            roots: ['art-calling-st-matthew'],
            ripples: ['book-great-gatsby', 'film-sunset-boulevard', 'music-video-games']
        }
    },
    {
        id: 'art-whistler-nocturne',
        medium: 'art',
        title: 'Nocturne in Black and Gold: The Falling Rocket',
        creator: 'James Abbott McNeill Whistler',
        year: 1875,
        subLabel: 'Oil on panel · Detroit Institute of Arts',
        movement: 'Tonalism / Aestheticism',
        dna: { luminosity: 16, tempo: 38, warmth: 36, density: 52, reality: 60, friction: 46, texture: 16, scale: 54 },
        tags: ['victorian', 'london', 'night', 'sparks', 'fireworks', 'nocturne', 'mist', 'illusion', 'gold', 'mystery'],
        essence: 'Golden sparks cascading through misty Victorian London darkness—half spectacle, half vanishing illusion.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Whistler-Nocturne_in_black_and_gold.jpg/800px-Whistler-Nocturne_in_black_and_gold.jpg',
        wikiTitle: 'Nocturne_in_Black_and_Gold_%E2%80%93_The_Falling_Rocket',
        museumUrl: 'https://dia.org/collection/nocturne-black-and-gold-falling-rocket-64931',
        plaqueOnly: false,
        lineage: {
            roots: ['art-wanderer-sea-fog'],
            ripples: ['film-the-prestige', 'book-night-circus', 'art-rothko-no-61']
        }
    },
    {
        id: 'art-christinas-world',
        medium: 'art',
        title: 'Christina’s World',
        creator: 'Andrew Wyeth',
        year: 1948,
        subLabel: 'Tempera on panel · MoMA, New York',
        movement: 'American Magic Realism',
        dna: { luminosity: 58, tempo: 18, warmth: 52, density: 36, reality: 30, friction: 48, texture: 14, scale: 62 },
        tags: ['field', 'longing', 'american', 'solitude', 'rural', 'melancholy', 'coming of age', 'quiet', 'house', 'grass'],
        essence: 'A solitary figure gazing across dry Maine grass toward a distant weathered farmhouse—quietly ache-filled and unforgettable.',
        imageUrl: '',
        wikiTitle: 'Christina%27s_World',
        museumUrl: 'https://www.moma.org/collection/works/78455',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct MoMA catalog link.',
        lineage: {
            roots: ['art-nighthawks'],
            ripples: ['book-perks-of-wallflower', 'film-lady-bird', 'music-motion-sickness']
        }
    },
    {
        id: 'art-the-scream',
        medium: 'art',
        title: 'The Scream',
        creator: 'Edvard Munch',
        year: 1893,
        subLabel: 'Oil, tempera & pastel on cardboard · National Museum, Oslo',
        movement: 'Expressionism / Symbolism',
        dna: { luminosity: 30, tempo: 72, warmth: 24, density: 62, reality: 72, friction: 94, texture: 18, scale: 66 },
        tags: ['anxiety', 'dread', 'expressionism', 'bridge', 'crimson sky', 'psychological', 'unsettling', 'iconic'],
        essence: 'Swirling blood-orange sky and a solitary figure clutching their ears as raw existential dread ripples through the fjord.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg/800px-Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg',
        wikiTitle: 'The_Scream',
        museumUrl: 'https://www.nasjonalmuseet.no/en/collection/object/NG.M.00939',
        plaqueOnly: false,
        lineage: {
            roots: ['art-saturn-devouring', 'art-starry-night'],
            ripples: ['film-shutter-island', 'music-paranoid-android']
        }
    },
    {
        id: 'art-night-watch',
        medium: 'art',
        title: 'The Night Watch',
        creator: 'Rembrandt van Rijn',
        year: 1642,
        subLabel: 'Oil on canvas · Rijksmuseum, Amsterdam',
        movement: 'Dutch Golden Age Baroque',
        dna: { luminosity: 24, tempo: 60, warmth: 44, density: 86, reality: 18, friction: 58, texture: 16, scale: 88 },
        tags: ['baroque', 'chiaroscuro', 'shadow', 'theater', 'drama', 'golden light', 'crowd', 'mystery', 'masterpiece'],
        essence: 'A monumental militia company stepping straight out of gilded shadow into theatrical chiaroscuro motion.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/960px-The_Night_Watch_-_HD.jpg',
        wikiTitle: 'The_Night_Watch',
        museumUrl: 'https://www.rijksmuseum.nl/en/collection/SK-C-5',
        plaqueOnly: false,
        lineage: {
            roots: ['art-calling-st-matthew'],
            ripples: ['film-godfather', 'film-the-prestige', 'art-whistler-nocturne']
        }
    },
    {
        id: 'art-son-of-man',
        medium: 'art',
        title: 'The Son of Man',
        creator: 'René Magritte',
        year: 1964,
        subLabel: 'Oil on canvas · Private Collection',
        movement: 'Belgian Surrealism',
        dna: { luminosity: 58, tempo: 24, warmth: 30, density: 36, reality: 88, friction: 52, texture: 24, scale: 42 },
        tags: ['surrealism', 'illusion', 'bowler hat', 'mystery', 'hidden face', 'apple', 'sea', 'deception', 'uncanny'],
        essence: 'A bowler-hatted silhouette before a calm overcast sea, his face hidden cleanly behind a hovering green apple.',
        imageUrl: '',
        wikiTitle: 'The_Son_of_Man',
        museumUrl: 'https://en.wikipedia.org/wiki/The_Son_of_Man',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted post-1930 artwork — displayed as an archival gallery plaque with direct reference link.',
        lineage: {
            roots: ['art-persistence-of-memory'],
            ripples: ['film-the-prestige', 'book-invisible-cities']
        }
    },
    {
        id: 'art-kerry-james-marshall',
        medium: 'art',
        title: 'Past Times',
        creator: 'Kerry James Marshall',
        year: 1997,
        subLabel: 'Acrylic & collage on unstretched canvas · Contemporary',
        movement: 'Contemporary Figurative Narrative',
        dna: { luminosity: 74, tempo: 46, warmth: 76, density: 82, reality: 38, friction: 44, texture: 30, scale: 86 },
        tags: ['chicago', 'park', 'leisure', 'history', 'narrative', 'black joy', 'mural', 'music', 'american', 'community'],
        essence: 'A sweeping sunlit lakeside pastoral reimagining American leisure, lyric snippets, and monumental Black presence.',
        imageUrl: '',
        wikiTitle: 'Past_Times',
        museumUrl: 'https://en.wikipedia.org/wiki/Past_Times',
        plaqueOnly: true,
        plaqueNote: 'Copyrighted contemporary artwork — displayed as an archival gallery plaque with direct reference link.',
        lineage: {
            roots: ['art-sunday-grande-jatte', 'art-the-migration-series'],
            ripples: ['film-moonlight', 'book-between-the-world-and-me']
        }
    }
];

export const ANCHOR_BY_ID = new Map(ANCHOR_WORKS.map(w => [w.id, w]));
