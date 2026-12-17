/**
 * Complete 30-Archetype Ordered Matrix (6 Primary Engines × 5 Secondary Instruments)
 * Primary = what drives your instinct and identity first.
 * Secondary = the instrument you instinctively reach for to express or amplify it.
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
        subtitle: 'Turns complex intelligence into vivid prototypes, stories, and third options.',
        summary:
            'Diagnosis comes first for you—and imagination is how you make that diagnosis impossible to ignore. Rather than handing executives a dry spreadsheet, you fuse sharp analytical clarity into stories, metaphors, and working proofs-of-concept.',
        orderNote:
            'Because Strategy leads Creation, you start with the underlying structural truth and invent original forms to express it—not art for its own sake.',
        superpower: 'Walking into a complex room and showing—not just arguing—a fresh solution nobody else imagined.',
        shadow: 'Routine maintenance drains you fast; you need high-agency environments where invention is rewarded.',
        horizons: [
            'Chief Experience / Digital Innovation Officer',
            'Head of Strategic Narrative & Interactive Product R&D',
            'Executive Solution-Selling Advisor (B2B / Civic Tech)'
        ]
    },
    {
        id: 'bridge-strategist',
        primary: 'strategy',
        secondary: 'stewardship',
        title: 'The Bridge-Builder in the Fog',
        subtitle: 'Reads both the chessboard and the unspoken human currents in the room.',
        summary:
            'You see the true bottleneck before anyone else names it, then use empathy and psychological safety to walk divided stakeholders toward alignment without triggering defensiveness.',
        orderNote:
            'Because Strategy leads Stewardship, your compass stays anchored to the hardest truth—even as you protect human dignity along the way.',
        superpower: 'Aligning divided stakeholders around a shared diagnosis when loud authority fails.',
        shadow: 'Can spend too much energy protecting everyone else’s comfort before claiming your own bold seat.',
        horizons: [
            'VP of Strategy, Brand & Stakeholder Experience',
            'Chief of Staff / Transformation Partner to a CEO',
            'Executive Organizational Change & Advisory Lead'
        ]
    },
    {
        id: 'frontier-strategist',
        primary: 'strategy',
        secondary: 'drive',
        title: 'The Zero-G Strategist',
        subtitle: 'Spots the winning angle under pressure and commits decisively.',
        summary:
            'Like Ender realizing the enemy’s gate is down, you dissect the rules of a rigged room first and then bring decisive agency to execute the winning move while competitors are still debating.',
        orderNote:
            'Because Strategy leads Drive, your boldness is calculated rather than reckless—you press the gas only after seeing the real lever.',
        superpower: 'Cutting through noise to name the exact bottleneck—and leading the room straight through it.',
        shadow: 'High standards and fast synthesis can feel intense to peers; narrating your thought process builds instant allies.',
        horizons: [
            'VP of Corporate Strategy & Commercial Growth',
            'Principal Solution Architect / Executive Advisor',
            'Head of AI Transformation & Digital Strategy'
        ]
    },
    {
        id: 'unbound-architect',
        primary: 'strategy',
        secondary: 'architecture',
        title: 'The Unbound Architect',
        subtitle: 'Sees the hidden system, then builds the durable machine to match.',
        summary:
            'You operate like an executive systems thinker who refuses false binaries. You spot upstream structural flaws quickly and translate messy ambiguity into clean, repeatable operating engines.',
        orderNote:
            'Because Strategy leads Architecture, you question whether the right game is being played before you ever optimize the workflow.',
        superpower: 'Diagnosing why smart organizations stall—and turning tangled workflows into calm, measurable leverage.',
        shadow: 'Can occasionally underestimate how much emotional storytelling people need before they trust a cleaner system.',
        horizons: [
            'VP of Digital Transformation / Enterprise Operations',
            'Principal Strategy & Systems Advisory Consultant',
            'Head of Product Operations & AI Workflow Architecture'
        ]
    },
    {
        id: 'horizon-cartographer',
        primary: 'strategy',
        secondary: 'horizon',
        title: 'The Horizon Cartographer',
        subtitle: 'Maps emerging shifts three moves early and charts clear passages through the fog.',
        summary:
            'Your mind treats uncertainty as a puzzle to decode ahead of the market. While legacy organizations cling to last year’s playbook, you connect faint signals into a calm, navigable map of what comes next.',
        orderNote:
            'Because Strategy leads Horizon, you enter uncharted territory with a sharp analytical compass rather than wandering for pure thrill.',
        superpower: 'Spotting structural industry disruptions 12–24 months early and positioning leaders ahead of the wave.',
        shadow: 'Seeing three moves ahead can feel lonely if you skip translating your map into next Tuesday’s first step.',
        horizons: [
            'VP of Foresight, Market Strategy & Emerging Tech',
            'Principal AI & Sector Disruption Advisor',
            'Head of New Market Architecture & Strategic Bets'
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
        subtitle: 'Invents original worlds and narratives first, then sharpens them with surgical intent.',
        summary:
            'Originality is your starting spark—you see fresh concepts, voices, and category-defining ideas instinctively, then apply rigorous strategic framing so your creative vision wins executive rooms and budgets.',
        orderNote:
            'Unlike The Pattern Alchemist (Strategy → Creation), your creative leap arrives first and strategy serves to focus and defend it.',
        superpower: 'Reframing tired categories with unmistakable creative identity that competitors cannot copy.',
        shadow: 'Can resist shrinking a rich creative vision to fit cautious stakeholders—pair your spark with crisp business proof.',
        horizons: [
            'Chief Brand & Creative Strategy Officer',
            'VP of Editorial Product, Storytelling & Positioning',
            'Founder / Principal of a Strategic Creative Studio'
        ]
    },
    {
        id: 'systems-storyteller',
        primary: 'creation',
        secondary: 'stewardship',
        title: 'The Resonant Alchemist',
        subtitle: 'Translates dense reality into human meaning that moves hearts and budgets.',
        summary:
            'You care deeply about craft, authenticity, and how work actually feels to the people it touches. You turn cold technical or institutional material into living experiences people remember and rally behind.',
        orderNote:
            'Because Creation leads Stewardship, you use original craft and emotional storytelling as your primary vehicle for serving real people.',
        superpower: 'Making intimidating ideas feel warm, obvious, and unmistakably human—without dumbing them down.',
        shadow: 'Guard against underpricing your craft or letting others treat your strategic clarity as mere "polish."',
        horizons: [
            'VP of Brand, Narrative & Audience Experience',
            'Head of Creative Product & Community Storytelling',
            'Executive Communications & Civic Innovation Director'
        ]
    },
    {
        id: 'audacious-auteur',
        primary: 'creation',
        secondary: 'drive',
        title: 'The Audacious Auteur',
        subtitle: 'Turns unmistakable creative conviction into flagship offerings and commercial momentum.',
        summary:
            'You refuse to leave great ideas sitting politely in a sketchbook. You combine bold originality with the executive drive to claim center stage, rally resources, and ship signature work at scale.',
        orderNote:
            'Because Creation leads Drive, you push hard specifically to protect original vision and build things that carry a distinct fingerprint.',
        superpower: 'Willing bold, high-taste concepts into reality even when committees prefer safe, forgettable defaults.',
        shadow: 'Strong creative conviction can clash with consensus cultures—bring allies into the studio early enough to co-own the win.',
        horizons: [
            'VP of Creative Direction & Product Innovation',
            'Executive Producer / Head of Flagship Ventures',
            'Founder / Brand-Led Commercial Principal'
        ]
    },
    {
        id: 'clockwork-dreamer',
        primary: 'creation',
        secondary: 'architecture',
        title: 'The Clockwork Dreamer',
        subtitle: 'Pairs boundless originality with structural craft so wild concepts actually ship and scale.',
        summary:
            'Many dreamers stall at sketches and many operators lack spark—you bridge both. You conjure fresh ideas and immediately care about the clean mechanics, design systems, and workflows that make them real.',
        orderNote:
            'Because Creation leads Architecture, systems are never rigid cages for you—they are the stage machinery that keeps great craft alive.',
        superpower: 'Building original interactive products, content ecosystems, and design systems that look effortless and run cleanly.',
        shadow: 'High craft standards on both concept and mechanics can tempt you into over-building before testing with real users.',
        horizons: [
            'VP of Design Systems, UX & Creative Technology',
            'Head of Product Experience & Editorial Engineering',
            'Principal Interactive R&D Architect'
        ]
    },
    {
        id: 'luminous-explorer',
        primary: 'creation',
        secondary: 'horizon',
        title: 'The Luminous Explorer',
        subtitle: 'Fuses curiosity, play, and reinvention into uncharted offerings.',
        summary:
            'You are happiest at the frontier—where new tools, cultural shifts, and human questions collide. You learn fastest by building live experiments rather than reading old playbooks.',
        orderNote:
            'Because Creation leads Horizon, you explore unfamiliar worlds primarily to synthesize brand-new forms nobody has seen yet.',
        superpower: 'Spotting cultural and technological waves early and prototyping what comes next before competitors react.',
        shadow: 'Build lightweight finishing rhythms so your best prototypes turn into lasting career assets.',
        horizons: [
            'Head of Innovation Labs / Applied R&D',
            'Creative Technologist & Product Strategy Lead',
            'Independent Studio Founder / Advisory Builder'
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
        subtitle: 'Leads with deep human trust, then guides complex rooms toward clear-eyed breakthroughs.',
        summary:
            'People open up to you first because they feel genuinely understood—and that candid trust gives you access to real ground truth no consultant ever sees, letting you craft razor-sharp strategy.',
        orderNote:
            'Unlike The Bridge-Builder in the Fog (Strategy → Stewardship), human trust is your primary lens and strategic diagnosis grows out of listening.',
        superpower: 'Uncovering the unspoken organizational truth through Habit 5 listening—and turning it into consensus strategy.',
        shadow: 'Watch for delaying a hard strategic call because you are waiting for 100% of the room to feel completely ready.',
        horizons: [
            'VP of Stakeholder Strategy & Executive Advisory',
            'Chief of Staff / Senior Partner to a Nonprofit or Enterprise CEO',
            'Head of Enterprise Customer & Community Strategy'
        ]
    },
    {
        id: 'lantern-weaver',
        primary: 'stewardship',
        secondary: 'creation',
        title: 'The Lantern Weaver',
        subtitle: 'Protects human belonging first and uses vivid craft to turn quiet values into living culture.',
        summary:
            'Your first instinct is to ask how real people experience the world—then you reach for story, voice, and thoughtful design to make communities feel seen, energized, and proud to belong.',
        orderNote:
            'Unlike The Resonant Alchemist (Creation → Stewardship), community care leads your choices and creative craft serves the people you champion.',
        superpower: 'Turning fragmented audiences, members, or employees into loyal, high-trust communities around shared purpose.',
        shadow: 'Ensure you claim clear business/mission metrics for community trust so leadership funds your work at an executive tier.',
        horizons: [
            'VP of Community, Culture & Mission Storytelling',
            'Chief Audience / Member Experience Officer',
            'Head of Purpose-Driven Brand & Public Engagement'
        ]
    },
    {
        id: 'velvet-commander',
        primary: 'stewardship',
        secondary: 'drive',
        title: 'The Velvet Commander',
        subtitle: 'Rallies fierce loyalty through genuine care, then channels that trust into decisive wins.',
        summary:
            'You prove that warmth and ambition are not opposites. Teams run through walls for you because they know you protect their humanity—and you use that earned trust to push for bold, high-stakes results.',
        orderNote:
            'Because Stewardship leads Drive, you earn followership through trust and fairness first, then convert it into fearless execution.',
        superpower: 'Elevating underappreciated teams into confident, high-performing units that punch far above their weight.',
        shadow: 'Absorbing team friction personally can hide how much executive lift you are carrying—make your impact visible upward.',
        horizons: [
            'SVP / VP of People-First Commercial or Mission Operations',
            'Executive Director / General Manager of a High-Growth Division',
            'VP of Client Success & Enterprise Account Leadership'
        ]
    },
    {
        id: 'human-architect',
        primary: 'stewardship',
        secondary: 'architecture',
        title: 'The Humane Architect',
        subtitle: 'Designs systems that protect people while elevating quality.',
        summary:
            'You believe great operations are an act of care. You naturally build clear guardrails, fair workflows, and transparent expectations so creative and technical teams do their best work sustainably.',
        orderNote:
            'Because Stewardship leads Architecture, every workflow you build starts with protecting human sanity and dignity.',
        superpower: 'Turning burned-out, reactive departments into resilient teams with unmistakable standards.',
        shadow: 'Ensure you also claim strategic revenue/mission seats—not only internal support roles.',
        horizons: [
            'VP of People-First Operations & Enablement',
            'VP of Content Systems, Culture & Governance',
            'Organizational Design & Transformation Lead'
        ]
    },
    {
        id: 'sanctuary-guide',
        primary: 'stewardship',
        secondary: 'horizon',
        title: 'The Sanctuary Guide',
        subtitle: 'Keeps people steady, brave, and whole while leading them into unfamiliar territory.',
        summary:
            'Major change scares most teams into freezing. You combine deep relational steadiness with genuine comfort in ambiguity, giving nervous organizations the psychological safety to cross big thresholds.',
        orderNote:
            'Because Stewardship leads Horizon, you make bold transitions feel survivable and human rather than reckless.',
        superpower: 'Guiding legacy teams smoothly through AI adoption, restructures, or reinvention without losing top talent.',
        shadow: 'Holding space for everyone’s anxiety during big change is heavy work—guard your own recovery boundaries fiercely.',
        horizons: [
            'VP of Change Management & Workforce Transformation',
            'Head of AI Enablement & Human-Centered Adoption',
            'Executive Coach & Organizational Transition Partner'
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
        subtitle: 'Steps straight into ownership first, then outmaneuvers entrenched competition with asymmetric bets.',
        summary:
            'You are energized by high stakes, clear scoreboards, and real authority. Once you claim ownership of an outcome, you pair that competitive drive with sharp strategic selectivity to win bigger rooms.',
        orderNote:
            'Unlike The Zero-G Strategist (Strategy → Drive), ownership and momentum come first—and strategy is your sharpest weapon to win the board.',
        superpower: 'Stepping into stagnant or fiercely competitive arenas and capturing decisive ground fast.',
        shadow: 'Slow consensus cycles frustrate you—invest just enough upfront alignment so internal politics never undercut your wins.',
        horizons: [
            'Chief Growth Officer / VP of Commercial Strategy',
            'Managing Director / Practice Lead (Advisory or Agency)',
            'Head of Revenue Expansion & Strategic Partnerships'
        ]
    },
    {
        id: 'category-breaker',
        primary: 'drive',
        secondary: 'creation',
        title: 'The Category Breaker',
        subtitle: 'Refuses incremental playbooks—uses relentless agency to force original ideas into the arena.',
        summary:
            'You have zero appetite for blending in or waiting for permission. You lead with bold ambition and wield original storytelling, products, and positioning to disrupt sleepy markets on your own terms.',
        orderNote:
            'Unlike The Audacious Auteur (Creation → Drive), winning a bigger arena drives you first—and bold creativity is how you smash through.',
        superpower: 'Launching unmistakable initiatives and pitches that immediately change the conversation in an industry.',
        shadow: 'Moving at high velocity with bold ideas can leave operational details trailing behind—pair with strong systems partners.',
        horizons: [
            'Chief Marketing & Brand Officer (CMO)',
            'VP of Product Marketing & Category Creation',
            'Entrepreneur-in-Residence / Venture Builder'
        ]
    },
    {
        id: 'coalition-forger',
        primary: 'drive',
        secondary: 'stewardship',
        title: 'The Coalition Forger',
        subtitle: 'Takes command of ambitious outcomes by uniting diverse allies and clearing roadblocks.',
        summary:
            'You love big, consequential goals—and you know big wins take coalitions, not solo heroes. You claim accountability at the front while building loyal, cross-functional alliances that stick together under fire.',
        orderNote:
            'Unlike The Velvet Commander (Stewardship → Drive), the bold mission target leads first—and coalition care is how you mobilize people to hit it.',
        superpower: 'Turning siloed departments, boards, or external partners into one energized front moving toward a shared goal.',
        shadow: 'When urgency spikes, make sure allies still feel genuinely heard rather than merely enlisted.',
        horizons: [
            'VP of Strategic Partnerships, Advocacy & Growth',
            'Executive Director / Chief External Affairs Officer',
            'VP of Cross-Functional Delivery & Enterprise Accounts'
        ]
    },
    {
        id: 'calm-commander',
        primary: 'drive',
        secondary: 'architecture',
        title: 'The Calm Commander',
        subtitle: 'Turns stalled ambition into disciplined, high-trust execution.',
        summary:
            'You blend executive ownership with operational backbone. You love clear stakes, concrete math, and building disciplined operating systems that deliver big wins without chaos.',
        orderNote:
            'Because Drive leads Architecture, you build systems strictly to accelerate major outcomes—never bureaucracy for bureaucracy’s sake.',
        superpower: 'Taking chaotic, overcommitted organizations and giving them focus, cadence, and executive confidence.',
        shadow: 'Watch for becoming so reliable at fixing today’s engine that you forget to ask if you want a bigger horizon.',
        horizons: [
            'Chief Operating Officer / VP of Operations',
            'SVP of Integrated Marketing & Content Operations',
            'Enterprise Program & Delivery Executive'
        ]
    },
    {
        id: 'sovereign-pathfinder',
        primary: 'drive',
        secondary: 'horizon',
        title: 'The Sovereign Pathfinder',
        subtitle: 'Outgrows rigged games and claims higher rooms through sheer agency.',
        summary:
            'You are wired for bigger stakes, real autonomy, and unmapped territory. When an old container gets too small, you do not wait to be picked—you redesign the wager and claim your seat.',
        orderNote:
            'Because Drive leads Horizon, your appetite for agency and bigger outcomes pulls you boldly into brand-new arenas.',
        superpower: 'Breaking organizational inertia, stepping into intimidating arenas, and turning bold bets into movement.',
        shadow: 'Can outrun slower institutions; pairing your velocity with crisp stakeholder buy-in multiplies your reach.',
        horizons: [
            'General Manager / VP of Growth & New Ventures',
            'Fractional Executive & Solution-Selling Principal',
            'Founder / Head of a Mission-Driven Product Line'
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
        subtitle: 'Builds bulletproof operational engines first, then reads structural bottlenecks to steer strategy.',
        summary:
            'You trust what holds up under real-world load. By mastering how workflows, platforms, and data actually run on the ground, you uncover strategic leverage that ivory-tower theorists completely miss.',
        orderNote:
            'Unlike The Unbound Architect (Strategy → Architecture), grounded operational rigor comes first and informs your executive strategy.',
        superpower: 'Turning fragile, duct-taped platforms and processes into scalable foundations that unlock whole new strategic bets.',
        shadow: 'Guard against waiting for an ideal system before pitching bold strategic direction to senior leadership.',
        horizons: [
            'VP of Platform Operations & Enterprise Architecture',
            'Head of Digital Infrastructure & Governance Strategy',
            'Principal Operations & Systems Transformation Advisor'
        ]
    },
    {
        id: 'precision-artisan',
        primary: 'architecture',
        secondary: 'creation',
        title: 'The Precision Artisan',
        subtitle: 'Uses clean mechanics and structural elegance as a canvas for refined, unforgettable craft.',
        summary:
            'To you, great engineering and great aesthetics are the exact same discipline. You build rock-solid foundations, accessible interfaces, and thoughtful details that quietly elevate everything built on top of them.',
        orderNote:
            'Unlike The Clockwork Dreamer (Creation → Architecture), structural integrity comes first—and refined originality blooms inside clean craft.',
        superpower: 'Delivering polished, zero-defect digital products and editorial systems where beauty never breaks usability.',
        shadow: 'Perfectionism in the details can stretch timelines—define "great enough to ship" early so momentum stays high.',
        horizons: [
            'VP of Digital Product Craft & UX Engineering',
            'Head of Design Operations & Accessibility Excellence',
            'Principal Front-End & Content Architecture Lead'
        ]
    },
    {
        id: 'quiet-pillar',
        primary: 'architecture',
        secondary: 'stewardship',
        title: 'The Quiet Pillar',
        subtitle: 'Grounds chaotic organizations in reliable rituals and fair guardrails so teams can breathe.',
        summary:
            'When everything around an organization feels noisy and reactive, you bring calm structure. You build predictable cadences, clean handoffs, and transparent standards that quietly earn deep team gratitude.',
        orderNote:
            'Unlike The Humane Architect (Stewardship → Architecture), building reliable structure is your primary reflex—and human calm is its finest result.',
        superpower: 'Eliminating recurring fire drills so creative, technical, and executive teams can finally focus on meaningful work.',
        shadow: 'Because you keep the machine running smoothly without drama, leadership can take your work for granted unless you narrate its ROI.',
        horizons: [
            'VP of Operations, Delivery & Team Enablement',
            'Director / VP of Publishing Operations & Governance',
            'Chief Administrative & Operations Partner'
        ]
    },
    {
        id: 'turnaround-operator',
        primary: 'architecture',
        secondary: 'drive',
        title: 'The Turnaround Operator',
        subtitle: 'Walks into fragile, overstretched machines and systematically converts chaos into performance.',
        summary:
            'You are at your absolute best when handed a sprawling, underperforming operation with real revenue or mission stakes. You diagnose the gears, tighten execution, and drive measurable turnaround quarter after quarter.',
        orderNote:
            'Unlike The Calm Commander (Drive → Architecture), structural mastery leads your approach—backed by relentless executive follow-through.',
        superpower: 'Rescuing stalled multi-team programs, cutting operational waste, and hitting aggressive commitments reliably.',
        shadow: 'Fixing broken engines is addictive—make sure you choose turnarounds that actually reward you with long-term upside.',
        horizons: [
            'Chief Operating Officer (Turnaround / Scale-Up)',
            'VP of Enterprise Operations & Transformation',
            'Principal Restructuring & Delivery Executive'
        ]
    },
    {
        id: 'scaffolding-pioneer',
        primary: 'architecture',
        secondary: 'horizon',
        title: 'The Scaffolding Pioneer',
        subtitle: 'Builds the practical rails, standards, and infrastructure that make new frontiers usable at scale.',
        summary:
            'Hype fades fast without rails. You love stepping into emerging domains—like AI workflows, new digital ecosystems, or modern civic platforms—and building the first clean, dependable standards everyone else relies on.',
        orderNote:
            'Because Architecture leads Horizon, you tame brand-new frontiers by turning wild experiments into trustworthy, scalable platforms.',
        superpower: 'Bridging bleeding-edge experimentation and enterprise-grade reliability so organizations can adopt new tech safely.',
        shadow: 'Don’t freeze standards too early in fast-moving spaces—leave modular seams so your scaffolding evolves with the frontier.',
        horizons: [
            'VP of AI Governance, Workflows & Platform Readiness',
            'Head of Emerging Technology Operations',
            'Principal Digital Ecosystem Architect'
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
        subtitle: 'Runs toward disruption where rules are dissolving, spotting clean pathways while others freeze.',
        summary:
            'Where other leaders wait for certainty, ambiguity switches your brain into high gear. You step directly into shifting markets and rapidly decode the new geometry into smart strategic choices.',
        orderNote:
            'Unlike The Horizon Cartographer (Strategy → Horizon), appetite for unmapped ground pulls you forward first—and sharp strategy keeps you winning there.',
        superpower: 'Thriving during industry pivots, leadership transitions, and AI-era rewrites where old playbooks stop working.',
        shadow: 'Once a frontier settles into predictable routine, your energy dips—design roles with recurring reinvention built in.',
        horizons: [
            'VP of Transformation, Innovation & New Horizons',
            'Principal Cross-Industry Strategy Consultant',
            'Head of Emerging Market & AI Product Strategy'
        ]
    },
    {
        id: 'wild-prototype-maker',
        primary: 'horizon',
        secondary: 'creation',
        title: 'The Wild Prototype Maker',
        subtitle: 'Lives at the cultural and tech edge, learning unfamiliar worlds by building live experiments fast.',
        summary:
            'You do not learn a new arena by reading a 90-page textbook—you dive straight into the sandbox and build something real by Friday. Your curiosity and creative speed turn unfamiliar territory into tangible proof.',
        orderNote:
            'Unlike The Luminous Explorer (Creation → Horizon), the pull of uncharted territory leads first—and rapid creative building is how you explore it.',
        superpower: 'Going from zero familiarity to a working, shareable prototype faster than traditional teams finish a kickoff deck.',
        shadow: 'Pick 1–2 breakthrough experiments to scale into flagship case studies rather than scattering energy across ten sparks.',
        horizons: [
            'Head of Rapid Prototyping & Applied Innovation Labs',
            'Principal Creative Technologist / Venture Builder',
            'VP of Experimental Product & Audience R&D'
        ]
    },
    {
        id: 'compassionate-scout',
        primary: 'horizon',
        secondary: 'stewardship',
        title: 'The Compassionate Scout',
        subtitle: 'Explores intimidating transitions ahead of the group and brings back calm, human maps.',
        summary:
            'You have the rare courage to venture into unfamiliar domains first—and the empathy to never forget what it felt like to be a beginner. You translate scary shifts into welcoming paths others can trust.',
        orderNote:
            'Unlike The Sanctuary Guide (Stewardship → Horizon), your personal hunger for new edges sends you out ahead—and stewardship brings everyone with you.',
        superpower: 'Demystifying disruptive shifts (AI, new business models, career pivots) so real humans feel empowered instead of left behind.',
        shadow: 'Watch for over-explaining every step to cautious groups when you are already itching to scout the next ridge.',
        horizons: [
            'VP of Learning, Transformation & Ecosystem Enablement',
            'Head of Public-Interest Tech & Digital Literacy',
            'Executive Advisor on Human-Centered AI Transition'
        ]
    },
    {
        id: 'frontier-catalyst',
        primary: 'horizon',
        secondary: 'drive',
        title: 'The Frontier Catalyst',
        subtitle: 'Spots the next wave before it crests and supplies the nerve to turn unfamiliar bets into reality.',
        summary:
            'Uncharted territory excites you—and you are not content just observing it. You bring the executive nerve to champion unproven bets, enter new industries as a confident outsider, and create seats that did not exist before.',
        orderNote:
            'Unlike The Sovereign Pathfinder (Drive → Horizon), curiosity for the unmapped edge sparks first—and decisive drive turns discovery into funded reality.',
        superpower: 'Breaking out of legacy industry ceilings and convincing decision-makers to back bold, next-generation solutions.',
        shadow: 'Ground your boldest frontier pitches in concrete short-term proof so risk-averse boards feel safe saying yes.',
        horizons: [
            'VP of New Ventures, Incubation & Commercial Innovation',
            'Independent Solution-Selling Executive & Advisor',
            'Head of Strategic Reinvention / Chief Future Officer'
        ]
    },
    {
        id: 'adaptive-builder',
        primary: 'horizon',
        secondary: 'architecture',
        title: 'The Adaptive Builder',
        subtitle: 'Thrives in zero-gravity shifts by rapidly assembling modular systems that bend without breaking.',
        summary:
            'When the floor tilts ninety degrees, you neither panic nor cling to rigid legacy rules. You enjoy fluid environments and instinctively snap together lightweight, resilient systems built to evolve as conditions change.',
        orderNote:
            'Unlike The Scaffolding Pioneer (Architecture → Horizon), comfort with constant flux leads first—and modular architecture keeps your footing solid.',
        superpower: 'Standing up nimble, zero-bloat operating systems for fast-changing teams, startups, and rapid-response initiatives.',
        shadow: 'Make sure lightweight systems still document key handoffs clearly so others can run them when you move to the next challenge.',
        horizons: [
            'VP of Agile Operations & Modular Digital Systems',
            'Head of Rapid-Response Platform & Content Ops',
            'Fractional COO / Scaling Systems Architect'
        ]
    }
];
