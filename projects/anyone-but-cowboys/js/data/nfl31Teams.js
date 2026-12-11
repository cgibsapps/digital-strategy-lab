export const FIVE_REASONS_NO_COWBOYS = [
    {
        num: 'Reason #1',
        title: '30-Year NFC Title Drought',
        body: 'Dallas has not appeared in an NFC Championship Game since January 1996—before DVDs, Google, or TikTok existed.'
    },
    {
        num: 'Reason #2',
        title: 'Maximum Hype, Zero Underdog Credit',
        body: 'Even at 7-10, sports talk shows spend 40 minutes a day dissecting Dallas—so you absorb all the villain hate without the Super Bowl rings.'
    },
    {
        num: 'Reason #3',
        title: 'The Blinding Stadium Sun Glare',
        body: 'A $1.3B stadium built east-to-west where late-afternoon Texas sunlight literally blinds their own receivers in the end zone—and curtains stay open.'
    },
    {
        num: 'Reason #4',
        title: 'Inventive Playoff Heartbreaks',
        body: 'Fumbled snaps, QB draws with 14 seconds left, Zeke at center—Dallas invents brand-new ways to ruin your January Sunday.'
    },
    {
        num: 'Reason #5',
        title: '31 Cooler Identities Waiting for You',
        body: 'From snowy Lake Erie tailgates to purple-and-gold horns, ocean pirates, and rising young QBs, there is a franchise actually wired for your personality.'
    }
];

export const QUIZ_FIELDS = {
    proximity: [
        { id: 'hometown', label: 'Hometown Loyalty (Closest Stadium to My ZIP)' },
        { id: 'roadtrip', label: 'Road-Trip Range (Regional, Not Necessarily Next Door)' },
        { id: 'chaos', label: 'Pure Geographic Chaos (Farthest Team Possible!)' },
        { id: 'ignore', label: 'Distance Doesn\'t Matter — Pure Vibes Only' }
    ],
    winning: [
        { id: 'contender', label: 'Ring Chaser (Give Me a Proven Winner Now)' },
        { id: 'rising', label: 'Rising Young Contender (Exciting Core on the Come-Up)' },
        { id: 'chaos', label: 'Lovable Chaos (Wild Games, Unpredictable Plot Twists)' },
        { id: 'suffering', label: 'Character-Building Suffering (Earn Every Victory)' }
    ],
    personality: [
        { id: 'tailgate', label: 'Loud Tailgate Extrovert (High Energy & Community)' },
        { id: 'strategist', label: 'Quiet Strategist (Loves Smart Coaching & Defense)' },
        { id: 'grit', label: 'Blue-Collar Grit (Tough, Scrappy, Chip on Shoulder)' },
        { id: 'flashy', label: 'Artistic / Flashy (Style, Big Plays & Swagger)' },
        { id: 'sarcastic', label: 'Sarcastic Optimist ("This Is Definitely Our Year")' }
    ],
    hobby: [
        { id: 'music', label: 'Live Music, Dive Bars & Nightlife' },
        { id: 'outdoors', label: 'Hiking, Mountains & Outdoors' },
        { id: 'bbq', label: 'Cooking, Tailgating & BBQ' },
        { id: 'tech', label: 'Tech, Gaming & Coffee Shops' },
        { id: 'arts', label: 'Museums, Architecture & City Culture' },
        { id: 'beach', label: 'Beaches, Boating & Warm Weather' }
    ],
    color: [
        { id: 'green', label: 'Forest / Kelly / Midnight Green' },
        { id: 'purple', label: 'Royal Purple & Gold / Black' },
        { id: 'teal', label: 'Teal, Aqua & Powder Blue' },
        { id: 'red', label: 'Bold Red, Burgundy & Gold' },
        { id: 'navyOrange', label: 'Classic Navy, Orange & Royal Blue' },
        { id: 'blackGold', label: 'Black, Steel & Gold / Silver' }
    ],
    era: [
        { id: 'genz', label: 'Gen Z / Fresh Identity (Under 28 — New-School Swagger)' },
        { id: 'millennial', label: 'Millennial / 2000s Grit (28–42 — Peak Defense & Rivalries)' },
        { id: 'genx', label: 'Gen X / 80s–90s Classic (43–58 — Iconic Legends)' },
        { id: 'oldschool', label: 'Old-School Traditionalist (58+ — Historic Heritage)' }
    ],
    animal: [
        { id: 'bird', label: 'Bird of Prey (Eagle, Raven, Falcon, Hawk, Cardinal)' },
        { id: 'cat', label: 'Big Cat (Lion, Tiger, Panther, Jaguar)' },
        { id: 'beast', label: 'Hooved / Tough Beast (Buffalo, Bear, Ram, Bronco, Colt)' },
        { id: 'ocean', label: 'Ocean & Coastal (Dolphin, Pirate Ship)' },
        { id: 'human', label: 'Historic, Mythical or Human Mascot (Viking, Titan, Patriot, Chief)' }
    ],
    weather: [
        { id: 'dome', label: 'Dome Comfort Only (Climate Control Please)' },
        { id: 'crisp', label: 'Crisp Autumn Sweaters (Cool & Sunny)' },
        { id: 'frozen', label: 'Mud, Snow & Frozen Breath (Real Football Weather)' }
    ],
    food: [
        { id: 'wings', label: 'Buffalo Wings, Brats & Cold Beer' },
        { id: 'bbq', label: 'Smoked Brisket, Ribs & Southern Classics' },
        { id: 'seafood', label: 'Crab Cakes, Lobster Rolls & Gumbo' },
        { id: 'cheesesteak', label: 'Cheesesteaks, Pizza & Hot Pretzels' },
        { id: 'tacos', label: 'Street Tacos, Cuban Sandwiches & Citrus' }
    ],
    twoMin: [
        { id: 'calm', label: 'Calm Spreadsheet Brain (Calculating Timeouts & Win %)' },
        { id: 'pace', label: 'Pacing Behind the Couch With Elevated Heart Rate' },
        { id: 'yell', label: 'Stress-Eating & Giving Unsolicited Play Calls to the TV' },
        { id: 'change', label: 'Closing My Eyes Until Everyone Else Screams' }
    ]
};

// All 31 Non-Cowboys NFL Franchises (Dallas Permanently Excluded!)
export const NFL_31_TEAMS = [
    {
        abbr: 'WAS', name: 'Washington Commanders', city: 'Washington, DC / Landover, MD', div: 'NFC East',
        lat: 38.9076, lng: -76.8645, colors: ['#5A1414', '#FFB612'],
        colorKey: 'red', winning: 'rising', personality: 'sarcastic', hobby: 'arts', era: 'oldschool', animal: 'human', weather: 'crisp', food: 'seafood', twoMin: 'pace',
        rival: 'Dallas Cowboys (natural enemy #1!)',
        vibeLine: 'Electric young quarterback renaissance, fresh ownership energy, and a city that genuinely despises the Cowboys.'
    },
    {
        abbr: 'BAL', name: 'Baltimore Ravens', city: 'Baltimore, MD', div: 'AFC North',
        lat: 39.2780, lng: -76.6227, colors: ['#241773', '#9E7C0C'],
        colorKey: 'purple', winning: 'contender', personality: 'strategist', hobby: 'arts', era: 'millennial', animal: 'bird', weather: 'crisp', food: 'seafood', twoMin: 'calm',
        rival: 'Pittsburgh Steelers',
        vibeLine: 'Literary Edgar Allan Poe mascot, elite front-office analytics, crushing defense, and Old Bay crab cakes.'
    },
    {
        abbr: 'PHI', name: 'Philadelphia Eagles', city: 'Philadelphia, PA', div: 'NFC East',
        lat: 39.9008, lng: -75.1675, colors: ['#004C54', '#A5ACAF'],
        colorKey: 'green', winning: 'contender', personality: 'tailgate', hobby: 'music', era: 'genx', animal: 'bird', weather: 'crisp', food: 'cheesesteak', twoMin: 'yell',
        rival: 'Dallas Cowboys (elite mutual hatred)',
        vibeLine: 'Unapologetically loud fanbase, Kelly Green throwbacks, dominant trenches, and top-tier anti-Cowboys credentials.'
    },
    {
        abbr: 'BUF', name: 'Buffalo Bills', city: 'Orchard Park, NY', div: 'AFC East',
        lat: 42.7738, lng: -78.7870, colors: ['#00338D', '#C60C30'],
        colorKey: 'navyOrange', winning: 'contender', personality: 'tailgate', hobby: 'bbq', era: 'genx', animal: 'beast', weather: 'frozen', food: 'wings', twoMin: 'pace',
        rival: 'Kansas City Chiefs',
        vibeLine: 'Bills Mafia donates millions to rivals\' charities, leaps through folding tables in snowstorms, and loves football with pure joy.'
    },
    {
        abbr: 'DET', name: 'Detroit Lions', city: 'Detroit, MI', div: 'NFC North',
        lat: 42.3400, lng: -83.0456, colors: ['#0076B6', '#B0B7BC'],
        colorKey: 'teal', winning: 'contender', personality: 'grit', hobby: 'music', era: 'genz', animal: 'cat', weather: 'dome', food: 'wings', twoMin: 'yell',
        rival: 'Green Bay Packers',
        vibeLine: 'Greatest redemption arc in modern sports: fearless 4th-down aggression, Honolulu Blue jerseys, and blue-collar Motor City pride.'
    },
    {
        abbr: 'KC', name: 'Kansas City Chiefs', city: 'Kansas City, MO', div: 'AFC West',
        lat: 39.0489, lng: -94.4839, colors: ['#E31837', '#FFB81C'],
        colorKey: 'red', winning: 'contender', personality: 'flashy', hobby: 'bbq', era: 'genz', animal: 'human', weather: 'frozen', food: 'bbq', twoMin: 'calm',
        rival: 'Las Vegas Raiders & Buffalo Bills',
        vibeLine: 'Modern dynasty fireworks, world-class smoked brisket tailgates, and magical 2-minute comebacks.'
    },
    {
        abbr: 'GB', name: 'Green Bay Packers', city: 'Green Bay, WI', div: 'NFC North',
        lat: 44.5013, lng: -88.0622, colors: ['#203731', '#FFB612'],
        colorKey: 'green', winning: 'contender', personality: 'grit', hobby: 'outdoors', era: 'oldschool', animal: 'human', weather: 'frozen', food: 'wings', twoMin: 'calm',
        rival: 'Chicago Bears',
        vibeLine: 'The only community-owned, non-billionaire franchise in major U.S. pro sports—Lambeau Field in December is pure Americana.'
    },
    {
        abbr: 'MIN', name: 'Minnesota Vikings', city: 'Minneapolis, MN', div: 'NFC North',
        lat: 44.9736, lng: -93.2575, colors: ['#4F2683', '#FFC62F'],
        colorKey: 'purple', winning: 'rising', personality: 'sarcastic', hobby: 'outdoors', era: 'genx', animal: 'human', weather: 'dome', food: 'wings', twoMin: 'change',
        rival: 'Green Bay Packers',
        vibeLine: 'Thunderous SKOL horn, gorgeous purple-and-gold uniforms, warm indoor stadium in the north, and dramatic one-score thrillers.'
    },
    {
        abbr: 'PIT', name: 'Pittsburgh Steelers', city: 'Pittsburgh, PA', div: 'AFC North',
        lat: 40.4468, lng: -80.0158, colors: ['#101820', '#FFB612'],
        colorKey: 'blackGold', winning: 'contender', personality: 'grit', hobby: 'bbq', era: 'oldschool', animal: 'human', weather: 'frozen', food: 'cheesesteak', twoMin: 'calm',
        rival: 'Baltimore Ravens',
        vibeLine: 'Six Super Bowl rings, only three head coaches since 1969, Terrible Towels, and relentless defensive grit.'
    },
    {
        abbr: 'SEA', name: 'Seattle Seahawks', city: 'Seattle, WA', div: 'NFC West',
        lat: 47.5952, lng: -122.3316, colors: ['#002244', '#69BE28'],
        colorKey: 'green', winning: 'rising', personality: 'tailgate', hobby: 'tech', era: 'millennial', animal: 'bird', weather: 'crisp', food: 'seafood', twoMin: 'pace',
        rival: 'San Francisco 49ers',
        vibeLine: 'Earthquake-loud 12th Man stadium, Pacific Northwest coffee-and-outdoors vibe, and bold Action Green accents.'
    },
    {
        abbr: 'SF', name: 'San Francisco 49ers', city: 'Santa Clara, CA', div: 'NFC West',
        lat: 37.4033, lng: -121.9694, colors: ['#AA0000', '#B3995D'],
        colorKey: 'red', winning: 'contender', personality: 'strategist', hobby: 'tech', era: 'genx', animal: 'human', weather: 'crisp', food: 'tacos', twoMin: 'calm',
        rival: 'Dallas Cowboys & Seattle Seahawks',
        vibeLine: 'Offensive-scheme nerds\' paradise, rich 1980s dynasty history, and a long tradition of knocking Dallas out of the playoffs.'
    },
    {
        abbr: 'NO', name: 'New Orleans Saints', city: 'New Orleans, LA', div: 'NFC South',
        lat: 29.9511, lng: -90.0812, colors: ['#101820', '#D3BC8D'],
        colorKey: 'blackGold', winning: 'chaos', personality: 'flashy', hobby: 'music', era: 'millennial', animal: 'human', weather: 'dome', food: 'seafood', twoMin: 'yell',
        rival: 'Atlanta Falcons',
        vibeLine: 'Brass bands in the streets, unbeatable Cajun tailgate food, iconic black-and-gold style, and Superdome noise.'
    },
    {
        abbr: 'MIA', name: 'Miami Dolphins', city: 'Miami Gardens, FL', div: 'AFC East',
        lat: 25.9580, lng: -80.2389, colors: ['#008E97', '#FC4C02'],
        colorKey: 'teal', winning: 'chaos', personality: 'flashy', hobby: 'beach', era: 'genz', animal: 'ocean', weather: 'crisp', food: 'tacos', twoMin: 'pace',
        rival: 'Buffalo Bills',
        vibeLine: 'Track-meet offensive speed, arguably the cleanest aqua-and-coral uniforms in sports, and zero frostbite at tailgates.'
    },
    {
        abbr: 'LAC', name: 'Los Angeles Chargers', city: 'Inglewood, CA', div: 'AFC West',
        lat: 33.9535, lng: -118.3390, colors: ['#0080C6', '#FFC20E'],
        colorKey: 'teal', winning: 'rising', personality: 'sarcastic', hobby: 'beach', era: 'genz', animal: 'beast', weather: 'dome', food: 'tacos', twoMin: 'change',
        rival: 'Kansas City Chiefs',
        vibeLine: 'Widely crowned the best Powder Blue uniforms in the NFL, elite social media humor, and sunshine football.'
    },
    {
        abbr: 'LAR', name: 'Los Angeles Rams', city: 'Inglewood, CA', div: 'NFC West',
        lat: 33.9535, lng: -118.3390, colors: ['#003594', '#FFA300'],
        colorKey: 'navyOrange', winning: 'contender', personality: 'strategist', hobby: 'arts', era: 'millennial', animal: 'beast', weather: 'dome', food: 'tacos', twoMin: 'calm',
        rival: 'San Francisco 49ers',
        vibeLine: 'Aggressive "trade the picks, win the ring" front office, brilliant offensive coaching, and gleaming Hollywood stadium.'
    },
    {
        abbr: 'CIN', name: 'Cincinnati Bengals', city: 'Cincinnati, OH', div: 'AFC North',
        lat: 39.0955, lng: -84.5161, colors: ['#FB4F14', '#000000'],
        colorKey: 'navyOrange', winning: 'chaos', personality: 'flashy', hobby: 'music', era: 'genz', animal: 'cat', weather: 'crisp', food: 'wings', twoMin: 'pace',
        rival: 'Baltimore Ravens & Kansas City Chiefs',
        vibeLine: 'Iconic tiger-striped helmets, icy-cool quarterback swagger, and dramatic high-scoring shootouts every Sunday.'
    },
    {
        abbr: 'HOU', name: 'Houston Texans', city: 'Houston, TX', div: 'AFC South',
        lat: 29.6847, lng: -95.4107, colors: ['#03202F', '#A71930'],
        colorKey: 'red', winning: 'rising', personality: 'grit', hobby: 'bbq', era: 'genz', animal: 'beast', weather: 'dome', food: 'bbq', twoMin: 'calm',
        rival: 'Indianapolis Colts (plus trolling Dallas!)',
        vibeLine: 'Want Texas BBQ and dome comfort WITHOUT being a Cowboys fan? Houston gives you a bright young contender instead.'
    },
    {
        abbr: 'DEN', name: 'Denver Broncos', city: 'Denver, CO', div: 'AFC West',
        lat: 39.7439, lng: -105.0201, colors: ['#FB4F14', '#002244'],
        colorKey: 'navyOrange', winning: 'rising', personality: 'grit', hobby: 'outdoors', era: 'genx', animal: 'beast', weather: 'frozen', food: 'bbq', twoMin: 'pace',
        rival: 'Kansas City Chiefs',
        vibeLine: 'Rocky Mountain views from Mile High Stadium, thin-air home-field advantage, and classic orange-and-navy heritage.'
    },
    {
        abbr: 'TB', name: 'Tampa Bay Buccaneers', city: 'Tampa, FL', div: 'NFC South',
        lat: 27.9759, lng: -82.5033, colors: ['#D50A0A', '#34302B'],
        colorKey: 'red', winning: 'rising', personality: 'flashy', hobby: 'beach', era: 'millennial', animal: 'ocean', weather: 'crisp', food: 'tacos', twoMin: 'yell',
        rival: 'New Orleans Saints',
        vibeLine: 'They literally fire real cannons from a giant pirate ship inside the stadium every time they score. Enough said.'
    },
    {
        abbr: 'ATL', name: 'Atlanta Falcons', city: 'Atlanta, GA', div: 'NFC South',
        lat: 33.7554, lng: -84.4008, colors: ['#A71930', '#000000'],
        colorKey: 'red', winning: 'chaos', personality: 'flashy', hobby: 'music', era: 'millennial', animal: 'bird', weather: 'dome', food: 'bbq', twoMin: 'change',
        rival: 'New Orleans Saints',
        vibeLine: 'Hip-hop cultural capital energy, famously fan-friendly $2 hot dog stadium pricing, and explosive skill-position talent.'
    },
    {
        abbr: 'CHI', name: 'Chicago Bears', city: 'Chicago, IL', div: 'NFC North',
        lat: 41.8623, lng: -87.6167, colors: ['#0B162A', '#C83803'],
        colorKey: 'navyOrange', winning: 'suffering', personality: 'sarcastic', hobby: 'arts', era: 'oldschool', animal: 'beast', weather: 'frozen', food: 'cheesesteak', twoMin: 'change',
        rival: 'Green Bay Packers',
        vibeLine: 'Founding NFL franchise, legendary defensive lore, world-class city architecture, and brutally funny loyal fans.'
    },
    {
        abbr: 'NE', name: 'New England Patriots', city: 'Foxborough, MA', div: 'AFC East',
        lat: 42.0909, lng: -71.2643, colors: ['#002244', '#C60C30'],
        colorKey: 'navyOrange', winning: 'suffering', personality: 'strategist', hobby: 'arts', era: 'millennial', animal: 'human', weather: 'frozen', food: 'seafood', twoMin: 'calm',
        rival: 'New York Jets & Buffalo Bills',
        vibeLine: 'Post-dynasty rebuild era where nobody can accuse you of bandwagoning anymore—plus crisp New England autumn games.'
    },
    {
        abbr: 'NYG', name: 'New York Giants', city: 'East Rutherford, NJ', div: 'NFC East',
        lat: 40.8128, lng: -74.0742, colors: ['#0B2265', '#A71930'],
        colorKey: 'navyOrange', winning: 'suffering', personality: 'sarcastic', hobby: 'arts', era: 'oldschool', animal: 'human', weather: 'frozen', food: 'cheesesteak', twoMin: 'change',
        rival: 'Dallas Cowboys & Philadelphia Eagles',
        vibeLine: 'Classic old-school NFL pedigree, iconic giant-slaying Super Bowl history, and prime NFC East Cowboys rivalry.'
    },
    {
        abbr: 'NYJ', name: 'New York Jets', city: 'East Rutherford, NJ', div: 'AFC East',
        lat: 40.8128, lng: -74.0742, colors: ['#125740', '#000000'],
        colorKey: 'green', winning: 'suffering', personality: 'sarcastic', hobby: 'music', era: 'oldschool', animal: 'human', weather: 'frozen', food: 'cheesesteak', twoMin: 'change',
        rival: 'New England Patriots',
        vibeLine: 'Elite dark-comedy fandom—when they finally break through, the celebration will register on East Coast seismographs.'
    },
    {
        abbr: 'CLE', name: 'Cleveland Browns', city: 'Cleveland, OH', div: 'AFC North',
        lat: 41.5061, lng: -81.6995, colors: ['#311D00', '#FF3C00'],
        colorKey: 'navyOrange', winning: 'suffering', personality: 'grit', hobby: 'music', era: 'oldschool', animal: 'beast', weather: 'frozen', food: 'wings', twoMin: 'yell',
        rival: 'Pittsburgh Steelers & Baltimore Ravens',
        vibeLine: 'Dawg Pound loyalty, Rock & Roll Hall of Fame next door, zero logo on the helmet, and unmatched grit.'
    },
    {
        abbr: 'IND', name: 'Indianapolis Colts', city: 'Indianapolis, IN', div: 'AFC South',
        lat: 39.7601, lng: -86.1639, colors: ['#002C5F', '#A2AAAD'],
        colorKey: 'navyOrange', winning: 'chaos', personality: 'strategist', hobby: 'bbq', era: 'millennial', animal: 'beast', weather: 'dome', food: 'wings', twoMin: 'pace',
        rival: 'Houston Texans',
        vibeLine: 'Timeless royal-blue-and-white jerseys, gorgeous walkable downtown stadium, and friendly Midwest tailgate hospitality.'
    },
    {
        abbr: 'JAX', name: 'Jacksonville Jaguars', city: 'Jacksonville, FL', div: 'AFC South',
        lat: 30.3239, lng: -81.6373, colors: ['#006778', '#D7A22A'],
        colorKey: 'teal', winning: 'chaos', personality: 'tailgate', hobby: 'beach', era: 'genz', animal: 'cat', weather: 'crisp', food: 'seafood', twoMin: 'yell',
        rival: 'Tennessee Titans',
        vibeLine: 'DUUUVAL chants, swimming pools inside the stadium, sharp teal-and-gold branding, and quirky cult-classic charm.'
    },
    {
        abbr: 'TEN', name: 'Tennessee Titans', city: 'Nashville, TN', div: 'AFC South',
        lat: 36.1665, lng: -86.7713, colors: ['#0C2340', '#4B92DB'],
        colorKey: 'teal', winning: 'suffering', personality: 'grit', hobby: 'music', era: 'millennial', animal: 'human', weather: 'crisp', food: 'bbq', twoMin: 'pace',
        rival: 'Jacksonville Jaguars',
        vibeLine: 'Walk straight across the pedestrian bridge from Nashville hot chicken and live Broadway music straight to kickoff.'
    },
    {
        abbr: 'CAR', name: 'Carolina Panthers', city: 'Charlotte, NC', div: 'NFC South',
        lat: 35.2258, lng: -80.8528, colors: ['#0085CA', '#101820'],
        colorKey: 'teal', winning: 'suffering', personality: 'sarcastic', hobby: 'outdoors', era: 'genz', animal: 'cat', weather: 'crisp', food: 'bbq', twoMin: 'change',
        rival: 'Atlanta Falcons',
        vibeLine: 'Sleek electric-blue-and-black aesthetic, Carolina BBQ tailgates, and buy-low entry on a classic Southern underdog.'
    },
    {
        abbr: 'ARI', name: 'Arizona Cardinals', city: 'Glendale, AZ', div: 'NFC West',
        lat: 33.5276, lng: -112.2626, colors: ['#97233F', '#000000'],
        colorKey: 'red', winning: 'chaos', personality: 'sarcastic', hobby: 'outdoors', era: 'oldschool', animal: 'bird', weather: 'dome', food: 'tacos', twoMin: 'pace',
        rival: 'Seattle Seahawks',
        vibeLine: 'Oldest continuously run pro football club (founded 1898!), desert sunsets, roll-in grass field, and zero bandwagon stigma.'
    },
    {
        abbr: 'LV', name: 'Las Vegas Raiders', city: 'Las Vegas, NV', div: 'AFC West',
        lat: 36.0909, lng: -115.1833, colors: ['#000000', '#A5ACAF'],
        colorKey: 'blackGold', winning: 'suffering', personality: 'flashy', hobby: 'music', era: 'genx', animal: 'human', weather: 'dome', food: 'tacos', twoMin: 'yell',
        rival: 'Kansas City Chiefs',
        vibeLine: 'Iconic Silver & Black outlaw aesthetic, sleek Death Star stadium in Vegas, and the best road-trip destination in the league.'
    }
];

// Fast offline 1-digit ZIP prefix centroids so distance math works instantly with zero API dependency
export const ZIP_PREFIX_COORDS = {
    '0': { lat: 42.36, lng: -71.06, region: 'New England / NJ' },
    '1': { lat: 40.71, lng: -74.01, region: 'NY / PA / Mid-Atlantic' },
    '2': { lat: 38.90, lng: -77.04, region: 'DC / MD / VA / Carolinas' },
    '3': { lat: 33.75, lng: -84.39, region: 'Southeast / FL / GA / TN' },
    '4': { lat: 41.50, lng: -83.60, region: 'Great Lakes / OH / MI / IN' },
    '5': { lat: 44.50, lng: -92.50, region: 'Upper Midwest / WI / MN' },
    '6': { lat: 41.20, lng: -89.50, region: 'Illinois / Missouri / Plains' },
    '7': { lat: 32.78, lng: -96.80, region: 'Texas / Gulf South' },
    '8': { lat: 39.20, lng: -106.80, region: 'Mountain West / CO / AZ / NV' },
    '9': { lat: 37.77, lng: -122.42, region: 'West Coast / CA / WA' }
};
