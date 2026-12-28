export const CORRIDORS = [
    {
        id: 'dc-cleveland',
        label: 'Washington, DC → Cleveland, OH (375 mi / The Delayed Flight Escape)',
        from: 'Washington, DC',
        to: 'Cleveland, OH',
        miles: 375,
        flightAirHrs: 1.25,
        flightFarePerPerson: 235,
        trainHrs: 8.5,
        trainFarePerPerson: 78,
        trainName: 'Amtrak Capitol Limited',
        tollsRoundTrip: 58,
        metroOrigin: 'WMATA to DCA (awful logistics) or Silver Line to IAD',
        metroDest: 'RTA Red Line from CLE Hopkins ($2.50) or straight to the rental car counter',
        driveStops: [
            { name: 'The Rental Car Victory Lap (I-76 / I-70)', note: 'When an airline refuses to admit your delayed Cleveland flight is cancelled, renting a car and driving straight home to DC beats the rescheduled next morning flight every time.' },
            { name: 'Breezewood / Western PA Pit Stop', note: 'Quick fuel and snack stretch, assuming you already packed real food so you are never trapped paying highway or airport markups.' }
        ]
    },
    {
        id: 'dc-nyc',
        label: 'Washington, DC → New York City (225 mi / 362 km)',
        from: 'Washington, DC',
        to: 'New York City, NY',
        miles: 225,
        flightAirHrs: 1.2,
        flightFarePerPerson: 195,
        trainHrs: 3.1,
        trainFarePerPerson: 98,
        trainName: 'Amtrak Northeast Regional / Acela',
        tollsRoundTrip: 44,
        metroOrigin: 'WMATA Red Line to Union Station ($3) or Yellow/Blue Line to DCA ($3)',
        metroDest: 'NYC Subway (1/2/3/A/C/E) from Penn Station ($2.90) or AirTrain + Subway from JFK/EWR ($11.40)',
        driveStops: [
            { name: 'Philadelphia Reading Terminal Market (PA)', note: 'Right off I-95 around the halfway mark — grab roast pork sandwiches, Amish pretzels, and local coffee in 40 minutes.' },
            { name: 'Princeton University & Palmer Square (NJ)', note: 'Quick 10-minute detour off the Turnpike for gothic stone quads, indie bookshops, and small-town ice cream.' }
        ]
    },
    {
        id: 'dc-raleigh',
        label: 'Washington, DC → Raleigh, NC (280 mi / 451 km)',
        from: 'Washington, DC',
        to: 'Raleigh, NC',
        miles: 280,
        flightAirHrs: 1.1,
        flightFarePerPerson: 210,
        trainHrs: 5.5,
        trainFarePerPerson: 64,
        trainName: 'Amtrak Carolinian / Silver Star',
        tollsRoundTrip: 0,
        metroOrigin: 'WMATA Blue/Yellow Line to DCA ($3) or Red Line to Union Station ($3)',
        metroDest: 'GoTriangle Route 100 Bus from RDU Airport ($2.50) or walkable downtown Raleigh Union Station',
        driveStops: [
            { name: 'Carytown & Virginia Museum of Fine Arts, Richmond (VA)', note: 'Free world-class art museum and a mile of local bakeries and vintage shops right off I-95.' },
            { name: 'Occoneechee Mountain Overlook, Hillsborough (NC)', note: 'Easy 15-minute river-bluff stretch and historic small-town coffee stop just before reaching the Triangle.' }
        ]
    },
    {
        id: 'dc-boston',
        label: 'Washington, DC → Boston, MA (440 mi / 708 km)',
        from: 'Washington, DC',
        to: 'Boston, MA',
        miles: 440,
        flightAirHrs: 1.5,
        flightFarePerPerson: 225,
        trainHrs: 6.8,
        trainFarePerPerson: 135,
        trainName: 'Amtrak Acela / Northeast Regional',
        tollsRoundTrip: 58,
        metroOrigin: 'WMATA Blue/Yellow Line to DCA ($3) or Silver Line to IAD ($5)',
        metroDest: 'MBTA Silver Line Bus Rapid Transit from Logan BOS (Free inbound!) or Red/Orange Line from South/Back Bay Station ($2.40)',
        driveStops: [
            { name: 'New Haven Pizza Corridor — Wooster Street (CT)', note: 'Home to legendary coal-fired apizza (Pepe\'s & Sally\'s) right off I-95 for an unbeatable lunch break.' },
            { name: 'Mystic Seaport & Downtown Drawbridge (CT)', note: 'Historic coastal harbor village with warm cider donuts and waterfront boardwalk views.' }
        ]
    },
    {
        id: 'dc-atlanta',
        label: 'Washington, DC → Atlanta, GA (640 mi / 1,030 km)',
        from: 'Washington, DC',
        to: 'Atlanta, GA',
        miles: 640,
        flightAirHrs: 1.9,
        flightFarePerPerson: 245,
        trainHrs: 13.5,
        trainFarePerPerson: 112,
        trainName: 'Amtrak Crescent (Overnight)',
        tollsRoundTrip: 0,
        metroOrigin: 'WMATA Blue/Yellow Line to DCA ($3) or Silver Line to IAD ($5)',
        metroDest: 'MARTA Red/Gold Rail directly inside ATL Domestic Terminal to Midtown/Downtown ($2.50, 20 mins)',
        driveStops: [
            { name: 'Downtown Charlottesville & Monticello Overlook (VA)', note: 'Brick pedestrian mall with independent bookshops, local coffee roasters, and Blue Ridge views.' },
            { name: 'Falls Park on the Reedy, Greenville (SC)', note: 'A dramatic pedestrian suspension bridge right over a downtown waterfall — one of the best road-trip lunch breaks in the South.' }
        ]
    },
    {
        id: 'dc-chicago',
        label: 'Washington, DC → Chicago, IL (700 mi / 1,127 km)',
        from: 'Washington, DC',
        to: 'Chicago, IL',
        miles: 700,
        flightAirHrs: 2.1,
        flightFarePerPerson: 260,
        trainHrs: 17.5,
        trainFarePerPerson: 120,
        trainName: 'Amtrak Capitol Limited / Floridian',
        tollsRoundTrip: 48,
        metroOrigin: 'WMATA Blue/Yellow Line to DCA ($3) or Silver Line to IAD ($5)',
        metroDest: 'CTA Blue Line directly from O\'Hare ($5) or Orange Line from Midway ($2.50) to The Loop',
        driveStops: [
            { name: 'Strip District & Duquesne Incline, Pittsburgh (PA)', note: 'Historic market street full of Italian grocers, pierogies, and skyline views from the 1877 funicular.' },
            { name: 'Cuyahoga Valley National Park — Brandywine Falls (OH)', note: 'Free 65-foot waterfall boardwalk just 10 minutes off I-80/I-77 to stretch your legs in real forest.' }
        ]
    },
    {
        id: 'la-sf',
        label: 'Los Angeles → San Francisco, CA (382 mi / 615 km)',
        from: 'Los Angeles, CA',
        to: 'San Francisco, CA',
        miles: 382,
        flightAirHrs: 1.35,
        flightFarePerPerson: 175,
        trainHrs: 11.5,
        trainFarePerPerson: 72,
        trainName: 'Amtrak Coast Starlight (Scenic)',
        tollsRoundTrip: 14,
        metroOrigin: 'LA Metro K/C Line + LAX Shuttle ($1.75) or FlyAway Bus from Union Station ($9.75)',
        metroDest: 'BART Yellow/Red Line directly from SFO Terminal to Downtown SF ($10.55, 30 mins)',
        driveStops: [
            { name: 'Downtown San Luis Obispo & Bubblegum Alley (CA)', note: 'Sunny Central Coast college town halfway up US-101 with creekside cafes and tri-tip sandwiches.' },
            { name: 'Paso Robles Tin City or Big Sur Bixby Bridge (CA)', note: 'Grab artisan gelato and olive oil tasting off US-101, or detour onto Highway 1 for dramatic Pacific cliffs.' }
        ]
    },
    {
        id: 'chicago-denver',
        label: 'Chicago, IL → Denver, CO (1,005 mi / 1,617 km)',
        from: 'Chicago, IL',
        to: 'Denver, CO',
        miles: 1005,
        flightAirHrs: 2.6,
        flightFarePerPerson: 275,
        trainHrs: 18.5,
        trainFarePerPerson: 138,
        trainName: 'Amtrak California Zephyr',
        tollsRoundTrip: 18,
        metroOrigin: 'CTA Blue Line to ORD ($5) or Orange Line to MDW ($2.50)',
        metroDest: 'RTD A-Line Airport Train directly from DEN to Denver Union Station ($10, 37 mins)',
        driveStops: [
            { name: 'Old Market Brick District, Omaha (NE)', note: 'Cobblestone warehouse district right off I-80 packed with indie coffee shops, local steakhouses, and galleries.' },
            { name: 'Great Platte River Road Archway, Kearney (NE)', note: 'Iconic monument spanning directly over I-80 with Oregon Trail history and a great leg-stretch trail.' }
        ]
    },
    {
        id: 'dc-miami',
        label: 'Washington, DC → Miami, FL (1,055 mi / 1,698 km)',
        from: 'Washington, DC',
        to: 'Miami, FL',
        miles: 1055,
        flightAirHrs: 2.75,
        flightFarePerPerson: 240,
        trainHrs: 25.0,
        trainFarePerPerson: 155,
        trainName: 'Amtrak Silver Meteor',
        tollsRoundTrip: 22,
        metroOrigin: 'WMATA Blue/Yellow Line to DCA ($3) or Silver Line to IAD ($5)',
        metroDest: 'Miami Metrorail Orange Line directly from MIA Airport to Brickell/Downtown ($2.25)',
        driveStops: [
            { name: 'Forsyth Park & Historic Squares, Savannah (GA)', note: 'Spanish-moss oak canopies, cobblestone squares, and riverside cafes right near the halfway point of I-95.' },
            { name: 'St. Augustine Historic Old Town (FL)', note: 'Oldest continuously inhabited European-established city in the U.S. with coquina stone fort walls and coastal bakeries.' }
        ]
    },
    {
        id: 'la-seattle',
        label: 'Los Angeles, CA → Seattle, WA (1,135 mi / 1,827 km)',
        from: 'Los Angeles, CA',
        to: 'Seattle, WA',
        miles: 1135,
        flightAirHrs: 2.8,
        flightFarePerPerson: 235,
        trainHrs: 34.0,
        trainFarePerPerson: 165,
        trainName: 'Amtrak Coast Starlight (Overnight)',
        tollsRoundTrip: 0,
        metroOrigin: 'LA Metro + FlyAway Bus to LAX ($9.75)',
        metroDest: 'Sound Transit 1-Line Link Light Rail directly from SEA-TAC Airport to Downtown Seattle ($3.00, 38 mins)',
        driveStops: [
            { name: 'Mount Shasta & Sundial Bridge, Redding (CA)', note: 'Dramatic volcanic peak views right off I-5 plus Santiago Calatrava\'s glass-decked pedestrian bridge over the Sacramento River.' },
            { name: 'Powell\'s City of Books & Food Cart Pods, Portland (OR)', note: 'An entire city block of indie books plus world-class street food pods just 3 hours south of Seattle.' }
        ]
    },
    {
        id: 'custom',
        label: 'Custom Corridor (Slide 100 – 1,200 mi / 161 – 1,931 km)',
        from: 'Starting City',
        to: 'Arrival City',
        miles: 360,
        flightAirHrs: null,
        flightFarePerPerson: null,
        trainHrs: null,
        trainFarePerPerson: null,
        trainName: 'Regional Intercity Rail / Amtrak',
        tollsRoundTrip: 18,
        metroOrigin: 'Local Metro/Subway rail to airport or central train station (~$3–$10)',
        metroDest: 'Destination Metro/Light Rail into downtown (~$3–$10)',
        driveStops: [
            { name: 'One-Third Mark: Historic Main Street Coffee & Lunch', note: 'Skip interstate fast-food exits — pull 5 minutes off the highway into a college town or county-seat main street for local food.' },
            { name: 'Two-Thirds Mark: State Park Overlook or Roadside Trailhead', note: 'Take a 25-minute scenic overlook walk to reset driving fatigue before the final urban approach.' }
        ]
    }
];
