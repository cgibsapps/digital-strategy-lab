export const MOODS = [
    { id: 'all', label: 'Any Mood' },
    { id: 'artsCoffee', label: 'Arts & Coffee' },
    { id: 'eatsUnder25', label: 'Neighborhood Eats Under $25' },
    { id: 'parkBakery', label: 'Park Walk + Bakery' },
    { id: 'rainyCulture', label: 'Rainy-Day Culture' }
];

export const QUADRANTS = [
    { id: 'all', label: 'All DC' },
    { id: 'nw', label: 'NW Corridor' },
    { id: 'ne', label: 'NE / NoMa & H St' },
    { id: 'se', label: 'SE / Capitol Hill & Waterfront' }
];

export const DC_ITINERARIES = [
    {
        id: 'euclid-zoo-greenzone',
        title: 'Euclid St, Bat Eared Foxes & The Green Zone',
        mood: 'parkBakery',
        quadrant: 'nw',
        metro: 'Green Line (Columbia Heights) or Woodley Park',
        vibe: 'A favorite neighborhood walk in DC paired with climate fiction, Rock Creek trees, and one of the coolest bars in the city.',
        stops: [
            { step: 'Stop 1 • Favorite DC Walk', name: 'Euclid St (Adams Morgan to Columbia Heights)', note: 'Take your time walking Euclid St between AdMo and Columbia Heights where rowhouses, stoops, and neighborhood energy make DC feel like a village.', tip: 'Bring a climate fiction book for the walk over to the zoo.' },
            { step: 'Stop 2 • Zoo & Quiet Trail', name: 'National Zoo Bat Eared Foxes + Rock Creek Near the Omni', note: 'Pop into the free zoo specifically to check on the bat eared foxes, then loop onto the Rock Creek Park trail near the Omni when car traffic is light.', tip: '90 minutes without your phone flies by here.' },
            { step: 'Stop 3 • Unbeatable Third Place', name: 'The Green Zone', note: 'Wrap up at The Green Zone, hands down one of the coolest neighborhood bars anywhere for great drinks, music, and lively conversation.', tip: 'Zero caffeine day? Grab a mocktail or save the lone exception for an espresso martini.' }
        ]
    },
    {
        id: 'mlk-rooftop-nga',
        title: 'MLK Library Rooftop & Massive NGA Landscapes',
        mood: 'rainyCulture',
        quadrant: 'nw',
        metro: 'Red / Green / Yellow (Gallery Place or Metro Center)',
        vibe: 'Making a random friend at DC best public third place followed by getting completely lost inside enormous landscape paintings.',
        stops: [
            { step: 'Stop 1 • Best Place to Meet a Stranger', name: 'MLK Memorial Library Rooftop', note: 'Head straight to the MLK Library rooftop, especially when a talk, exhibit, or community event is happening. Easily the best spot in DC to strike up a great conversation with a stranger.', tip: 'Check the DC Public Library events board on your way up.' },
            { step: 'Stop 2 • Immersive Scale', name: 'National Gallery of Art (Giant Landscape Galleries)', note: 'Walk ten minutes south and stand in front of the massive, wall sized landscape paintings at the National Gallery of Art until your phone stops existing.', tip: 'Zero admission fee and plenty of quiet benches.' },
            { step: 'Stop 3 • Cook or Stroll', name: 'Downtown Walk Back + Home Kitchen Inspiration', note: 'Skip overpriced counter service tip screens and grab fresh ingredients on the way home to recreate something great in your own kitchen.', tip: 'Queue up a vinyl record the second you walk in the door.' }
        ]
    },
    {
        id: 'dupont-admo-arts',
        title: 'Dupont Bookshops & Kalorama Galleries',
        mood: 'artsCoffee',
        quadrant: 'nw',
        metro: 'Red Line (Dupont Circle)',
        vibe: 'Unhurried gallery wandering, used books, and people-watching on embassy-lined side streets.',
        stops: [
            { step: 'Stop 1 • Coffee & Pages', name: 'Kramers & Dupont Circle', note: 'Grab an espresso and browse the nonfiction tables before the afternoon brunch crowd takes over the block.', tip: 'Walk north up Massachusetts Ave for quiet embassy architecture.' },
            { step: 'Stop 2 • Intimate Art', name: 'The Phillips Collection', note: 'America\'s first modern art museum feels like walking through a lively old townhouse instead of an echoing marble hall.', tip: 'Don\'t miss the Rothko Room, sit on the bench for five quiet minutes.' },
            { step: 'Stop 3 • Vinyl & Stroll', name: 'Adams Morgan 18th St Side Streets', note: 'Duck into independent shops and grab a late-afternoon slice or empanada along the hill.', tip: 'Take the walk through Kalorama Park on your way over.' }
        ]
    },
    {
        id: 'shaw-u-street-coffee',
        title: 'Shaw Courtyard Coffee & Record Digging',
        mood: 'artsCoffee',
        quadrant: 'nw',
        metro: 'Green / Yellow Line (Shaw-Howard U)',
        vibe: 'Historic rowhouses, alley murals, great coffee, and genuine indie record-shop browsing.',
        stops: [
            { step: 'Stop 1 • Alley Espresso', name: 'Blagden Alley Coffee Run', note: 'Start inside one of DC\'s coolest historic brick alleys packed with street murals and small roasters.', tip: 'Morning light hits the alley murals best before noon.' },
            { step: 'Stop 2 • Crate Digging', name: 'Joint Custody or Som Records', note: 'Flip through thoughtfully curated indie, soul, jazz, and DC punk vinyl bins with staff who actually know deep cuts.', tip: 'Ask what local DC record they\'ve been spinning this week.' },
            { step: 'Stop 3 • Neighborhood Hang', name: '9th Street & Shaw Libraries', note: 'Wrap up with a slow walk past Shaw\'s rowhouses or grab a bench near the sunlit Shaw Neighborhood Library.', tip: 'Easy 10-minute walk back to two Metro stops.' }
        ]
    },
    {
        id: 'union-market-noma-eats',
        title: 'Union Market Bites & Metropolitan Branch Trail',
        mood: 'eatsUnder25',
        quadrant: 'ne',
        metro: 'Red Line (NoMa-Gallaudet U)',
        vibe: 'High-energy local food stalls, rooftop views, and a lively mural-lined walking trail.',
        stops: [
            { step: 'Stop 1 • Local Food Hall', name: 'Union Market Stalls', note: 'Skip sit-down brunch markups and share Korean tacos, oysters, or fresh arepas from independent DC vendors.', tip: 'Head upstairs to the rooftop lawn if the sun is out.' },
            { step: 'Stop 2 • Latin Market Bonus', name: 'La Cosecha', note: 'Walk two minutes over for Colombian coffee, pupusas, or empanadas inside a warm sunlit market hall.', tip: 'Check the weekend calendar, there is often live music or a pop-up market.' },
            { step: 'Stop 3 • Mural Walk', name: 'Metropolitan Branch Trail', note: 'Walk off lunch north along the paved bike/pedestrian trail lined with bright DC street art.', tip: 'Great people-watching and zero street-crossing traffic.' }
        ]
    },
    {
        id: 'columbia-heights-eats',
        title: 'Mount Pleasant Porch Stroll & Global Bites',
        mood: 'eatsUnder25',
        quadrant: 'nw',
        metro: 'Green / Yellow Line (Columbia Heights)',
        vibe: 'Laid-back neighborhood feel, Salvadoran classics, and leafy rowhouse porches.',
        stops: [
            { step: 'Stop 1 • Counter Classic', name: 'Mount Pleasant Street Pupusas', note: 'Order fresh-off-the-griddle pupusas with curtido for well under $15 on one of DC\'s friendliest main streets.', tip: 'Bring a few bucks for the weekend farmers market at Lamont Plaza.' },
            { step: 'Stop 2 • Indie Bookshop', name: 'Bold Fork Books', note: 'Even if you only cook twice a week, this culinary bookstore is pure neighborhood charm.', tip: 'Browse the regional food-history shelf in the back.' },
            { step: 'Stop 3 • Park Edge Loop', name: 'Piney Branch & Rock Creek Edge', note: 'Walk five minutes west and suddenly feel like you left the city completely under tall oaks.', tip: 'Wear sneakers if you dip onto the dirt creek path.' }
        ]
    },
    {
        id: 'eastern-market-park',
        title: 'Eastern Market Saturday & Lincoln Park Loop',
        mood: 'parkBakery',
        quadrant: 'se',
        metro: 'Blue / Orange / Silver Line (Eastern Market)',
        vibe: 'Classic Capitol Hill Saturday: warm pastries, weekend flea market stalls, and shady neighborhood parks.',
        stops: [
            { step: 'Stop 1 • Morning Market', name: 'Eastern Market & Flea Stalls', note: 'Grab blueberry buckwheat pancakes or a warm pastry and wander past local ceramics, prints, and vintage finds.', tip: 'Go before 10:30 AM to beat the tightest aisle traffic.' },
            { step: 'Stop 2 • Neighborhood Books', name: 'Capitol Hill Books', note: 'Squeeze through narrow floor-to-ceiling stacks of used books labeled with hilariously blunt handwritten notes.', tip: 'Check the mystery room tucked into the former bathroom, yes, really.' },
            { step: 'Stop 3 • Shady Park Bench', name: 'Lincoln Park', note: 'Walk east down East Capitol Street under mature trees and watch half the neighborhood\'s dogs sprint across the lawn.', tip: 'Ideal spot to read 20 pages of whatever book you just bought.' }
        ]
    },
    {
        id: 'rock-creek-bakery',
        title: 'Rock Creek Trail & Cleveland Park Bakery',
        mood: 'parkBakery',
        quadrant: 'nw',
        metro: 'Red Line (Cleveland Park)',
        vibe: 'Real forest quiet inside the city limits paired with cardamom buns and historic neighborhood charm.',
        stops: [
            { step: 'Stop 1 • Morning Pastry', name: 'Connecticut Ave Bakery Pickup', note: 'Pick up a fresh croissant or savory scone and hot coffee along the Cleveland Park strip.', tip: 'Grab an extra napkin before heading toward the trailhead.' },
            { step: 'Stop 2 • Urban Forest Reset', name: 'Klingle Valley & Rock Creek Park', note: 'Drop straight from neighborhood streets into 1,700+ acres of shaded creek trails, stone bridges, and birdsong.', tip: 'Keep an eye out for red-shouldered hawks and woodpeckers along the creek.' },
            { step: 'Stop 3 • Quiet Garden Bonus', name: 'Tregaron Conservancy', note: 'Loop through the restored historic wooded estate paths and lily pond tucked between Cleveland Park and Woodley Park.', tip: 'Zero crowds even on gorgeous spring weekends.' }
        ]
    },
    {
        id: 'h-street-rainy',
        title: 'H Street NE Books, Tea & Cozy Eats',
        mood: 'rainyCulture',
        quadrant: 'ne',
        metro: 'Red Line (Union Station) + Streetcar',
        vibe: 'Warm indoor refuge on a gray afternoon with independent books, neighborhood dining, and zero museum crowds.',
        stops: [
            { step: 'Stop 1 • Cozy Bookshop', name: 'Solid State Books', note: 'Settle into one of DC\'s best independent bookstores with a stellar local-history table and built-in coffee bar.', tip: 'Staff shelf-talkers here have an almost 100% hit rate.' },
            { step: 'Stop 2 • Warm Comfort Bowl', name: 'H Street Corridor Ramen or Ethiopian', note: 'Duck out of the drizzle for steaming ramen or a shared Ethiopian platter just blocks down H Street.', tip: 'Great spot for lingering over tea while rain taps the window.' },
            { step: 'Stop 3 • Indie Performing Arts', name: 'Atlas Performing Arts Center', note: 'Check the afternoon matinee or lobby art exhibit inside the restored 1938 Art Deco theater.', tip: 'Hop the free H Street streetcar back toward Union Station.' }
        ]
    },
    {
        id: 'capitol-hill-rainy',
        title: 'Library of Congress & Capitol Hill Warm-Up',
        mood: 'rainyCulture',
        quadrant: 'se',
        metro: 'Blue / Orange / Silver Line (Capitol South)',
        vibe: 'Jaw-dropping free architecture indoors followed by quiet neighborhood coffee and books.',
        stops: [
            { step: 'Stop 1 • Free Indoor Wonder', name: 'Library of Congress (Thomas Jefferson Building)', note: 'Skip the crowded Mall museums and step inside the marble Great Hall, Thomas Jefferson\'s personal library, and the Main Reading Room overlook.', tip: 'Reserve a free timed pass online 10 minutes before walking over.' },
            { step: 'Stop 2 • Literary Corner', name: 'Folger Shakespeare Library', note: 'Walk across the street to explore the freshly renovated exhibition hall and sunny garden café.', tip: 'The rare-book exhibits are surprisingly witty and quick to tour.' },
            { step: 'Stop 3 • Rainy-Day Bite', name: 'Barracks Row (8th Street SE)', note: 'Stroll a few blocks down 8th Street for warm comfort food, bakery treats, or a relaxed neighborhood cafe.', tip: 'Easy walk straight to Eastern Market Metro.' }
        ]
    }
];
