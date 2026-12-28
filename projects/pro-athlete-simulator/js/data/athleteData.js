export const SPORTS_PROFILES = {
    basketball: {
        id: 'basketball',
        label: 'Basketball',
        baseHsToProPct: 0.03,
        avgYouthCost: '$1,500–$6,000/yr (AAU travel circuit)',
        costSensitivity: 0.35,
        geoNote: 'Accessible public courts everywhere, yet tiny 450-player NBA roster makes genetic size/wingspan and elite AAU exposure brutal filters.'
    },
    football: {
        id: 'football',
        label: 'Football',
        baseHsToProPct: 0.08,
        avgYouthCost: '$1,200–$4,500/yr (7-on-7 + camps)',
        costSensitivity: 0.30,
        geoNote: 'High school powerhouse hubs like Houston, Texas alongside Florida, California, Georgia, and Ohio draw far more D1 scout visits, while brutal physical contact makes durability critical.'
    },
    baseball: {
        id: 'baseball',
        label: 'Baseball',
        baseHsToProPct: 0.45,
        avgYouthCost: '$4,000–$12,000/yr (travel ball + showcases)',
        costSensitivity: 0.72,
        geoNote: 'Deep Minor League ladder creates better pro-contract odds than NBA/NFL, but warm-weather year-round play and costly travel showcases heavily favor affluent suburbs.'
    },
    hockey: {
        id: 'hockey',
        label: 'Ice Hockey',
        baseHsToProPct: 0.28,
        avgYouthCost: '$7,500–$18,000/yr (ice time, gear, travel)',
        costSensitivity: 0.90,
        geoNote: 'Among the highest financial and geographic barriers in sports, rink access, gear upgrades, and AAA travel hockey strongly favor upper-income cold-climate families.'
    },
    soccer: {
        id: 'soccer',
        label: 'Soccer',
        baseHsToProPct: 0.14,
        avgYouthCost: '$3,500–$10,000/yr (U.S. pay-to-play clubs)',
        costSensitivity: 0.65,
        geoNote: 'Globally the most accessible sport, yet U.S. youth academies still run heavily on pay-to-play club fees alongside intense worldwide competition for roster spots.'
    },
    tennis: {
        id: 'tennis',
        label: 'Tennis',
        baseHsToProPct: 0.05,
        avgYouthCost: '$12,000–$30,000+/yr (private coaching & ITF travel)',
        costSensitivity: 0.95,
        geoNote: 'Individual sport with no team salary until you crack the Top ~250 worldwide, meaning players self-fund flights, hotels, and coaches for years.'
    },
    golf: {
        id: 'golf',
        label: 'Golf',
        baseHsToProPct: 0.04,
        avgYouthCost: '$10,000–$25,000+/yr (club access, junior tours)',
        costSensitivity: 0.95,
        geoNote: 'Course access, swing coaches, club fittings, and junior tour entry fees create steep upfront barriers, though pro careers last much longer than collision sports.'
    }
};

export const CONTEXT_OPTIONS = {
    income: [
        { id: 'low', label: 'Working-Class (<$55K)', mult: 0.55, finance: +32 },
        { id: 'mid', label: 'Middle Income ($55K–$130K)', mult: 1.0, finance: +14 },
        { id: 'upper', label: 'Upper-Middle ($130K–$250K)', mult: 1.45, finance: -6 },
        { id: 'affluent', label: 'Affluent ($250K+ / Resources)', mult: 1.95, finance: -22 }
    ],
    geography: [
        { id: 'suburbHub', label: 'Major Suburban Travel-Ball Hub', mult: 1.35, note: 'High scout visibility & elite competition.' },
        { id: 'urbanPublic', label: 'Urban Public Courts / City League', mult: 1.05, note: 'Tough daily competition; uneven facilities.' },
        { id: 'rural', label: 'Rural Small Town', mult: 0.65, note: 'Long drives to tournaments; fewer college scouts.' },
        { id: 'academyHub', label: 'Year-Round Warm / Academy Region', mult: 1.55, note: '12-month outdoor training & showcase access.' }
    ],
    support: [
        { id: 'tightKnit', label: 'High Family & Community Support', mult: 1.3, burnout: -10 },
        { id: 'stretched', label: 'Working Parents (Limited Rides/Time)', mult: 0.72, burnout: +12 },
        { id: 'proMentor', label: 'Former College/Pro Athlete Parent or Mentor', mult: 1.75, burnout: -8 }
    ],
    genetics: [
        { id: 'avg', label: 'Average Athletic Build (Pure Hustle)', mult: 0.45 },
        { id: 'strong', label: 'Top 5% Speed / Coordination', mult: 1.4 },
        { id: 'outlier', label: 'Top 1% Pro-Size / Freak Outlier', mult: 3.4 }
    ],
    access: [
        { id: 'seasonal', label: 'School Season Only', mult: 0.75, burnout: -10 },
        { id: 'yearRound', label: 'Year-Round Turf / Indoor Access', mult: 1.35, burnout: +8 }
    ]
};

export const SACRIFICE_DECISIONS = [
    {
        id: 'earlySpec',
        title: '1. Age 11: Single-Sport Specialization vs. Multi-Sport',
        desc: 'A travel coach tells you to quit all other sports at age 11 to play year-round.',
        optA: {
            label: 'Specialize in 1 sport year-round at age 11',
            mult: 0.92,
            injury: +22,
            finance: +12,
            life: -6,
            verdict: 'Often HURTS long-term odds: sports-medicine research links early specialization to higher ACL/overuse injuries and teen burnout.'
        },
        optB: {
            label: 'Play 2–3 sports through age 14, then specialize',
            mult: 1.22,
            injury: -10,
            finance: -4,
            life: +8,
            verdict: 'HELPS: Over 85% of drafted NFL/NBA/MLB athletes played multiple sports in high school, building better agility and healthier joints.'
        }
    },
    {
        id: 'prepAcademy',
        title: '2. Age 16: Move Away to an Elite Prep Academy',
        desc: 'Leave your hometown school and friends to live at a national sports boarding academy.',
        optA: {
            label: 'Move away to a national prep academy',
            mult: 1.42,
            injury: +8,
            finance: +28,
            life: -10,
            verdict: 'HELPS exposure sharply (+42% scout access), but adds major family debt and social isolation.'
        },
        optB: {
            label: 'Stay home, dominate local varsity + targeted camps',
            mult: 0.96,
            injury: -4,
            finance: -8,
            life: +12,
            verdict: 'Balanced call: protects family finances and support network while keeping college scholarship paths wide open.'
        }
    },
    {
        id: 'playInjured',
        title: '3. Senior Showcase: Play Through a Nagging Injury',
        desc: 'College scouts are in the stands, but your hamstring/shoulder is barking loudly.',
        optA: {
            label: 'Tape it up and play through pain for scouts',
            mult: 0.72,
            injury: +34,
            finance: +5,
            life: -8,
            verdict: 'HURTS badly: a minor strain turning into a major ligament tear can end recruitment overnight.'
        },
        optB: {
            label: 'Sit out, rehab properly & send verified film later',
            mult: 1.15,
            injury: -12,
            finance: 0,
            life: +10,
            verdict: 'HELPS: Healthy long-term ceiling beats one compromised showcase game every time.'
        }
    },
    {
        id: 'privateCoaching',
        title: '4. Private Trainers, Nutrition & Film Analysts ($6K/yr)',
        desc: 'Pour family savings into specialized speed, mechanics, and nutrition coaching.',
        optA: {
            label: 'Invest heavily in private coaching & biomechanics',
            mult: 1.32,
            injury: -5,
            finance: +24,
            life: -4,
            verdict: 'HELPS skill polish and mechanics, though financial pressure climbs quickly for middle- and lower-income households.'
        },
        optB: {
            label: 'Rely on school coaches & disciplined solo film study',
            mult: 0.92,
            injury: 0,
            finance: -10,
            life: +10,
            verdict: 'Keeps family debt low; requires extraordinary self-direction to close the mechanics gap.'
        }
    },
    {
        id: 'collegeRoute',
        title: '5. College Decision: D1 Walk-On vs. D2 Playing Time',
        desc: 'Take an unpaid bench walk-on spot at a famous D1 school or start Day 1 on scholarship at D2.',
        optA: {
            label: 'Gamble on unpaid D1 walk-on spot',
            mult: 0.95,
            injury: +4,
            finance: +18,
            life: -5,
            verdict: 'High-risk gamble: elite weight rooms, but without live game film on the field/court, scouts rarely notice bench players.'
        },
        optB: {
            label: 'Take D2/Mid-Major scholarship, dominate & transfer up',
            mult: 1.24,
            injury: -3,
            finance: -15,
            life: +14,
            verdict: 'HELPS in the modern Transfer Portal era: 3,000 real game reps + zero student debt beats sitting on a D1 bench.'
        }
    },
    {
        id: 'backupDegree',
        title: '6. Age 21: All-In Pro Grind vs. Career-Ready Degree',
        desc: 'Skip internships and easy classes to train 6 hours a day, or lock down a strong degree alongside athletics.',
        optA: {
            label: 'Go 100% all-in on pro training (skip career prep)',
            mult: 1.18,
            injury: +8,
            finance: +10,
            life: -30,
            verdict: 'Small boost to pro edge, huge drop in Life-After-Sports security, remember even pro careers average only 3.3–5 years.'
        },
        optB: {
            label: 'Train smart AND finish an employable degree/network',
            mult: 0.98,
            injury: -4,
            finance: -6,
            life: +30,
            verdict: 'Smartest overall trade-off: barely dents pro upside while protecting the next 40 years of your life.'
        }
    }
];
