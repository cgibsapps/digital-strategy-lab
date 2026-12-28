export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const CONTINENTS = [
    { id: 'all', label: 'All 6 Continents (36)' },
    { id: 'North America', label: 'North America (6)' },
    { id: 'South America', label: 'South America (6)' },
    { id: 'Europe', label: 'Europe (6)' },
    { id: 'Africa', label: 'Africa (6)' },
    { id: 'Asia', label: 'Asia (6)' },
    { id: 'Oceania', label: 'Oceania (6)' }
];

// Each destination includes 12 monthly avg daytime highs (°F), rain chance index (0-100), crowd index (0-100), and relative hotel price index (50-100)
export const DESTINATIONS = [
    // === NORTH AMERICA (6: 2 Iconic + 4 Niche) ===
    {
        id: 'canyonlands-ut', name: 'Canyonlands National Park, Utah', continent: 'North America', tier: 'niche',
        lat: 38.3269, lng: -109.8783,
        blurb: 'Hands down the best national park in Utah and a massive upgrade over overcrowded Zion. Peak magic hits in October and November with crisp air and wide open canyon rims.',
        tempF: [42, 49, 60, 68, 79, 91, 96, 93, 84, 70, 55, 43],
        rain: [16, 15, 18, 18, 16, 10, 14, 18, 16, 16, 14, 15],
        crowd: [18, 20, 48, 65, 72, 62, 54, 52, 64, 48, 28, 16],
        price: [54, 56, 72, 80, 82, 74, 68, 68, 78, 66, 56, 52]
    },
    {
        id: 'vienna-at', name: 'Vienna, Austria', continent: 'Europe', tier: 'classic',
        lat: 48.2082, lng: 16.3738,
        blurb: 'Magical height restricted, mixed use city packed with grand architecture, smooth transit, and endless world class museums where walking anywhere feels smooth.',
        tempF: [38, 42, 51, 61, 70, 76, 80, 79, 70, 59, 47, 40],
        rain: [26, 24, 28, 30, 36, 38, 36, 34, 30, 28, 30, 28],
        crowd: [45, 44, 58, 70, 78, 84, 88, 86, 76, 68, 56, 88],
        price: [58, 56, 66, 74, 80, 84, 86, 84, 78, 72, 64, 88]
    },
    {
        id: 'nyc', name: 'New York City, USA', continent: 'North America', tier: 'classic',
        lat: 40.7128, lng: -74.0060,
        blurb: 'World-class museums, neighborhood food, and Broadway, far calmer in crisp late spring and autumn.',
        tempF: [39, 42, 50, 62, 72, 80, 85, 84, 76, 65, 54, 44],
        rain: [32, 30, 36, 36, 38, 36, 34, 34, 30, 28, 30, 32],
        crowd: [52, 48, 64, 78, 86, 92, 95, 93, 88, 85, 82, 98],
        price: [60, 58, 72, 82, 88, 92, 90, 88, 94, 92, 86, 100]
    },
    {
        id: 'oaxaca', name: 'Oaxaca City, Mexico', continent: 'North America', tier: 'niche',
        lat: 17.0732, lng: -96.7266,
        blurb: 'Mole, mezcal, Zapotec ruins, and colorful colonial courtyards, skip peak Day of the Dead surge for quiet sunny weeks.',
        tempF: [77, 81, 86, 88, 86, 81, 80, 80, 78, 79, 79, 77],
        rain: [5, 6, 10, 20, 42, 68, 62, 60, 72, 34, 12, 6],
        crowd: [68, 64, 70, 72, 52, 46, 86, 54, 48, 92, 95, 84],
        price: [72, 68, 72, 74, 58, 54, 88, 58, 55, 96, 100, 86]
    },
    {
        id: 'quebec-city', name: 'Québec City, Canada', continent: 'North America', tier: 'niche',
        lat: 46.8139, lng: -71.2080,
        blurb: 'Cobblestone walled old town with European cafe energy, early autumn foliage and late spring dodge cruise crowds.',
        tempF: [19, 23, 34, 48, 63, 72, 77, 75, 66, 52, 38, 25],
        rain: [40, 34, 34, 36, 40, 42, 42, 40, 38, 38, 40, 42],
        crowd: [56, 74, 42, 38, 58, 78, 95, 96, 82, 76, 40, 78],
        price: [62, 76, 54, 52, 66, 82, 98, 100, 86, 80, 52, 84]
    },
    {
        id: 'santa-fe', name: 'Santa Fe, New Mexico', continent: 'North America', tier: 'niche',
        lat: 35.6870, lng: -105.9378,
        blurb: 'High-desert adobe art galleries, green chile, and Sangre de Cristo mountain hikes with 300+ sunny days.',
        tempF: [43, 48, 56, 64, 73, 83, 86, 83, 77, 66, 53, 43],
        rain: [12, 12, 14, 14, 18, 18, 34, 36, 22, 16, 12, 12],
        crowd: [46, 48, 58, 62, 72, 84, 92, 95, 82, 88, 52, 66],
        price: [58, 60, 66, 68, 76, 86, 94, 98, 86, 92, 60, 72]
    },
    {
        id: 'banff', name: 'Banff & Canmore, Canada', continent: 'North America', tier: 'classic',
        lat: 51.1784, lng: -115.5708,
        blurb: 'Glacier-fed turquoise lakes and dramatic Rockies peaks, June and late September skip gridlocked parking lots.',
        tempF: [25, 31, 39, 48, 58, 65, 72, 70, 61, 48, 32, 24],
        rain: [24, 20, 22, 26, 36, 44, 34, 34, 28, 22, 24, 24],
        crowd: [64, 66, 62, 42, 56, 78, 98, 100, 76, 48, 44, 78],
        price: [70, 72, 68, 52, 64, 84, 100, 100, 82, 56, 54, 86]
    },
    {
        id: 'st-johns', name: 'St. John\'s, Newfoundland', continent: 'North America', tier: 'niche',
        lat: 47.5615, lng: -52.7126,
        blurb: 'Candy-colored rowhouses, puffin colonies, drifting spring icebergs, and lively Irish-rooted pub music.',
        tempF: [30, 30, 35, 43, 52, 61, 69, 69, 62, 51, 42, 34],
        rain: [50, 46, 46, 44, 40, 38, 34, 36, 40, 48, 50, 52],
        crowd: [26, 24, 28, 32, 54, 74, 90, 92, 68, 42, 28, 30],
        price: [50, 50, 52, 54, 64, 80, 96, 98, 76, 56, 50, 52]
    },

    // === SOUTH AMERICA (6: 2 Iconic + 4 Niche) ===
    {
        id: 'buenos-aires', name: 'Buenos Aires, Argentina', continent: 'South America', tier: 'classic',
        lat: -34.6037, lng: -58.3816,
        blurb: 'Grand European boulevards, steakhouse culture, and jacaranda blooms, October/November and April shine.',
        tempF: [85, 83, 79, 72, 65, 59, 58, 62, 66, 72, 78, 83],
        rain: [34, 34, 36, 34, 28, 24, 24, 24, 26, 36, 36, 36],
        crowd: [86, 84, 78, 66, 56, 52, 68, 58, 64, 76, 84, 90],
        price: [86, 84, 78, 68, 60, 56, 70, 62, 66, 78, 86, 92]
    },
    {
        id: 'cusco', name: 'Cusco & Sacred Valley, Peru', continent: 'South America', tier: 'classic',
        lat: -13.5319, lng: -71.9675,
        blurb: 'Incan stone alleys and Andean trails, April/May and October bring lush green valleys with far smaller crowds.',
        tempF: [66, 66, 67, 68, 68, 67, 67, 69, 69, 70, 70, 68],
        rain: [74, 70, 62, 32, 12, 6, 6, 10, 22, 36, 48, 68],
        crowd: [54, 48, 52, 66, 78, 96, 98, 94, 80, 72, 62, 68],
        price: [60, 56, 58, 70, 80, 98, 100, 94, 82, 74, 66, 72]
    },
    {
        id: 'valparaiso', name: 'Valparaíso, Chile', continent: 'South America', tier: 'niche',
        lat: -33.0472, lng: -71.6127,
        blurb: 'Steep funicular hillsides covered in street art, Pacific seafood, and nearby Casablanca wine valleys.',
        tempF: [72, 72, 70, 66, 62, 59, 58, 59, 61, 64, 67, 70],
        rain: [4, 4, 6, 12, 26, 36, 34, 26, 16, 10, 6, 4],
        crowd: [88, 92, 68, 54, 44, 40, 48, 44, 58, 62, 72, 86],
        price: [90, 94, 70, 58, 50, 48, 54, 50, 62, 66, 74, 88]
    },
    {
        id: 'medellin', name: 'Medellín, Colombia', continent: 'South America', tier: 'niche',
        lat: 6.2442, lng: -75.5812,
        blurb: 'City of Eternal Spring tucked in an Andean valley with cable cars, specialty coffee, and leafy cafes.',
        tempF: [81, 82, 82, 81, 81, 82, 82, 82, 81, 80, 80, 80],
        rain: [26, 30, 46, 60, 64, 48, 40, 46, 56, 68, 56, 36],
        crowd: [84, 78, 72, 62, 58, 66, 74, 92, 60, 58, 66, 94],
        price: [84, 78, 72, 64, 60, 68, 76, 94, 62, 60, 68, 96]
    },
    {
        id: 'cuenca', name: 'Cuenca, Ecuador', continent: 'South America', tier: 'niche',
        lat: -2.9001, lng: -79.0059,
        blurb: 'Walkable UNESCO riverfront town in the Andes with blue-domed cathedrals, artisan markets, and Cajas National Park.',
        tempF: [69, 69, 69, 68, 67, 65, 64, 66, 68, 69, 70, 70],
        rain: [44, 50, 58, 60, 44, 28, 22, 22, 32, 46, 44, 44],
        crowd: [54, 62, 52, 50, 46, 58, 64, 62, 50, 52, 74, 68],
        price: [56, 62, 54, 52, 50, 60, 64, 62, 52, 54, 74, 68]
    },
    {
        id: 'salta', name: 'Salta & Cafayate, Argentina', continent: 'South America', tier: 'niche',
        lat: -24.7821, lng: -65.4232,
        blurb: 'Red-rock canyons, high-altitude Torrontés vineyards, empanadas, and folk music far from Patagonia crowds.',
        tempF: [81, 79, 76, 71, 67, 64, 65, 70, 74, 79, 81, 82],
        rain: [62, 58, 44, 18, 8, 4, 4, 4, 8, 18, 34, 52],
        crowd: [56, 54, 52, 64, 56, 52, 82, 64, 60, 66, 60, 58],
        price: [58, 56, 54, 66, 58, 54, 84, 66, 62, 68, 62, 60]
    },

    // === EUROPE (6: 2 Iconic + 4 Niche) ===
    {
        id: 'lisbon', name: 'Lisbon, Portugal', continent: 'Europe', tier: 'classic',
        lat: 38.7223, lng: -9.1393,
        blurb: 'Tiled hillsides, Atlantic light, and pastel de nata, April/May and October dodge peak summer tram queues.',
        tempF: [59, 61, 65, 68, 72, 78, 82, 83, 79, 73, 65, 60],
        rain: [38, 34, 28, 26, 20, 8, 4, 4, 14, 30, 38, 40],
        crowd: [46, 48, 64, 76, 82, 92, 98, 100, 88, 74, 52, 58],
        price: [54, 56, 68, 78, 84, 94, 98, 100, 88, 76, 58, 64]
    },
    {
        id: 'rome', name: 'Rome, Italy', continent: 'Europe', tier: 'classic',
        lat: 41.9028, lng: 12.4964,
        blurb: 'Ancient ruins and neighborhood trattorias, skip blistering July crowds for golden October or crisp March.',
        tempF: [54, 56, 61, 66, 74, 82, 88, 88, 80, 72, 62, 55],
        rain: [34, 32, 30, 30, 24, 14, 8, 10, 24, 34, 40, 36],
        crowd: [48, 50, 68, 84, 90, 96, 100, 94, 90, 80, 56, 66],
        price: [56, 58, 72, 86, 92, 98, 100, 92, 92, 82, 62, 72]
    },
    {
        id: 'ljubljana', name: 'Ljubljana, Slovenia', continent: 'Europe', tier: 'niche',
        lat: 46.0569, lng: 14.5058,
        blurb: 'Car-free riverside cafes, emerald hills, and easy day trips to Lake Bled without Prague or Venice crowds.',
        tempF: [38, 43, 52, 61, 70, 77, 81, 80, 71, 60, 48, 39],
        rain: [32, 30, 34, 38, 42, 42, 38, 38, 40, 42, 40, 34],
        crowd: [32, 30, 40, 52, 64, 78, 88, 90, 68, 48, 34, 54],
        price: [50, 50, 54, 62, 70, 82, 92, 94, 72, 58, 50, 64]
    },
    {
        id: 'kotor', name: 'Kotor, Montenegro', continent: 'Europe', tier: 'niche',
        lat: 42.4247, lng: 18.7712,
        blurb: 'Dramatic fjord-like Adriatic bay framed by Venetian walls, May and late September beat August cruise ships.',
        tempF: [53, 55, 60, 67, 75, 83, 89, 89, 81, 72, 62, 55],
        rain: [44, 42, 38, 34, 24, 16, 10, 12, 26, 38, 48, 48],
        crowd: [24, 24, 34, 48, 64, 82, 96, 100, 72, 44, 28, 26],
        price: [48, 48, 52, 60, 72, 86, 98, 100, 76, 56, 48, 48]
    },
    {
        id: 'ghent', name: 'Ghent, Belgium', continent: 'Europe', tier: 'niche',
        lat: 51.0543, lng: 3.7174,
        blurb: 'Medieval canals, lively university energy, craft beer, and castles, all the charm of Bruges with half the tourists.',
        tempF: [43, 45, 51, 58, 65, 70, 74, 73, 67, 59, 50, 44],
        rain: [40, 36, 36, 32, 34, 36, 36, 36, 36, 38, 42, 42],
        crowd: [34, 36, 48, 62, 70, 76, 86, 84, 68, 56, 42, 64],
        price: [52, 54, 60, 68, 74, 78, 86, 84, 72, 64, 56, 70]
    },
    {
        id: 'tbilisi', name: 'Tbilisi, Georgia', continent: 'Europe', tier: 'niche',
        lat: 41.7151, lng: 44.8271,
        blurb: 'Sulfur baths, 8,000-year wine tradition, carved wooden balconies, and mountain escapes at friendly prices.',
        tempF: [44, 47, 55, 65, 74, 82, 88, 88, 79, 68, 56, 47],
        rain: [16, 18, 22, 32, 42, 34, 22, 20, 22, 24, 20, 16],
        crowd: [34, 32, 42, 56, 68, 76, 82, 84, 76, 66, 44, 42],
        price: [48, 48, 52, 60, 68, 76, 82, 84, 74, 66, 52, 52]
    },

    // === AFRICA (6: 2 Iconic + 4 Niche) ===
    {
        id: 'cape-town', name: 'Cape Town, South Africa', continent: 'Africa', tier: 'classic',
        lat: -33.9249, lng: 18.4241,
        blurb: 'Table Mountain hikes, Cape Winelands, and coastal penguins, March/April and November deliver warm sun and lower rates.',
        tempF: [79, 80, 78, 73, 68, 64, 63, 64, 67, 71, 74, 77],
        rain: [10, 10, 12, 22, 36, 46, 44, 42, 28, 18, 14, 12],
        crowd: [94, 92, 78, 66, 48, 40, 42, 44, 54, 68, 80, 98],
        price: [96, 94, 78, 66, 52, 48, 48, 50, 58, 70, 82, 100]
    },
    {
        id: 'marrakech', name: 'Marrakech, Morocco', continent: 'Africa', tier: 'classic',
        lat: 31.6295, lng: -7.9811,
        blurb: 'Lantern-lit riads, spice souks, and Atlas Mountain day trips, spring and autumn dodge 100°F summer heat.',
        tempF: [65, 69, 74, 78, 84, 92, 99, 98, 91, 82, 73, 67],
        rain: [16, 16, 16, 14, 10, 4, 2, 4, 8, 12, 16, 16],
        crowd: [64, 68, 82, 90, 84, 64, 56, 58, 74, 88, 76, 82],
        price: [66, 70, 82, 90, 84, 66, 58, 60, 74, 88, 76, 86]
    },
    {
        id: 'essaouira', name: 'Essaouira, Morocco', continent: 'Africa', tier: 'niche',
        lat: 31.5085, lng: -9.7595,
        blurb: 'Breezy blue-and-white Atlantic surf port with grilled seafood, art galleries, and relaxed medina lanes.',
        tempF: [65, 66, 68, 69, 71, 73, 74, 75, 74, 73, 69, 66],
        rain: [18, 16, 14, 12, 6, 2, 2, 2, 6, 12, 18, 18],
        crowd: [44, 46, 54, 62, 60, 68, 84, 88, 64, 58, 48, 54],
        price: [50, 52, 58, 64, 62, 70, 84, 88, 64, 60, 52, 58]
    },
    {
        id: 'kigali', name: 'Kigali, Rwanda', continent: 'Africa', tier: 'niche',
        lat: -1.9441, lng: 30.0619,
        blurb: 'Clean hillside capital with booming specialty coffee shops, contemporary art, and gateway to Volcanoes National Park.',
        tempF: [80, 81, 80, 78, 78, 79, 80, 82, 82, 80, 78, 79],
        rain: [34, 42, 52, 64, 44, 14, 10, 18, 36, 48, 54, 42],
        crowd: [56, 54, 44, 38, 42, 72, 82, 84, 68, 52, 44, 64],
        price: [60, 58, 50, 48, 50, 76, 86, 88, 72, 58, 52, 68]
    },
    {
        id: 'swakopmund', name: 'Swakopmund, Namibia', continent: 'Africa', tier: 'niche',
        lat: -22.6784, lng: 14.5258,
        blurb: 'Where towering golden Namib desert dunes plunge straight into the cool Atlantic, surreal landscapes and zero mega-crowds.',
        tempF: [72, 73, 73, 71, 70, 68, 66, 65, 65, 67, 69, 71],
        rain: [4, 6, 6, 2, 2, 2, 2, 2, 2, 2, 2, 4],
        crowd: [64, 52, 50, 56, 58, 60, 74, 78, 72, 68, 58, 80],
        price: [66, 54, 52, 58, 60, 62, 76, 80, 74, 70, 60, 82]
    },
    {
        id: 'stone-town', name: 'Stone Town, Zanzibar', continent: 'Africa', tier: 'niche',
        lat: -6.1659, lng: 39.1990,
        blurb: 'Carved wooden doors, spice farms, turquoise Indian Ocean reefs, and vibrant sunset night markets.',
        tempF: [89, 90, 89, 86, 84, 83, 82, 83, 85, 86, 87, 88],
        rain: [24, 22, 44, 72, 56, 20, 14, 14, 16, 28, 46, 36],
        crowd: [82, 80, 58, 36, 38, 64, 84, 86, 72, 64, 54, 86],
        price: [84, 82, 60, 46, 48, 68, 86, 88, 74, 66, 58, 88]
    },

    // === ASIA (6: 2 Iconic + 4 Niche) ===
    {
        id: 'kyoto', name: 'Kyoto, Japan', continent: 'Asia', tier: 'classic',
        lat: 35.0116, lng: 135.7681,
        blurb: 'Cedar temples and lantern alleys, late May and early December deliver crisp calm right outside cherry-blossom peaks.',
        tempF: [48, 50, 57, 68, 76, 82, 89, 91, 84, 73, 62, 52],
        rain: [22, 24, 34, 34, 38, 54, 50, 36, 42, 30, 24, 20],
        crowd: [56, 58, 86, 100, 76, 62, 72, 74, 66, 82, 98, 64],
        price: [60, 62, 88, 100, 76, 64, 72, 74, 68, 84, 98, 66]
    },
    {
        id: 'bangkok', name: 'Bangkok, Thailand', continent: 'Asia', tier: 'classic',
        lat: 13.7563, lng: 100.5018,
        blurb: 'River ferries, gilded shrines, and legendary street food, November and February balance comfortable warmth and dry skies.',
        tempF: [90, 92, 94, 96, 94, 92, 91, 91, 90, 90, 89, 89],
        rain: [6, 10, 16, 26, 52, 50, 52, 56, 70, 62, 24, 8],
        crowd: [92, 88, 78, 74, 58, 56, 62, 64, 54, 66, 84, 96],
        price: [92, 88, 76, 72, 58, 56, 62, 64, 54, 66, 84, 98]
    },
    {
        id: 'kanazawa', name: 'Kanazawa, Japan', continent: 'Asia', tier: 'niche',
        lat: 36.5613, lng: 136.6562,
        blurb: 'Preserved samurai and geisha districts, one of Japan\'s top 3 gardens, and coastal seafood without Kyoto\'s tour buses.',
        tempF: [44, 46, 53, 64, 73, 79, 86, 89, 81, 70, 59, 49],
        rain: [64, 52, 44, 36, 34, 46, 48, 38, 46, 40, 54, 66],
        crowd: [40, 38, 54, 76, 64, 50, 58, 62, 52, 64, 74, 46],
        price: [52, 50, 60, 78, 66, 56, 62, 66, 58, 68, 76, 54]
    },
    {
        id: 'hoi-an', name: 'Hội An, Vietnam', continent: 'Asia', tier: 'niche',
        lat: 15.8801, lng: 108.3380,
        blurb: 'Yellow-walled riverside trading town lit by silk lanterns, nearby beaches, and custom tailors.',
        tempF: [76, 79, 83, 88, 92, 94, 94, 93, 88, 83, 79, 76],
        rain: [28, 16, 12, 14, 24, 26, 22, 30, 56, 74, 68, 48],
        crowd: [78, 84, 76, 72, 62, 64, 70, 68, 52, 44, 52, 74],
        price: [78, 84, 74, 70, 62, 64, 68, 66, 54, 48, 54, 74]
    },
    {
        id: 'busan', name: 'Busan, South Korea', continent: 'Asia', tier: 'niche',
        lat: 35.1796, lng: 129.0756,
        blurb: 'Coastal cliffs, pastel hillside villages, Jagalchi seafood market, and vibrant cafes with a relaxed seaside pace.',
        tempF: [46, 50, 57, 65, 72, 77, 83, 86, 80, 72, 61, 50],
        rain: [16, 18, 28, 36, 38, 48, 58, 48, 38, 20, 18, 14],
        crowd: [46, 44, 58, 74, 68, 62, 82, 88, 66, 76, 54, 50],
        price: [54, 52, 62, 76, 70, 64, 84, 90, 68, 78, 58, 56]
    },
    {
        id: 'luang-prabang', name: 'Luang Prabang, Laos', continent: 'Asia', tier: 'niche',
        lat: 19.8833, lng: 102.1347,
        blurb: 'Mekong riverfront peninsula of golden monasteries, turquoise waterfalls, and unhurried French-Lao bakeries.',
        tempF: [81, 86, 91, 94, 92, 90, 88, 88, 89, 87, 84, 80],
        rain: [6, 8, 14, 30, 52, 58, 64, 70, 54, 32, 12, 8],
        crowd: [82, 78, 64, 56, 40, 36, 42, 44, 38, 58, 78, 86],
        price: [82, 78, 64, 56, 46, 44, 48, 50, 46, 60, 78, 86]
    },

    // === OCEANIA (6: 2 Iconic + 4 Niche) ===
    {
        id: 'sydney', name: 'Sydney, Australia', continent: 'Oceania', tier: 'classic',
        lat: -33.8688, lng: 151.2093,
        blurb: 'Harbor ferries, cliffside ocean walks, and specialty coffee, March/April and October/November hit warm perfection.',
        tempF: [79, 79, 77, 73, 68, 63, 62, 65, 69, 72, 75, 78],
        rain: [34, 38, 40, 36, 32, 36, 26, 24, 24, 26, 30, 30],
        crowd: [92, 86, 76, 70, 56, 52, 54, 56, 64, 74, 82, 96],
        price: [94, 88, 78, 72, 58, 56, 56, 58, 66, 76, 84, 100]
    },
    {
        id: 'queenstown', name: 'Queenstown, New Zealand', continent: 'Oceania', tier: 'classic',
        lat: -45.0312, lng: 168.6626,
        blurb: 'Alpine lake framed by the Remarkables, April autumn foliage and November spring skip both ski and summer surges.',
        tempF: [72, 71, 66, 59, 52, 46, 46, 50, 55, 60, 65, 69],
        rain: [30, 26, 28, 28, 30, 30, 26, 28, 30, 32, 30, 32],
        crowd: [94, 90, 74, 62, 46, 62, 86, 84, 64, 58, 68, 92],
        price: [96, 92, 76, 64, 52, 66, 88, 86, 66, 62, 70, 96]
    },
    {
        id: 'hobart', name: 'Hobart, Tasmania (Australia)', continent: 'Oceania', tier: 'niche',
        lat: -42.8821, lng: 147.3272,
        blurb: 'Wild coastal parks, Saturday Salamanca Market, world-famous MONA art museum, and crisp cool-climate wines.',
        tempF: [71, 71, 68, 63, 58, 54, 53, 55, 59, 62, 65, 68],
        rain: [24, 22, 24, 26, 26, 28, 28, 28, 28, 30, 28, 26],
        crowd: [84, 78, 66, 56, 42, 64, 40, 40, 48, 58, 68, 86],
        price: [86, 80, 68, 58, 48, 68, 46, 46, 54, 62, 70, 88]
    },
    {
        id: 'adelaide', name: 'Adelaide, Australia', continent: 'Oceania', tier: 'niche',
        lat: -34.9285, lng: 138.6007,
        blurb: 'Easy-going parklands city minutes from Barossa Valley wineries, Kangaroo Island wildlife, and calm beaches.',
        tempF: [85, 85, 79, 72, 66, 61, 59, 62, 66, 72, 77, 81],
        rain: [10, 10, 14, 22, 32, 38, 40, 36, 30, 22, 16, 14],
        crowd: [72, 84, 92, 66, 52, 44, 42, 44, 54, 64, 68, 76],
        price: [74, 86, 94, 68, 54, 48, 46, 48, 56, 66, 70, 78]
    },
    {
        id: 'nelson', name: 'Nelson, New Zealand', continent: 'Oceania', tier: 'niche',
        lat: -41.2706, lng: 173.2840,
        blurb: 'Sunniest corner of New Zealand, gateway to Abel Tasman coastal kayaking, craft breweries, and studio artisans.',
        tempF: [72, 72, 69, 64, 59, 55, 54, 55, 59, 62, 66, 70],
        rain: [26, 24, 26, 28, 30, 32, 30, 32, 30, 30, 28, 28],
        crowd: [88, 84, 68, 54, 38, 32, 32, 34, 42, 54, 66, 84],
        price: [90, 86, 70, 56, 46, 44, 44, 44, 48, 58, 68, 86]
    },
    {
        id: 'nadi-fiji', name: 'Savusavu & Fiji Outer Islands', continent: 'Oceania', tier: 'niche',
        lat: -16.7789, lng: 179.3333,
        blurb: 'Lush volcanic bays, coral reefs, and warm village hospitality, May and October dodge cyclone rains and winter surges.',
        tempF: [87, 88, 87, 86, 84, 83, 82, 82, 83, 84, 86, 87],
        rain: [64, 64, 66, 50, 32, 22, 18, 20, 24, 34, 48, 58],
        crowd: [64, 52, 48, 58, 64, 78, 92, 90, 82, 72, 62, 84],
        price: [66, 56, 52, 62, 68, 80, 94, 92, 84, 74, 64, 86]
    }
];
