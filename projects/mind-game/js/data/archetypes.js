/**
 * Complete 30-Archetype Ordered Matrix (6 Primary Engines × 5 Secondary Instruments)
 * Primary = what drives your instinct first.
 * Secondary = the gift you naturally reach for to express or amplify it.
 */
export const ARCHETYPES = [
    // =========================================================================
    // GROUP 1: PRIMARY ENGINE = UNCHARTED STRATEGY
    // =========================================================================
    {
        id: 'pattern-alchemist',
        primary: 'strategy',
        secondary: 'creation',
        title: 'The Pattern Alchemist',
        subtitle: 'Turns tangled mysteries into vivid stories, models, and unexpected third options.',
        summary:
            'Understanding the real puzzle always comes first for you, and imagination is how you make that insight impossible to ignore. Instead of handing people dry notes, you turn sharp clarity into stories, sketches, and working examples anyone can feel.',
        orderNote:
            'Because Strategy leads Creation, you start by uncovering what is truly going on underneath, then invent fresh forms to show it clearly.',
        superpower: 'Walking into a confused room and showing a fresh, original way forward nobody else had pictured yet.',
        shadow: 'Repetitive busywork drains you fast. You need room to investigate real puzzles and make things from scratch.',
        horizons: [
            'Creative product design, interactive storytelling, or applied research labs',
            'Leading digital innovation where data and original design live side by side',
            'Independent advising where you solve thorny problems with live demos instead of slide decks'
        ]
    },
    {
        id: 'bridge-strategist',
        primary: 'strategy',
        secondary: 'stewardship',
        title: 'The Bridge-Builder in the Fog',
        subtitle: 'Reads both the hidden puzzle and the unspoken feelings in the room.',
        summary:
            'You spot the real knot before anyone else names it, then use empathy and steady patience to walk divided people toward common ground without making anyone feel cornered.',
        orderNote:
            'Because Strategy leads Stewardship, your compass stays loyal to the honest truth even while you look out for everyone’s dignity.',
        superpower: 'Bringing stubborn, divided groups together around a clear diagnosis when loud authority fails.',
        shadow: 'You can spend so much energy smoothing everyone else’s discomfort that you hesitate to claim the boldest seat for yourself.',
        horizons: [
            'Leading brand, audience, or community strategy across diverse groups',
            'Serving as a trusted right-hand partner guiding a mission-driven leader through complex change',
            'Mediation, organizational change, or human-centered strategy work'
        ]
    },
    {
        id: 'frontier-strategist',
        primary: 'strategy',
        secondary: 'drive',
        title: 'The Zero-G Strategist',
        subtitle: 'Spots the winning angle under pressure and commits without blinking.',
        summary:
            'When the rules suddenly tilt sideways, you study the new room first and then bring decisive nerve to take the winning path while everyone else is still arguing over the old map.',
        orderNote:
            'Because Strategy leads Drive, your boldness is sharp rather than reckless. You push hard only after spotting the real hinge.',
        superpower: 'Cutting straight through noise to name the exact bottleneck, then moving the whole room past it.',
        shadow: 'Moving fast with high standards can feel intense to others. Sharing two sentences of your thinking brings people along with you.',
        horizons: [
            'High-stakes strategy, commercial growth, or competitive problem solving',
            'Architecting major shifts inside fast-moving tech, media, or civic groups',
            'Independent consulting focused on diagnosing and fixing stuck organizations'
        ]
    },
    {
        id: 'unbound-architect',
        primary: 'strategy',
        secondary: 'architecture',
        title: 'The Unbound Architect',
        subtitle: 'Sees the hidden system first, then builds a calm, durable machine to match.',
        summary:
            'You refuse false either-or traps. You spot why smart groups keep tripping over the same upstream snag, then replace chaotic workarounds with clean, repeatable ways of working.',
        orderNote:
            'Because Strategy leads Architecture, you always check whether people are playing the right game before tuning the machinery.',
        superpower: 'Figuring out why talented teams stall and turning tangled habits into calm, dependable progress.',
        shadow: 'Remember that people often need a warm story about why a change helps them before they trust a cleaner system.',
        horizons: [
            'Leading digital transformation, product systems, or modern team workflows',
            'Designing practical tools and clear structures for sprawling organizations',
            'Principal strategy and systems advising across multiple sectors'
        ]
    },
    {
        id: 'horizon-cartographer',
        primary: 'strategy',
        secondary: 'horizon',
        title: 'The Horizon Cartographer',
        subtitle: 'Maps big shifts early and charts calm passages through unfamiliar fog.',
        summary:
            'Uncertainty does not scare you; it intrigues you. While most people cling to yesterday’s map, you connect faint early clues into a clear picture of where a field or community is heading next.',
        orderNote:
            'Because Strategy leads Horizon, you walk into unmapped territory with a sharp analytical compass rather than wandering for pure thrill.',
        superpower: 'Spotting major cultural or industry waves a year or two early and helping people prepare calmly.',
        shadow: 'Seeing three moves ahead can feel lonely if you skip translating your map into one simple step for tomorrow morning.',
        horizons: [
            'Foresight, emerging technology research, or long-range market strategy',
            'Guiding established groups through AI and digital shifts with clear eyes',
            'Exploring and shaping brand-new spaces before formal job titles even exist'
        ]
    },

    // =========================================================================
    // GROUP 2: PRIMARY ENGINE = ALCHEMICAL CREATION
    // =========================================================================
    {
        id: 'mythic-frame-maker',
        primary: 'creation',
        secondary: 'strategy',
        title: 'The Mythic Frame-Maker',
        subtitle: 'Invents original worlds and voices first, then sharpens them with clear intent.',
        summary:
            'Originality is your starting spark. Fresh concepts, vivid language, and unmistakable point of view arrive first, and then your sharp strategic mind shapes them so they genuinely land in the real world.',
        orderNote:
            'Unlike The Pattern Alchemist (Strategy leading Creation), your creative leap comes first and strategy serves to focus and protect it.',
        superpower: 'Breathing fresh, unmistakable identity into tired spaces that everyone else treats as boring.',
        shadow: 'You can resist trimming a rich creative idea for cautious audiences. Pairing your vision with simple real-world proof wins skeptics fast.',
        horizons: [
            'Creative direction, brand storytelling, or editorial product leadership',
            'Shaping original media, public campaigns, or cultural institutions',
            'Running a small creative studio built around sharp ideas and strong voice'
        ]
    },
    {
        id: 'systems-storyteller',
        primary: 'creation',
        secondary: 'stewardship',
        title: 'The Resonant Alchemist',
        subtitle: 'Turns dense reality into warm human meaning that people actually remember.',
        summary:
            'You care deeply about honesty, craft, and how an experience genuinely feels to the person on the other end. You take cold, intimidating material and turn it into something vivid, welcoming, and real.',
        orderNote:
            'Because Creation leads Stewardship, original storytelling and thoughtful craft are your favorite ways to serve and uplift real people.',
        superpower: 'Making complicated topics feel warm, clear, and deeply human without ever talking down to your audience.',
        shadow: 'Watch out for undervaluing your craft or letting others treat clear storytelling as a minor finishing touch.',
        horizons: [
            'Editorial storytelling, documentary media, or mission-driven brand work',
            'Designing welcoming public guides, exhibitions, or community experiences',
            'Creative communications for conservation, arts, education, or civic groups'
        ]
    },
    {
        id: 'audacious-auteur',
        primary: 'creation',
        secondary: 'drive',
        title: 'The Audacious Auteur',
        subtitle: 'Turns bold creative conviction into real, finished work on a big stage.',
        summary:
            'You refuse to leave great ideas gathering dust in a notebook. You pair unmistakable originality with the nerve to claim center stage, gather backing, and push signature work all the way out the door.',
        orderNote:
            'Because Creation leads Drive, you push hard specifically to protect original taste and build work that carries a real fingerprint.',
        superpower: 'Willing bold, memorable projects into existence even when committees prefer safe, forgettable defaults.',
        shadow: 'Strong creative conviction can rub cautious groups the wrong way. Inviting a few allies into the studio early builds fierce defenders.',
        horizons: [
            'Leading flagship creative launches, original studios, or product innovation',
            'Executive producing films, interactive platforms, or cultural ventures',
            'Founding an independent brand or creative venture on your own terms'
        ]
    },
    {
        id: 'clockwork-dreamer',
        primary: 'creation',
        secondary: 'architecture',
        title: 'The Clockwork Dreamer',
        subtitle: 'Pairs wild originality with clean craftsmanship so imaginative ideas actually work.',
        summary:
            'Many dreamers stop at rough sketches and many builders lack spark. You live in both worlds: dreaming up fresh experiences and caring just as much about the clean mechanics that make them run smoothly.',
        orderNote:
            'Because Creation leads Architecture, structure never feels like a cage to you. It is the hidden stagecraft that lets great ideas shine.',
        superpower: 'Building original websites, interactive tools, or creative ecosystems that feel magical on the surface and spotless underneath.',
        shadow: 'Caring about both beauty and mechanics can tempt you to keep tinkering privately instead of letting real people play with version one.',
        horizons: [
            'Creative technology, interactive design systems, or UX engineering',
            'Building original web tools, digital publications, or maker labs',
            'Leading teams where writers, designers, and engineers build together'
        ]
    },
    {
        id: 'luminous-explorer',
        primary: 'creation',
        secondary: 'horizon',
        title: 'The Luminous Explorer',
        subtitle: 'Blends curiosity, play, and reinvention into things nobody has seen yet.',
        summary:
            'You light up at the frontier where new tools, fresh art, and human curiosity collide. You learn fastest by tinkering in the open rather than memorizing someone else’s old manual.',
        orderNote:
            'Because Creation leads Horizon, you wander into unfamiliar territory primarily to synthesize brand-new forms and stories.',
        superpower: 'Catching cultural and creative waves early and building lively experiments long before the crowd arrives.',
        shadow: 'Put light finishing rituals around your favorite ideas so they become lasting assets instead of half-forgotten sketches.',
        horizons: [
            'Applied creative R&D, experimental media, or independent maker studios',
            'Exploring new creative mediums, games, or interactive public art',
            'Guiding curious teams that need fresh sparks and bold new experiments'
        ]
    },

    // =========================================================================
    // GROUP 3: PRIMARY ENGINE = RESONANT STEWARDSHIP
    // =========================================================================
    {
        id: 'diplomatic-oracle',
        primary: 'stewardship',
        secondary: 'strategy',
        title: 'The Diplomatic Oracle',
        subtitle: 'Earns real human trust first, then turns candid listening into sharp direction.',
        summary:
            'People tell you the honest truth quickly because they feel genuinely heard, not judged. That deep ground-level understanding lets you spot what is really broken and guide a group toward smart, lasting choices.',
        orderNote:
            'Unlike The Bridge-Builder in the Fog (Strategy leading Stewardship), human care comes first for you and clear strategy grows directly out of listening.',
        superpower: 'Listening closely enough to hear what people actually need before anyone pitches an answer, then turning that insight into a plan everyone trusts.',
        shadow: 'Watch out for delaying a necessary tough call because you are waiting for every single person in the room to feel completely comfortable.',
        horizons: [
            'Trusted advisor or chief partner to leaders navigating complex human decisions',
            'Leading community, member, or client strategy where long-term trust is everything',
            'Research, coaching, or public-interest leadership grounded in real listening'
        ]
    },
    {
        id: 'lantern-weaver',
        primary: 'stewardship',
        secondary: 'creation',
        title: 'The Lantern Weaver',
        subtitle: 'Protects human belonging first and uses vivid craft to turn shared values into living culture.',
        summary:
            'Your first question is always how real people will feel when they walk through the door. Then you reach for story, atmosphere, and thoughtful design to help communities feel seen, welcome, and proud.',
        orderNote:
            'Unlike The Resonant Alchemist (Creation leading Stewardship), caring for people leads your choices and creative craft serves the community you champion.',
        superpower: 'Turning scattered visitors, neighbors, or coworkers into warm, loyal communities united around genuine meaning.',
        shadow: 'Make sure you also name the concrete results your warmth creates so practical decision-makers appreciate its full value.',
        horizons: [
            'Community building, cultural programming, or audience engagement leadership',
            'Storytelling and brand voice for nonprofits, education, or local ecosystems',
            'Designing welcoming gathering spaces, workshops, or human-first member programs'
        ]
    },
    {
        id: 'velvet-commander',
        primary: 'stewardship',
        secondary: 'drive',
        title: 'The Velvet Commander',
        subtitle: 'Earns fierce loyalty through genuine care, then channels that trust into bold wins.',
        summary:
            'You prove that warmth and ambition belong in the same person. People gladly walk through tough stretches with you because they know you protect their humanity, and you use that trust to reach ambitious goals.',
        orderNote:
            'Because Stewardship leads Drive, you earn followership through fairness and care first, then turn it into confident forward motion.',
        superpower: 'Helping overlooked or worn-out teams rediscover their confidence and pull off results nobody expected.',
        shadow: 'Shielding your people quietly can hide how much heavy lifting you are doing. Let the right people see the wins you are driving.',
        horizons: [
            'Leading creative, editorial, or mission-driven teams that need both heart and spine',
            'Directing growing programs or divisions where retention and results matter equally',
            'Client leadership or community organizing built on fierce mutual respect'
        ]
    },
    {
        id: 'human-architect',
        primary: 'stewardship',
        secondary: 'architecture',
        title: 'The Humane Architect',
        subtitle: 'Designs clear, fair systems that protect people while raising the bar on quality.',
        summary:
            'To you, good structure is an act of kindness. You build clear expectations, fair rhythms, and clean handoffs so creative and technical people can do their best work without burning out.',
        orderNote:
            'Because Stewardship leads Architecture, every system you design starts with protecting human sanity and respect.',
        superpower: 'Turning stressed, chaotic groups into calm, dependable teams that take real pride in their craft.',
        shadow: 'Make sure you also step into big-picture direction rather than only holding up the support beams behind the scenes.',
        horizons: [
            'People-first team operations, editorial systems, or studio management',
            'Redesigning messy publishing or project habits so teams breathe easier',
            'Helping growing organizations scale without losing their soul'
        ]
    },
    {
        id: 'sanctuary-guide',
        primary: 'stewardship',
        secondary: 'horizon',
        title: 'The Sanctuary Guide',
        subtitle: 'Keeps people steady, brave, and whole while leading them across unfamiliar thresholds.',
        summary:
            'Big changes often make people freeze up. You combine deep emotional steadiness with comfort in the unknown, giving nervous groups the courage to step into a new chapter without losing themselves.',
        orderNote:
            'Because Stewardship leads Horizon, you make bold transitions feel human and survivable rather than reckless.',
        superpower: 'Guiding traditional teams smoothly through big technological or life shifts without leaving good people behind.',
        shadow: 'Holding space for everyone else’s nerves during big transitions is heavy work. Guard your own quiet recovery time closely.',
        horizons: [
            'Change leadership, mentoring, or guiding teams through new tools and transitions',
            'Teaching, coaching, or helping people navigate career and life reinventions',
            'Leading human-centered adoption inside schools, nonprofits, or growing companies'
        ]
    },

    // =========================================================================
    // GROUP 4: PRIMARY ENGINE = SOVEREIGN DRIVE
    // =========================================================================
    {
        id: 'chessboard-captain',
        primary: 'drive',
        secondary: 'strategy',
        title: 'The Chessboard Captain',
        subtitle: 'Steps straight into ownership first, then outthinks entrenched rooms with smart bets.',
        summary:
            'Real stakes, clear goals, and genuine authority wake you up. Once you claim responsibility for an outcome, you pair your competitive drive with sharp selectivity to win rooms others assume are locked.',
        orderNote:
            'Unlike The Zero-G Strategist (Strategy leading Drive), ownership and momentum come first for you, and strategy is the sharpest tool you use to win.',
        superpower: 'Walking into stuck, competitive arenas and capturing real ground faster than anyone thought possible.',
        shadow: 'Slow consensus meetings test your patience. Spend just enough time winning key allies early so friction never trips you up later.',
        horizons: [
            'Growth leadership, business development, or running a commercial practice',
            'Leading ambitious expansions, partnerships, or competitive strategy',
            'Entrepreneurship or senior leadership with direct ownership of outcomes'
        ]
    },
    {
        id: 'category-breaker',
        primary: 'drive',
        secondary: 'creation',
        title: 'The Category Breaker',
        subtitle: 'Refuses small, safe templates and uses bold originality to shake up sleepy rooms.',
        summary:
            'You have zero interest in blending into the wallpaper or waiting for permission. You lead with fearless momentum and wield fresh storytelling, original ideas, and sharp positioning to reset the conversation.',
        orderNote:
            'Unlike The Audacious Auteur (Creation leading Drive), winning a bigger arena drives you first, and bold creativity is how you break through.',
        superpower: 'Launching unforgettable projects and pitches that immediately change how people talk about a space.',
        shadow: 'Charging ahead with big creative bets can leave small practical details trailing behind. Pair up with a steady builder you trust.',
        horizons: [
            'Brand leadership, bold campaign creation, or launching new offerings',
            'Starting an independent studio, media brand, or challenger venture',
            'Pitching and shaping brand-new seats inside ambitious organizations'
        ]
    },
    {
        id: 'coalition-forger',
        primary: 'drive',
        secondary: 'stewardship',
        title: 'The Coalition Forger',
        subtitle: 'Claims ambitious goals out front by uniting diverse allies and clearing roadblocks.',
        summary:
            'You love big, meaningful targets and know that big wins take coalitions, not lone wolves. You take real responsibility at the front while building loyal alliances that hold together under pressure.',
        orderNote:
            'Unlike The Velvet Commander (Stewardship leading Drive), the bold mission target leads first, and caring for allies is how you mobilize people to reach it.',
        superpower: 'Turning separate departments, partners, or community groups into one energized front chasing a shared win.',
        shadow: 'When deadlines heat up, pause long enough to make sure allies still feel genuinely heard rather than just recruited.',
        horizons: [
            'Advocacy campaigns, strategic partnerships, or public-interest leadership',
            'Directing multi-team initiatives, fundraising drives, or community coalitions',
            'Leading organizations where external relationships and bold goals collide'
        ]
    },
    {
        id: 'calm-commander',
        primary: 'drive',
        secondary: 'architecture',
        title: 'The Calm Commander',
        subtitle: 'Turns stalled ambition into disciplined, high-trust follow-through.',
        summary:
            'You pair clear ownership with sturdy practical backbone. You love concrete goals, honest math, and building clean operating rhythms that deliver big wins without constant chaos.',
        orderNote:
            'Because Drive leads Architecture, you build structure strictly to help people hit bigger goals, never red tape for its own sake.',
        superpower: 'Walking into scattered, overcommitted groups and giving them focus, momentum, and genuine confidence.',
        shadow: 'Be careful not to get so reliable at fixing today’s engine that you forget to ask whether you want a bigger horizon.',
        horizons: [
            'Operations leadership, general management, or running large multi-team programs',
            'Directing high-volume publishing, marketing, or production engines',
            'Turning big organizational visions into clear, repeatable quarterly progress'
        ]
    },
    {
        id: 'sovereign-pathfinder',
        primary: 'drive',
        secondary: 'horizon',
        title: 'The Sovereign Pathfinder',
        subtitle: 'Outgrows rigged games and claims larger rooms through sheer nerve and agency.',
        summary:
            'You are wired for real autonomy, bigger stakes, and unmapped territory. When an old room starts feeling too small for who you are, you do not wait to be invited—you redesign the path and move.',
        orderNote:
            'Because Drive leads Horizon, your hunger for freedom and meaningful impact pulls you boldly into unfamiliar arenas.',
        superpower: 'Breaking inertia, stepping into intimidating new spaces, and turning bold personal bets into real momentum.',
        shadow: 'You can outpace slower groups around you. Bringing a couple of key allies into your vision early multiplies what you can build.',
        horizons: [
            'Launching new ventures, leading bold pivots, or designing your own role',
            'Independent consulting or part-time leadership across multiple worlds',
            'Stepping up into general management or founding something of your own'
        ]
    },

    // =========================================================================
    // GROUP 5: PRIMARY ENGINE = SYSTEMS ARCHITECTURE
    // =========================================================================
    {
        id: 'master-systems-steward',
        primary: 'architecture',
        secondary: 'strategy',
        title: 'The Master Systems Steward',
        subtitle: 'Builds rock-solid engines first, then spots hidden leverage from how things actually run.',
        summary:
            'You trust what holds up under real daily load. Because you understand how tools, workflows, and details genuinely behave on the ground, you see smart strategic moves that armchair theorists miss completely.',
        orderNote:
            'Unlike The Unbound Architect (Strategy leading Architecture), hands-on structural mastery comes first and grounds your bigger vision.',
        superpower: 'Turning fragile, duct-taped setups into clean foundations that quietly unlock whole new possibilities.',
        shadow: 'Do not wait until every single gear is spotless before sharing your bigger strategic instincts with leadership.',
        horizons: [
            'Platform architecture, digital infrastructure, or complex systems leadership',
            'Modernizing legacy tools and publishing systems for large institutions',
            'Advising organizations on how to turn technical foundations into real growth'
        ]
    },
    {
        id: 'precision-artisan',
        primary: 'architecture',
        secondary: 'creation',
        title: 'The Precision Artisan',
        subtitle: 'Uses clean structure and thoughtful detail as a canvas for refined, lasting craft.',
        summary:
            'To you, solid engineering and great beauty are the same discipline. You build dependable foundations, accessible designs, and thoughtful touches that quietly elevate everything resting on them.',
        orderNote:
            'Unlike The Clockwork Dreamer (Creation leading Architecture), structural reliability comes first, and originality blooms inside clean craft.',
        superpower: 'Shipping polished, accessible products and experiences where beauty never gets in the way of usability.',
        shadow: 'High craft standards can stretch timelines if you polish forever. Decide what "strong enough to share" looks like early.',
        horizons: [
            'UX engineering, accessibility leadership, or digital product craft',
            'Design systems, front-end architecture, or high-craft editorial engineering',
            'Building enduring tools, books, or creative spaces where detail matters'
        ]
    },
    {
        id: 'quiet-pillar',
        primary: 'architecture',
        secondary: 'stewardship',
        title: 'The Quiet Pillar',
        subtitle: 'Steadies chaotic spaces with fair rituals and clean handoffs so everyone can breathe.',
        summary:
            'When everything around a group feels frantic and reactive, you bring grounded order. You build predictable habits, fair standards, and clear documentation that quietly earn deep gratitude from everyone around you.',
        orderNote:
            'Unlike The Humane Architect (Stewardship leading Architecture), building dependable structure is your first instinct, and human peace is its finest reward.',
        superpower: 'Eliminating endless fire drills so creative and technical people can finally focus on work that matters.',
        shadow: 'Because you keep things running smoothly without drama, leaders can overlook your impact unless you clearly show what you prevented.',
        horizons: [
            'Team operations, publishing management, or studio production leadership',
            'Building calm, reliable internal systems for nonprofits, schools, or agencies',
            'Being the steady anchor behind fast-moving creative or research teams'
        ]
    },
    {
        id: 'turnaround-operator',
        primary: 'architecture',
        secondary: 'drive',
        title: 'The Turnaround Operator',
        subtitle: 'Walks into overstretched, tangled machines and steadily converts chaos into results.',
        summary:
            'You are at your best when handed a sprawling, messy operation with real stakes. You inspect every gear, clear out wasted motion, and drive steady, measurable improvement month after month.',
        orderNote:
            'Unlike The Calm Commander (Drive leading Architecture), structural mastery leads your approach, backed by strong follow-through.',
        superpower: 'Rescuing stalled multi-team projects, cutting needless waste, and hitting tough goals reliably.',
        shadow: 'Fixing broken machines can become addictive. Make sure the rescues you pick actually give you real growth and reward.',
        horizons: [
            'Rescuing and scaling complex operations or multi-team delivery programs',
            'Senior operational leadership inside growing companies or large institutions',
            'Hands-on restructuring and systems advising for teams outgrowing old habits'
        ]
    },
    {
        id: 'scaffolding-pioneer',
        primary: 'architecture',
        secondary: 'horizon',
        title: 'The Scaffolding Pioneer',
        subtitle: 'Builds the practical rails and standards that make wild new frontiers usable for everyone.',
        summary:
            'Hype fades fast without sturdy tracks. You enjoy stepping into brand-new spaces—like emerging tech, fresh digital platforms, or modern civic tools—and building the first clean standards others can rely on.',
        orderNote:
            'Because Architecture leads Horizon, you tame unfamiliar territory by turning messy experiments into trustworthy, durable foundations.',
        superpower: 'Bridging wild early experimentation and real-world reliability so everyday teams can adopt new ideas safely.',
        shadow: 'Leave loose seams in your early structures so they can bend and grow as the new frontier keeps changing.',
        horizons: [
            'Practical AI workflow design, digital standards, or emerging platform operations',
            'Building the first dependable tools and guides inside a brand-new field',
            'Technical architecture for forward-looking media, civic, or startup teams'
        ]
    },

    // =========================================================================
    // GROUP 6: PRIMARY ENGINE = HORIZON TOLERANCE
    // =========================================================================
    {
        id: 'frontier-navigator',
        primary: 'horizon',
        secondary: 'strategy',
        title: 'The Frontier Navigator',
        subtitle: 'Moves straight toward shifting ground and spots clear paths while others freeze.',
        summary:
            'Where other people wait for certainty, shifting rules switch your mind into high gear. You step directly into unfamiliar territory and rapidly read the new landscape into smart, clear choices.',
        orderNote:
            'Unlike The Horizon Cartographer (Strategy leading Horizon), appetite for unmapped ground pulls you forward first, and strategy keeps you sharp once you arrive.',
        superpower: 'Thriving during big industry pivots, fresh chapters, and fast-moving shifts where old habits stop working.',
        shadow: 'Once a new world settles into routine, your energy can dip. Look for paths that have regular reinvention built into them.',
        horizons: [
            'Leading pivots, innovation efforts, or cross-industry strategy work',
            'Stepping into new sectors as a fresh-eyed strategist and problem solver',
            'Emerging product strategy where the map gets redrawn every year'
        ]
    },
    {
        id: 'wild-prototype-maker',
        primary: 'horizon',
        secondary: 'creation',
        title: 'The Wild Prototype Maker',
        subtitle: 'Lives at the creative edge, learning unfamiliar worlds by building live experiments fast.',
        summary:
            'You do not learn a new arena by reading a dry textbook. You jump straight into the sandbox and build something real by Friday. Your curiosity and creative speed turn strange new ground into tangible proof.',
        orderNote:
            'Unlike The Luminous Explorer (Creation leading Horizon), the pull of uncharted ground sparks first, and hands-on making is how you explore it.',
        superpower: 'Going from zero familiarity to a working, shareable experiment faster than most groups finish planning a meeting.',
        shadow: 'Pick one or two favorite experiments to polish into signature showcases instead of scattering energy across ten unfinished sparks.',
        horizons: [
            'Rapid prototyping, creative labs, or independent interactive building',
            'Experimental product design, creative coding, or media R&D',
            'Venture building where live demos matter more than long proposals'
        ]
    },
    {
        id: 'compassionate-scout',
        primary: 'horizon',
        secondary: 'stewardship',
        title: 'The Compassionate Scout',
        subtitle: 'Ventures ahead into intimidating change and brings back warm, human maps.',
        summary:
            'You have the rare nerve to explore unfamiliar territory first and the empathy to remember what it felt like to be a beginner. You turn intimidating shifts into welcoming paths everyday people can trust.',
        orderNote:
            'Unlike The Sanctuary Guide (Stewardship leading Horizon), personal curiosity sends you out ahead first, and your care brings everyone safely along.',
        superpower: 'Demystifying scary shifts—like new technology, career pivots, or big life changes—so real people feel capable instead of left behind.',
        shadow: 'Avoid getting stuck endlessly reassuring cautious crowds when part of you is eager to scout the next ridge.',
        horizons: [
            'Public education, digital literacy, or human-centered tech guidance',
            'Teaching, writing, or mentoring people through big personal and career transitions',
            'Civic or community innovation focused on making new tools approachable for all'
        ]
    },
    {
        id: 'frontier-catalyst',
        primary: 'horizon',
        secondary: 'drive',
        title: 'The Frontier Catalyst',
        subtitle: 'Spots the next wave early and supplies the nerve to turn bold bets into reality.',
        summary:
            'Uncharted territory pulls at you, and you are never satisfied just watching from the shore. You bring the courage to back unproven bets, walk into brand-new fields as a confident outsider, and carve out seats that did not exist before.',
        orderNote:
            'Unlike The Sovereign Pathfinder (Drive leading Horizon), curiosity for the unmapped edge sparks first, and decisive nerve turns discovery into reality.',
        superpower: 'Breaking past narrow expectations and convincing cautious people to back bold, next-chapter ideas.',
        shadow: 'Anchor your wildest frontier ideas in one small, concrete proof point so cautious partners feel safe saying yes.',
        horizons: [
            'New ventures, launching fresh initiatives, or carving out custom leadership roles',
            'Independent advising for groups ready to try something genuinely new',
            'Entrepreneurial projects that cross traditional boundaries'
        ]
    },
    {
        id: 'adaptive-builder',
        primary: 'horizon',
        secondary: 'architecture',
        title: 'The Adaptive Builder',
        subtitle: 'Thrives when gravity shifts by snapping together nimble systems that bend without breaking.',
        summary:
            'When the floor tilts ninety degrees, you neither panic nor cling to rigid old habits. You enjoy fluid environments and naturally assemble lightweight, sturdy ways of working that evolve cleanly as conditions change.',
        orderNote:
            'Unlike The Scaffolding Pioneer (Architecture leading Horizon), comfort with constant change leads first, and modular building keeps your footing solid.',
        superpower: 'Standing up nimble, zero-bloat systems for fast-changing teams, early projects, and unpredictable moments.',
        shadow: 'Jot down a few clear notes on how your flexible setup works so others can step in smoothly whenever you move on.',
        horizons: [
            'Flexible operations for startups, rapid-response teams, or creative studios',
            'Building modular digital tools and lightweight workflows from scratch',
            'Helping nimble projects scale cleanly without turning stiff or bureaucratic'
        ]
    }
];
