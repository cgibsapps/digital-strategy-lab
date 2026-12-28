export const DURATIONS = [
    { id: 10, label: '10 Minutes' },
    { id: 20, label: '20 Minutes' },
    { id: 45, label: '45 Minutes' }
];

export const WEATHERS = [
    { id: 'sunny', label: 'Sunny / Mild' },
    { id: 'rainy', label: 'Rainy' },
    { id: 'freezing', label: 'Freezing' }
];

export const ENERGIES = [
    { id: 'low', label: 'Low / Reset' },
    { id: 'curious', label: 'Curious / Wandering' },
    { id: 'active', label: 'Active / Moving' }
];

export const SIDE_QUESTS = [
    {
        id: 'bat-eared-foxes-walk',
        title: 'Walk to See the Bat Eared Foxes With Climate Fiction',
        minutes: 45,
        weather: 'sunny',
        energy: 'curious',
        mission: 'Leave your phone tucked away for 90 minutes, bring a climate fiction book (or The Overstory), and take a long walk to the zoo or nearest green trail to visit the bat eared foxes or local wildlife.',
        bonusRule: 'Take the Rock Creek trail stretch near the Omni if you are in DC and enjoy how quiet the world feels away from car traffic.',
        trivia: 'Bat eared foxes have oversized ears packed with blood vessels that both radiate desert heat and let them hear termites underground.'
    },
    {
        id: 'mlk-rooftop-stranger',
        title: 'Visit a Public Library Rooftop & Talk to One Stranger',
        minutes: 45,
        weather: 'rainy',
        energy: 'curious',
        mission: 'Head to a public third place like the MLK Library rooftop during an event or a massive free museum gallery with huge landscape paintings, and say hello to one person you do not know yet.',
        bonusRule: 'Notice how living close enough to strangers to make a random friend makes a big city feel small in the best way.',
        trivia: 'Sociologist Ray Oldenburg coined the term third place for free or low cost public hangouts outside home and work that glue neighborhoods together.'
    },
    {
        id: 'three-native-trees',
        title: 'Spot Three Different Street Trees on Your Block',
        minutes: 20,
        weather: 'sunny',
        energy: 'curious',
        mission: 'Walk a slow loop around two blocks without checking your phone and look closely at the bark and leaf shapes of three different trees (oak, maple, sycamore, or magnolia). Bonus: notice which side of the street feels noticeably cooler.',
        bonusRule: 'Leave podcasts off until you are back at your front door.',
        trivia: 'A single mature native oak tree supports over 400 species of caterpillars and pollinators, more than almost any ornamental tree planted in cities.'
    },
    {
        id: 'shadow-photo-hunt',
        title: 'Architectural Shadow & Texture Walk',
        minutes: 20,
        weather: 'sunny',
        energy: 'active',
        mission: 'Switch your phone into Airplane Mode so only the camera works, then walk briskly for 20 minutes hunting for 3 unexpected textures: iron rowhouse railings, geometric building shadows, or brick patterns you normally walk right past.',
        bonusRule: 'Do not post or edit any photo until tomorrow.',
        trivia: 'Switching from close-range screen focus to scanning distant architecture relaxes the ciliary muscles in your eyes, the exact biology behind the 20-20-20 eye-strain rule.'
    },
    {
        id: 'porch-sky-reset',
        title: '10-Minute Sky & Horizon Reset',
        minutes: 10,
        weather: 'sunny',
        energy: 'low',
        mission: 'Step onto a balcony, stoop, or front sidewalk with a glass of water. Find the farthest point on the horizon you can see and count five distinct sounds (birds, distant train, wind in leaves, footsteps).',
        bonusRule: 'Zero notifications, leave your phone indoors.',
        trivia: 'Urban ecologists call the small pockets of green along city sidewalks "stepping-stone corridors", they help migrating songbirds refuel right in the middle of downtown neighborhoods.'
    },
    {
        id: 'coffee-walk-loop',
        title: 'The Neighborhood Detour Walk',
        minutes: 45,
        weather: 'sunny',
        energy: 'active',
        mission: 'Pick a local park, bakery, or coffee shop 15–20 minutes away on foot and deliberately take one unfamiliar side street on the way back. Notice one tiny neighborhood business or community garden you never noticed before.',
        bonusRule: 'Pay attention to street corners instead of GPS turn-by-turn.',
        trivia: 'In a famous Stanford study, walking outdoors boosted creative divergent thinking by an average of 60%, and the creative bump lasted even after participants sat back down.'
    },
    {
        id: 'rainy-window-sketch',
        title: 'Rainy-Day Analog Notebook Dump',
        minutes: 10,
        weather: 'rainy',
        energy: 'low',
        mission: 'Brew a hot mug of tea or coffee, sit near a window where you can hear the rain, and write down three half-baked ideas or observations on real paper, zero bullet formatting, zero productivity apps.',
        bonusRule: 'Close your laptop lid completely before starting the timer.',
        trivia: 'Handwriting engages slower, deeper motor-memory loops than typing, which is why tangled strategy problems often untangle in three lines on a paper notepad.'
    },
    {
        id: 'rainy-library-duck',
        title: 'Umbrella Sprint to the Nearest Public Library or Bookshop',
        minutes: 45,
        weather: 'rainy',
        energy: 'curious',
        mission: 'Grab an umbrella and walk to your nearest neighborhood library branch or indie bookstore. Pull one random book from a shelf you never browse (architecture, local history, marine biology) and read the first 5 pages standing up.',
        bonusRule: 'Zero work-related business books allowed.',
        trivia: 'DC Public Library branches, and most city systems nationwide, let residents borrow everything from museum passes to audiobooks completely free.'
    },
    {
        id: 'rainy-stretch-vinyl',
        title: 'One-Record Floor Stretch & Stretch-Reset',
        minutes: 20,
        weather: 'rainy',
        energy: 'active',
        mission: 'Put on one full album side (no skipping tracks), roll out a mat or rug away from your desk, and spend 20 minutes stretching your shoulders, neck, and lower back while the rain hits the glass.',
        bonusRule: 'Keep your phone face-down in another room.',
        trivia: 'Just 15 minutes of posture mobility resets blood flow after long Zoom marathons far better than a third afternoon cup of coffee.'
    },
    {
        id: 'freezing-brisk-loop',
        title: '10-Minute Cold-Air Wake-Up Loop',
        minutes: 10,
        weather: 'freezing',
        energy: 'active',
        mission: 'Bundle up with a real scarf and walk briskly around a single block in the cold air. Look up at bare winter tree branches, winter is the easiest season all year to spot hidden squirrel dreys and empty bird nests.',
        bonusRule: 'Walk fast enough to warm up without checking your watch.',
        trivia: 'In winter, deciduous trees pull nutrients back into their roots, revealing structural branch patterns and abandoned robin and cardinal nests hidden all summer.'
    },
    {
        id: 'freezing-kitchen-alchemy',
        title: '20-Minute Warm Soup or Spice Reset',
        minutes: 20,
        weather: 'freezing',
        energy: 'low',
        mission: 'Step away from your desk and make something warm completely from scratch, toasted spices on stovetop popcorn, fresh ginger-lemon tea, or a quick skillet snack, paying full attention to the smells and sounds.',
        bonusRule: 'No podcasts or Slack notifications while cooking.',
        trivia: 'Engaging smell and tactile hand tasks pulls the nervous system out of "inbox vigilance" mode faster than passive screen breaks.'
    },
    {
        id: 'freezing-museum-hop',
        title: '45-Minute Warm Indoor Gallery or Conservatory Dip',
        minutes: 45,
        weather: 'freezing',
        energy: 'curious',
        mission: 'Duck into a warm greenhouse conservatory (like the U.S. Botanic Garden), a quiet local gallery, or a sunlit coffee shop you haven\'t visited yet. Spend 15 full minutes looking at just one room or plant collection.',
        bonusRule: 'Take zero photos for the first 10 minutes.',
        trivia: 'Visitors in museums spend an average of only 17 seconds looking at a single piece of art, slowing down to 3 minutes turns a familiar room completely new.'
    }
];
