export const NON_SPORT_TRAITS = [
    { id: 'drama', label: 'Prestige TV Drama & Rivalries' },
    { id: 'strategy', label: 'Chess-Like Strategy & Tactics' },
    { id: 'art', label: 'Choreography, Grace & Art' },
    { id: 'engineering', label: 'Engineering, Speed & Machines' },
    { id: 'ambient', label: 'Ambient Background Chill' },
    { id: 'short', label: 'Short ~2-Hour Commitment' },
    { id: 'noAds', label: 'No Constant Commercials' },
    { id: 'underdog', label: 'Solo Mental Grit & Underdogs' },
    { id: 'scenery', label: 'Global Travel & Outdoor Scenery' }
];

export const TOP_20_SPORTS = [
    {
        rank: 1,
        id: 'soccer',
        name: 'Soccer (Association Football)',
        fans: '~3.5B Global Fans',
        traits: ['drama', 'noAds', 'short', 'strategy'],
        origin: 'Codified in 1863 at a London tavern when English schools wanted one universal set of rules for kicking games played worldwide for centuries.',
        doesForSociety: 'Unites entire nations across class lines with almost zero equipment cost, just a ball and two backpacks for goalposts.',
        doesNotDo: 'Does not immune itself from corruption, sportswashing by wealthy states, or occasional fan hooliganism.',
        firstWatch: 'Watch one Champions League knockout match: 45 uninterrupted minutes per half, zero commercial breaks during play, and pure crowd theater. If you played as a kid and loved it, picking one club to follow makes full obsession a done deal.'
    },
    {
        rank: 2,
        id: 'cricket',
        name: 'Cricket',
        fans: '~2.5B Global Fans',
        traits: ['strategy', 'ambient', 'drama'],
        origin: 'Born in 16th-century rural southeast England as a shepherd\'s pasture game using a curved stick and wooden gate ("wicket"), then spread globally via the British Empire.',
        doesForSociety: 'Acts as a massive cultural unifier across South Asia, Australia, the Caribbean, and the UK, blending patient social gathering with fierce neighborhood joy.',
        doesNotDo: 'Long 5-day Test matches can feel baffling to outsiders, and international revenues concentrate heavily among just three wealthy boards.',
        firstWatch: 'Start with a T20 match (3 hours, big sixes, electric stadium energy), think of it like baseball where hitters can swing 360 degrees around the field.'
    },
    {
        rank: 3,
        id: 'field-hockey',
        name: 'Field Hockey',
        fans: '~2.0B Global Fans',
        traits: ['noAds', 'short', 'strategy'],
        origin: 'Modern rules were organized in late-19th-century England, rooted in ancient stick-and-ball games played from Egypt to Mongolia.',
        doesForSociety: 'Serves as one of the world\'s most gender-balanced Olympic team sports, fostering strong school and club communities across India, Europe, and Oceania.',
        doesNotDo: 'Modern water-based artificial turf makes top-level facilities expensive for lower-income regions.',
        firstWatch: 'Catch an Olympic knockout match, it moves faster than soccer with crisp short passes and dramatic penalty-corner set plays.'
    },
    {
        rank: 4,
        id: 'tennis',
        name: 'Tennis',
        fans: '~1.0B Global Fans',
        traits: ['underdog', 'drama', 'strategy', 'art'],
        origin: 'Evolved from 12th-century French monastic hand-ball ("jeu de paume") into Victorian lawn tennis in the 1870s.',
        doesForSociety: 'A true lifelong sport played from age 6 to 85 that led pro sports in equal Grand Slam prize money for women and men.',
        doesNotDo: 'High private coaching and travel costs make breaking into the pro Top 200 brutally inaccessible for working-class families.',
        firstWatch: 'Watch a Grand Slam 5th set or tiebreak, every point is an isolated 1-on-1 psychological duel with nowhere to hide.'
    },
    {
        rank: 5,
        id: 'volleyball',
        name: 'Volleyball',
        fans: '~900M Global Fans',
        traits: ['short', 'noAds', 'art'],
        origin: 'Invented in 1895 by YMCA director William G. Morgan in Massachusetts as a lower-contact indoor alternative to basketball.',
        doesForSociety: 'Thrives equally in gyms, parks, and beaches worldwide, demanding constant three-touch verbal communication and teamwork.',
        doesNotDo: 'Rarely commands the billionaire TV deals of collision sports despite massive global youth participation.',
        firstWatch: 'Watch Olympic women\'s indoor or beach volleyball: nonstop 8-second rallies, acrobatic dives, and clear momentum swings.'
    },
    {
        rank: 6,
        id: 'table-tennis',
        name: 'Table Tennis (Ping Pong)',
        fans: '~850M Global Fans',
        traits: ['short', 'noAds', 'underdog', 'art'],
        origin: 'Started in 1880s Victorian England as an after-dinner parlor version of lawn tennis using cigar-box lids and champagne corks.',
        doesForSociety: 'Accessible to nearly every age, body type, and disability level, and famously helped thaw U.S.-China Cold War relations ("Ping-Pong Diplomacy").',
        doesNotDo: 'TV cameras often fail to capture just how violently fast the spin curves unless you watch slow-motion replays.',
        firstWatch: 'Watch a 10-minute Olympic singles match, rallies happen at 70 mph from 12 feet back from the table.'
    },
    {
        rank: 7,
        id: 'basketball',
        name: 'Basketball',
        fans: '~825M Global Fans',
        traits: ['drama', 'art', 'short'],
        origin: 'Invented in December 1891 by Dr. James Naismith in Springfield, MA, who nailed two peach baskets to a gym balcony to keep students active indoors during winter.',
        doesForSociety: 'Built one of the world\'s most accessible urban public-park pickup cultures and shaped global music, sneaker design, and youth mentorship.',
        doesNotDo: 'Height genetics remain an unforgiving barrier at the elite level, and late-game foul-fests can drag out the final two minutes.',
        firstWatch: 'Watch the final 6 minutes of a close NBA or March Madness game, you see every player\'s face, emotion, and improvisation up close.'
    },
    {
        rank: 8,
        id: 'baseball',
        name: 'Baseball',
        fans: '~500M Global Fans',
        traits: ['ambient', 'strategy', 'scenery'],
        origin: 'Grew from 18th-century English bat-and-ball games (rounders) into organized New York club rules in the 1840s as cities sought summer civic leisure.',
        doesForSociety: 'Creates an unhurried summer neighborhood soundtrack, a ballpark afternoon invites conversation, radio listening, and multi-generational tradition.',
        doesNotDo: 'Still struggles with youth cost barriers in the U.S. and historically took decades to integrate before Jackie Robinson broke the color line.',
        firstWatch: 'Put a game on in the background on a sunny afternoon or visit a minor-league park, focus on the pitcher-vs.-batter mind game on 3-2 counts.'
    },
    {
        rank: 9,
        id: 'rugby',
        name: 'Rugby (Union & League)',
        fans: '~475M Global Fans',
        traits: ['noAds', 'short', 'drama'],
        origin: 'Evolved in 19th-century English public schools (notably Rugby School in 1823) when players broke from kicking rules to carry the ball in hand.',
        doesForSociety: 'Celebrates fierce respect for referees (players call them "sir" and never argue) and legendary post-match camaraderie between opponents.',
        doesNotDo: 'High-impact tackles carry serious long-term concussion and head-injury risks that the sport is actively trying to reform.',
        firstWatch: 'Try Rugby Sevens (14-minute matches, wide-open sprints, zero pads, nonstop flow) before diving into full 15-a-side matches.'
    },
    {
        rank: 10,
        id: 'golf',
        name: 'Golf',
        fans: '~450M Global Fans',
        traits: ['ambient', 'scenery', 'underdog'],
        origin: 'Originated on 15th-century windswept Scottish coastal links where players hit pebbles over sand dunes with bent wooden clubs.',
        doesForSociety: 'Offers peaceful 4-hour outdoor walks, lifelong playability, and an honor-based self-officiating culture where players call penalties on themselves.',
        doesNotDo: 'Courses consume large amounts of land and water, and private clubs carry a long history of economic and racial exclusion.',
        firstWatch: 'Put Sunday afternoon of The Masters on with the sound low, gorgeous green scenery, whispering announcers, and quiet nervous breakdowns on 6-foot putts.'
    },
    {
        rank: 11,
        id: 'american-football',
        name: 'American Football',
        fans: '~410M Global Fans',
        traits: ['strategy', 'drama'],
        origin: 'Evolved from rugby and soccer at U.S. colleges in the 1880s when Walter Camp introduced the line of scrimmage and four downs.',
        doesForSociety: 'Creates unmatched weekly communal rituals across American towns, colleges, and Sunday living rooms.',
        doesNotDo: 'Heavy TV commercial load (~18 minutes of actual ball-in-play across 3+ hours), taxpayer-funded billionaire stadiums, and severe CTE/brain-injury tolls.',
        firstWatch: 'Watch an NFL RedZone Sunday or playoff 4th quarter and ignore the ball, watch the quarterback and defense shift formations like live chess pieces.'
    },
    {
        rank: 12,
        id: 'formula-1',
        name: 'Motorsport (Formula 1)',
        fans: '~400M Global Fans',
        traits: ['engineering', 'drama', 'scenery', 'noAds', 'short'],
        origin: 'Born from early-1900s European Grand Prix road races testing fledgling automotive engineering, formalized into the F1 World Championship in 1950.',
        doesForSociety: 'Pushes real-world aerodynamics, hybrid efficiency, and crash-safety engineering while uniting global audiences around high-stakes team soap operas.',
        doesNotDo: 'Carries a massive carbon footprint and extreme wealth barrier, even karting into F1 costs millions in family or sponsor backing.',
        firstWatch: 'Watch 2 episodes of Drive to Survive for the team politics, then tune into a Sunday morning race (under 2 hours, zero mid-race commercials on ESPN).'
    },
    {
        rank: 13,
        id: 'boxing',
        name: 'Boxing',
        fans: '~350M Global Fans',
        traits: ['underdog', 'drama', 'art'],
        origin: 'One of the oldest recorded human contests (ancient Mesopotamia and the 688 BC Olympics), modernized by the 1867 Queensberry Rules introducing gloves and rounds.',
        doesForSociety: 'Neighborhood boxing gyms have mentored generations of working-class youth in discipline, fitness, and self-control.',
        doesNotDo: 'Fragmented sanctioning bodies, exploitative promoters, and undeniable long-term brain trauma remain major moral stains.',
        firstWatch: 'Focus on footwork and rhythm rather than knockouts, elite boxing is essentially high-speed physical chess.'
    },
    {
        rank: 14,
        id: 'mma',
        name: 'Mixed Martial Arts (MMA)',
        fans: '~300M Global Fans',
        traits: ['underdog', 'strategy', 'drama'],
        origin: 'Rooted in ancient Greek Pankration and Brazilian Vale Tudo challenges, modernized in the 1990s to test which martial arts worked best against each other.',
        doesForSociety: 'Elevated global respect for grappling, wrestling, and Brazilian Jiu-Jitsu while showcasing elite women headliners on equal main-event footing.',
        doesNotDo: 'Fighter pay remains a tiny fraction of league revenue compared to unionized team sports, and violent spectacle alienates many viewers.',
        firstWatch: 'Watch a championship fight between a striker and a grappler, the constant tension over whether the fight stays standing or hits the mat is pure strategy.'
    },
    {
        rank: 15,
        id: 'athletics',
        name: 'Athletics (Track & Field)',
        fans: '~280M Global Fans',
        traits: ['short', 'underdog', 'art'],
        origin: 'The literal birthplace of organized sport, dating back to the 776 BC Stadion footrace in ancient Olympia testing pure human speed, height, and distance.',
        doesForSociety: 'Requires zero complicated rules and celebrates pure, measurable human potential across every country on earth.',
        doesNotDo: 'Struggles to hold mainstream TV attention between Olympic years and fights ongoing battles against performance-enhancing doping.',
        firstWatch: 'Watch the 400m hurdles or 4x100m relay, zero explanation needed, pure drama from gun to tape in under 50 seconds.'
    },
    {
        rank: 16,
        id: 'swimming',
        name: 'Swimming',
        fans: '~250M Global Fans',
        traits: ['short', 'underdog', 'art'],
        origin: 'Competitive swimming emerged in 1830s Britain as indoor public baths opened, becoming a centerpiece of the first modern Olympics in 1896.',
        doesForSociety: 'Teaches a literal life-saving skill and offers low-impact, lifelong cardiovascular health.',
        doesNotDo: 'Unequal access to public pools leaves major racial and economic gaps in who learns to swim safely.',
        firstWatch: 'Watch a 4x100m freestyle relay at Worlds or the Olympics, the underwater flip-turns and fingernail-margin finishes are electric.'
    },
    {
        rank: 17,
        id: 'cycling',
        name: 'Road Cycling (Tour de France)',
        fans: '~220M Global Fans',
        traits: ['scenery', 'ambient', 'strategy', 'engineering'],
        origin: 'Born in 1903 when a struggling French newspaper invented the Tour de France as a publicity stunt to sell more papers.',
        doesForSociety: 'Showcases breathtaking mountain landscapes and promotes active, low-carbon transportation, plus it is completely free to stand roadside and watch.',
        doesNotDo: 'Historic doping scandals damaged trust, and high-end carbon racing bikes cost more than used cars.',
        firstWatch: 'Put a Tour de France mountain stage on while working or eating breakfast, treat it like a gorgeous travel documentary with hidden team drafting tactics.'
    },
    {
        rank: 18,
        id: 'badminton',
        name: 'Badminton',
        fans: '~210M Global Fans',
        traits: ['short', 'noAds', 'art'],
        origin: 'Derived from "Poona" played in British India in the 1860s and named after the Duke of Beaufort\'s Badminton House estate in England.',
        doesForSociety: 'Hugely popular recreational and pro sport across Asia and Denmark that builds lightning reflexes in a compact neighborhood court.',
        doesNotDo: 'Often dismissed unfairly in the U.S. as a slow backyard picnic game, when pro smashes actually exceed 300 mph.',
        firstWatch: 'Watch 5 minutes of pro men\'s or women\'s doubles highlights, the mid-air speed and defensive reflexes look physically impossible.'
    },
    {
        rank: 19,
        id: 'ice-hockey',
        name: 'Ice Hockey',
        fans: '~200M Global Fans',
        traits: ['noAds', 'drama', 'short'],
        origin: 'Organized indoors in Montreal in 1875, blending Mi\'kmaq stick games and European shinny played on frozen Canadian ponds.',
        doesForSociety: 'Builds fierce winter community identity across cold-climate towns and delivers arguably the fastest live in-person arena atmosphere in sports.',
        doesNotDo: 'Expensive ice rinks and gear create one of the steepest socioeconomic barriers in youth sports.',
        firstWatch: 'Watch one overtime period of the Stanley Cup Playoffs, continuous sudden-death skating where every single shot could end the game.'
    },
    {
        rank: 20,
        id: 'gymnastics',
        name: 'Gymnastics',
        fans: '~190M Global Fans',
        traits: ['art', 'short', 'underdog'],
        origin: 'Rooted in ancient Greek physical education and 19th-century German/Czech Turnverein movement designed for civic strength and discipline.',
        doesForSociety: 'Showcases jaw-dropping intersections of athleticism, music, choreography, and courage, inspiring millions of young athletes worldwide.',
        doesNotDo: 'Historically tolerated abusive coaching cultures and extreme early-youth body pressure that modern reforms are still working to dismantle.',
        firstWatch: 'Watch an All-Around final on floor exercise and balance beam, you don\'t need to know the scoring code to gasp when someone sticks an impossible landing.'
    }
];
