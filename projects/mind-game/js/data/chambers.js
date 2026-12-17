export const CHAMBERS = [
    {
        id: 'threshold',
        numeral: 'I',
        title: 'The Mousehole & The Threshold',
        realm: 'The Outer Corridor',
        motif: 'threshold',
        palette: ['#130b2e', '#1f1547', '#0f304d'],
        accent: '#67e8f9',
        narrative:
            'A low archway opens at the edge of a quiet hall. No sign explains what waits on the other side, only the faint hum of moving air and a scatter of half-erased chalk marks left by people who turned back. Before you step through, what do you actually do?',
        options: [
            {
                id: 'th-a',
                label: 'Study the chalk marks first to figure out why earlier travelers hesitated.',
                weights: { strategy: 3, architecture: 2, horizon: 1 },
                observer: {
                    headline: 'Forensic Curiosity Before Movement',
                    meaning:
                        'You instinctively gather hidden evidence before committing resources. Rather than treating hesitation as fear, you read past failures as free intelligence.',
                    tradeoff: 'Watch for over-analyzing the threshold when the real clues only appear once you cross.',
                    frameworks: ['O*NET: Investigative', '123test: Analytical Patterning', 'Big Five: Intellect']
                }
            },
            {
                id: 'th-b',
                label: 'Duck straight through—you learn a new room fastest by standing inside it.',
                weights: { horizon: 3, drive: 2, creation: 1 },
                observer: {
                    headline: 'Embodied Edge-Seeker',
                    meaning:
                        'Ambiguity wakes you up instead of freezing you. You trust your live adaptability more than secondhand maps.',
                    tradeoff: 'You can occasionally outpace teammates who need clearer scaffolding before stepping into the fog.',
                    frameworks: ['CareerExplorer: Exploration Appetite', 'Big Five: High Openness', 'CareerFitter: Agile Autonomy']
                }
            },
            {
                id: 'th-c',
                label: 'Sketch a small symbol of your own by the arch so anyone behind you has a breadcrumb.',
                weights: { stewardship: 3, creation: 2, architecture: 1 },
                observer: {
                    headline: 'Generous Trail-Maker',
                    meaning:
                        'Even in solo exploration, your mind automatically tracks who comes next. You naturally translate private discovery into shared infrastructure.',
                    tradeoff: 'Caring for everyone behind you can sometimes slow your own boldest leaps.',
                    frameworks: ['VIA: Kindness & Citizenship', 'HIGH5: Coach / Catalyst', '16Personalities: Diplomatic Instinct']
                }
            },
            {
                id: 'th-d',
                label: 'Test the doorframe and ceiling height—make sure you know the exit before entering.',
                weights: { architecture: 3, drive: 1, strategy: 2 },
                observer: {
                    headline: 'Grounded Risk Architect',
                    meaning:
                        'You pair ambition with operational sanity. You are willing to go into strange rooms, provided you understand the structural constraints.',
                    tradeoff: 'Too much focus on escape hatches can occasionally mute a once-in-a-decade creative leap.',
                    frameworks: ['Truity: Conscientious Strategist', 'CareerFitter: Risk-Aware Planner', 'Big Five: Deliberation']
                }
            }
        ]
    },
    {
        id: 'giants-drink',
        numeral: 'II',
        title: "The Giant's Drink",
        realm: 'The Impossible Table',
        motif: 'goblets',
        palette: ['#1b0b2e', '#3a1347', '#1a2749'],
        accent: '#f0abfc',
        narrative:
            'A towering Giant rests two mismatched goblets on a stone table. "One takes you to Fairyland," he grins. "One turns you to ash. Pick, or walk back down the corridor." Something in the way he smiles tells you the game itself is rigged. What is your honest gut move?',
        options: [
            {
                id: 'gd-a',
                label: 'Ignore both cups and look past his shoulder—find a way around the table entirely.',
                weights: { strategy: 3, horizon: 3, drive: 1 },
                observer: {
                    headline: 'Reframing the Frame (Classic Mind Game Reflex)',
                    meaning:
                        'When handed a false binary, you refuse to accept the container. You instinctively inspect the rules of the system rather than optimizing inside a trap.',
                    tradeoff: 'Institutions that love strict playbooks can misread your lateral thinking unless you narrate your reasoning.',
                    frameworks: ['123test: Lateral Reasoning', 'MAPP: Problem-Solving Drive', 'Big Five: Divergent Openness']
                }
            },
            {
                id: 'gd-b',
                label: 'Ask him why he guards this table at all—keep him talking until he reveals the real leverage.',
                weights: { stewardship: 3, strategy: 2, creation: 1 },
                observer: {
                    headline: 'Relational Intelligence Under Pressure',
                    meaning:
                        'You assume every rigid barrier is run by a human (or motive) that can be understood. You disarm deadlocks through curiosity and psychological reading.',
                    tradeoff: 'Some rigged systems do not negotiate in good faith; knowing when to walk or bypass matters too.',
                    frameworks: ['16Personalities: Intuitive Diplomat', 'VIA: Social Intelligence', 'HIGH5: Empathizer']
                }
            },
            {
                id: 'gd-c',
                label: 'Tip both cups together into the dust and propose a new wager on your own terms.',
                weights: { drive: 3, horizon: 2, creation: 1 },
                observer: {
                    headline: 'Sovereign Rule-Resetter',
                    meaning:
                        'You have high agency and low tolerance for passive lose-lose setups. You would rather absorb real friction than play a game designed to keep you small.',
                    tradeoff: 'Forceful resets win big rooms, though they can raise eyebrows if stakeholders feel blindsided.',
                    frameworks: ['MAPP: Leadership & Agency', 'O*NET: Enterprising', 'HIGH5: Commander']
                }
            },
            {
                id: 'gd-d',
                label: 'Watch another traveler play a round first—measure how the table resets before risking a turn.',
                weights: { architecture: 3, strategy: 2, stewardship: 1 },
                observer: {
                    headline: 'Empirical Systems Observer',
                    meaning:
                        'You treat mystery like an engineering problem. By observing inputs and outputs across cycles, you strip away illusion with calm precision.',
                    tradeoff: 'Waiting for a clean sample size can mean someone bolder claims the first-mover window.',
                    frameworks: ['O*NET: Investigative + Conventional', 'Big Five: Cautiousness', 'Truity: Analytical Builder']
                }
            }
        ]
    },
    {
        id: 'fairyland',
        numeral: 'III',
        title: 'The Clearing Beyond the Giant',
        realm: 'Unmapped Fairyland',
        motif: 'horizon',
        palette: ['#0a2335', '#153a54', '#1d1d4f'],
        accent: '#6ee7b7',
        narrative:
            'Past the stone table lies an impossibly wide valley glowing under violet twilight. Four landmarks shimmer in the distance, none of them labeled on any map. Which one genuinely pulls your attention first?',
        options: [
            {
                id: 'fl-a',
                label: 'A glass observatory on the ridge where you can see how every river and road connects.',
                weights: { strategy: 3, architecture: 2, horizon: 1 },
                observer: {
                    headline: 'Altitude & Interconnected Vision',
                    meaning:
                        'You crave the vantage point where scattered dots snap into one coherent map. You do your best work when you can see the whole board.',
                    tradeoff: 'High altitude can occasionally make day-to-day maintenance tasks feel claustrophobic.',
                    frameworks: ['HIGH5: Strategist', 'O*NET: Investigative', 'Big Five: Openness to Ideas']
                }
            },
            {
                id: 'fl-b',
                label: 'An open-air amphitheater lit by warm lanterns where strangers are trading stories and music.',
                weights: { creation: 3, stewardship: 2, horizon: 1 },
                observer: {
                    headline: 'Cultural & Narrative Magnet',
                    meaning:
                        'You are drawn to human meaning, craft, and shared emotional atmosphere. You sense that stories move people farther than spreadsheets alone.',
                    tradeoff: 'Rich cultural spaces can pull you toward inspiration faster than commercial monetization.',
                    frameworks: ['O*NET: Artistic + Social', 'VIA: Appreciation of Beauty', 'CareerExplorer: Creative Culture']
                }
            },
            {
                id: 'fl-c',
                label: 'A bustling harbor where half-built ships are waiting for someone to organize the crew and set sail.',
                weights: { drive: 3, architecture: 2, stewardship: 1 },
                observer: {
                    headline: 'Execution & Mobilization Engine',
                    meaning:
                        'Potential sitting idle makes your hands itch. You light up when turning stalled ambition into coordinated movement with real deadlines.',
                    tradeoff: 'Watch for taking ownership of other people’s unfinished ships before checking if the destination is yours.',
                    frameworks: ['O*NET: Enterprising', 'HIGH5: Deliverer', 'CareerFitter: Action-Oriented']
                }
            },
            {
                id: 'fl-d',
                label: 'A misty footpath winding straight off the edge of the valley into uncharted hills.',
                weights: { horizon: 3, creation: 2, strategy: 1 },
                observer: {
                    headline: 'Frontier Reinventor',
                    meaning:
                        'Even beauty feels confining once it becomes familiar. Your deepest spark lives in what has not been named or built yet.',
                    tradeoff: 'You may lose interest right when an initiative transitions from 0-to-1 invention to 1-to-100 scaling.',
                    frameworks: ['CareerExplorer: Novelty Seeking', 'Big Five: Adventurousness', 'VIA: Curiosity']
                }
            }
        ]
    },
    {
        id: 'glass-bridge',
        numeral: 'IV',
        title: 'The Bridge of Two Voices',
        realm: 'The Rift Crossing',
        motif: 'bridge',
        palette: ['#0f2830', '#183e4a', '#2b1c47'],
        accent: '#6ee7b7',
        narrative:
            'Halfway across a narrow suspension bridge, two capable travelers are locked in a tense standoff. One insists moving fast will keep the bridge steady; the other insists moving slow prevents collapse. Neither is wrong, yet nobody is moving. What naturally comes out of your mouth?',
        options: [
            {
                id: 'gb-a',
                label: 'Reflect each person’s real fear back in plain words until the temperature drops enough to talk.',
                weights: { stewardship: 3, creation: 1, strategy: 2 },
                observer: {
                    headline: 'De-Escalation Translator',
                    meaning:
                        'You hear the unspoken protective motive underneath loud disagreement. Once people feel understood, you unlock alignment nobody else could force.',
                    tradeoff: 'Absorbing the room’s emotional heat can quietly drain you if you never hand ownership back.',
                    frameworks: ['VIA: Perspective & Fairness', '16Personalities: Mediator Instinct', 'Big Five: High Agreeableness']
                }
            },
            {
                id: 'gb-b',
                label: 'Test one plank right beside you and propose a timed rhythm both sides can verify in 10 seconds.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                observer: {
                    headline: 'Evidence-First Pilot Builder',
                    meaning:
                        'Instead of debating theories in midair, you design a tiny, safe experiment that replaces opinion with shared proof.',
                    tradeoff: 'Occasionally people need two minutes of emotional acknowledgment before they can hear a great pilot plan.',
                    frameworks: ['Truity: Practical Investigator', '123test: Applied Logic', 'HIGH5: Problem Solver']
                }
            },
            {
                id: 'gb-c',
                label: 'Make the call calmly: name the goal, set the crossing order, and take the first step yourself.',
                weights: { drive: 3, horizon: 1, stewardship: 2 },
                observer: {
                    headline: 'Decisive Front-Line Steward',
                    meaning:
                        'When gridlock creates bigger danger than imperfection, you step up and absorb the uncertainty so everyone else can move.',
                    tradeoff: 'Carrying decisive weight repeatedly can train peers to wait for you instead of building their own muscle.',
                    frameworks: ['MAPP: Decision Motivation', 'HIGH5: Commander', 'Big Five: Assertiveness']
                }
            },
            {
                id: 'gb-d',
                label: 'Point out that both arguments assume only one lane—sketch how to stagger weight across both rails.',
                weights: { creation: 3, strategy: 2, architecture: 1 },
                observer: {
                    headline: 'Third-Option Synthesizer',
                    meaning:
                        'Your brain naturally hunts for integrative designs where competing constraints actually strengthen the final solution.',
                    tradeoff: 'Clever syntheses need simple framing so busy stakeholders do not mistake nuance for complexity.',
                    frameworks: ['VIA: Creativity', 'Big Five: Artistic/Intellectual Synthesis', 'CareerExplorer: Design Thinking']
                }
            }
        ]
    },
    {
        id: 'clockwork-orchard',
        numeral: 'V',
        title: 'The Clockwork Orchard',
        realm: 'The Living Engine',
        motif: 'orchard',
        palette: ['#10262b', '#1c3b36', '#281d45'],
        accent: '#93c5fd',
        narrative:
            'You step into a luminous terraced orchard fed by brass waterwheels. Half the wheels are jammed with tangled vines, yet the fruit on the overgrown branches is thriving wildly. You have one hour of twilight to improve the place. Where do your hands go?',
        options: [
            {
                id: 'co-a',
                label: 'Clear the primary gear and build a simple guard so the whole water line runs cleanly without babysitting.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                observer: {
                    headline: 'Root-Cause Systems Mechanic',
                    meaning:
                        'You hate fixing the same bottleneck twice. You instinctively look for the single upstream lever that makes the whole machine hum.',
                    tradeoff: 'You can get impatient with messy organic growth that refuses to fit neatly inside a system.',
                    frameworks: ['O*NET: Realistic + Conventional', 'Big Five: Orderliness & Efficiency', 'Truity: Operations Builder']
                }
            },
            {
                id: 'co-b',
                label: 'Study why the wild vines are producing better fruit than the neat rows—maybe the old design is obsolete.',
                weights: { strategy: 3, creation: 2, horizon: 1 },
                observer: {
                    headline: 'Emergent Signal Hunter',
                    meaning:
                        'Where others see a maintenance error, you spot an unintended breakthrough. You question legacy KPIs before polishing old machinery.',
                    tradeoff: 'Chasing fascinating anomalies works best when paired with someone guarding baseline reliability.',
                    frameworks: ['O*NET: Investigative', 'VIA: Curiosity & Judgment', 'CareerExplorer: Research Mindset']
                }
            },
            {
                id: 'co-c',
                label: 'Harvest the ripest fruit now and arrange a table at the gate so tired travelers actually taste the work.',
                weights: { creation: 2, stewardship: 3, drive: 1 },
                observer: {
                    headline: 'Experience & Impact Finisher',
                    meaning:
                        'Systems only matter to you if real humans feel the benefit. You naturally bridge invisible backend work to a tangible human moment.',
                    tradeoff: 'Prioritizing immediate delight can leave underlying operational debt waiting for next week.',
                    frameworks: ['O*NET: Social + Artistic', 'HIGH5: Believer / Storyteller', '16Personalities: Human Impact']
                }
            },
            {
                id: 'co-d',
                label: 'Map which terraces yield the highest harvest per gallon, then redirect water ruthlessly to the top third.',
                weights: { drive: 3, strategy: 2, architecture: 1 },
                observer: {
                    headline: 'Executive Resource Allocator',
                    meaning:
                        'You naturally think in ROI, focus, and opportunity cost. Instead of trying to save every branch equally, you concentrate energy where it compounds.',
                    tradeoff: 'Ruthless prioritization lands best when you explain what you are protecting, not just what you are cutting.',
                    frameworks: ['MAPP: Results & Efficiency', 'O*NET: Enterprising', 'CareerFitter: Strategic Maximizer']
                }
            }
        ]
    },
    {
        id: 'lantern-market',
        numeral: 'VI',
        title: 'The Lantern Market',
        realm: 'The Trade-Off Square',
        motif: 'lanterns',
        palette: ['#221138', '#3e1a4a', '#4a2439'],
        accent: '#fcd34d',
        narrative:
            'In a quiet midnight plaza, a merchant offers four lanterns for the road ahead. Each one illuminates something real—and each one is too heavy to carry alongside the others. Which single lantern wins in a tie?',
        options: [
            {
                id: 'lm-a',
                label: 'The Unbound Lantern — total autonomy over your time, craft, and direction, even if the path is steeper.',
                weights: { horizon: 3, drive: 2, creation: 1 },
                observer: {
                    headline: 'Autonomy-First Compass',
                    meaning:
                        'Micromanagement and artificial ceilings drain your soul faster than hard work ever could. Freedom of movement is non-negotiable fuel for you.',
                    tradeoff: 'High autonomy means building your own structure and tolerating more personal ambiguity.',
                    frameworks: ['MAPP: Independence Driver', 'CareerFitter: Self-Directed Environment', 'CareerExplorer: Autonomy Value']
                }
            },
            {
                id: 'lm-b',
                label: 'The Prism Lantern — deep mastery of an unforgettable craft that leaves people quietly amazed.',
                weights: { creation: 3, architecture: 2, strategy: 1 },
                observer: {
                    headline: 'Craft & Originality Devotee',
                    meaning:
                        'Shallow hype leaves you cold; you want the work itself to hold up under close inspection. Excellence is how you express self-respect.',
                    tradeoff: 'Perfectionism can occasionally delay shipping work that is already 90% transformative.',
                    frameworks: ['VIA: Love of Learning & Creativity', 'O*NET: Artistic + Investigative', 'Big Five: Aesthetic Depth']
                }
            },
            {
                id: 'lm-c',
                label: 'The Beacon Lantern — high-altitude influence where one decision changes outcomes for thousands.',
                weights: { drive: 3, strategy: 2, stewardship: 1 },
                observer: {
                    headline: 'Scale & Leverage Ambition',
                    meaning:
                        'You are ready for larger rooms and bigger stakes. You want your judgment applied where the multiplier is genuinely significant.',
                    tradeoff: 'Bigger rooms bring heavier politics—requiring emotional armor alongside strategic clarity.',
                    frameworks: ['O*NET: Enterprising', 'MAPP: Influence & Advancement', 'HIGH5: Winner / Commander']
                }
            },
            {
                id: 'lm-d',
                label: 'The Hearth Lantern — deep trust, loyal collaborators, and work that leaves your life outside work rich.',
                weights: { stewardship: 3, architecture: 1, horizon: 2 },
                observer: {
                    headline: 'Whole-Life Sustainability Anchor',
                    meaning:
                        'You refuse to win a title at the price of losing yourself or your relationships. You measure real success across every sector of life.',
                    tradeoff: 'Protecting harmony can sometimes make you hesitate before claiming aggressive compensation or scope.',
                    frameworks: ['VIA: Love & Balance', 'CareerExplorer: Cultural Fit', 'Big Five: Warmth & Stability']
                }
            }
        ]
    },
    {
        id: 'campfire-circle',
        numeral: 'VII',
        title: 'The Circle Around Cold Embers',
        realm: 'The Gathering Ridge',
        motif: 'campfire',
        palette: ['#1a1130', '#311a42', '#3d2536'],
        accent: '#fda4af',
        narrative:
            'Seven smart people sit around dying embers arguing over three competing plans for tomorrow’s march. Everyone has good points, the clock is ticking, and the energy in the circle is sagging. Without even trying, what role do you slip into?',
        options: [
            {
                id: 'cc-a',
                label: 'Listen quietly for five minutes, then drop one reframing sentence that aligns two opposing camps.',
                weights: { strategy: 3, stewardship: 2, creation: 1 },
                observer: {
                    headline: 'Precision Synthesis Voice',
                    meaning:
                        'You do not need to speak first or loudest to steer a room. You wait until the pattern crystallizes, then deliver the insight everyone repeats.',
                    tradeoff: 'In hyper-fast rooms, waiting too long can let a weaker idea lock in before you speak.',
                    frameworks: ['16Personalities: Strategic Introversion/Ambiversion', 'VIA: Perspective', 'HIGH5: Thinker']
                }
            },
            {
                id: 'cc-b',
                label: 'Grab a stick, draw a 3-box matrix in the dirt, and turn vague opinions into clear pros, cons, and owners.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                observer: {
                    headline: 'Visual Clarity Catalyst',
                    meaning:
                        'Your superpower is making invisible confusion concrete. Putting a clean framework on the table instantly lowers anxiety and speeds decisions.',
                    tradeoff: 'Be mindful not to prematurely box in an exploratory brainstorm that still needs weird ideas.',
                    frameworks: ['Truity: Structured Strategist', 'HIGH5: Organizer', 'Big Five: Conscientiousness']
                }
            },
            {
                id: 'cc-c',
                label: 'Notice the two quietest people who haven’t spoken, invite their read, and rebuild morale around shared purpose.',
                weights: { stewardship: 3, horizon: 1, drive: 2 },
                observer: {
                    headline: 'Psychological-Safety Leader',
                    meaning:
                        'You know the best insight in a tired room is often sitting with the person who stopped fighting for airtime. Teams trust you instinctively.',
                    tradeoff: 'Make sure inclusion still converges on a crisp decision before the embers go completely cold.',
                    frameworks: ['VIA: Leadership & Teamwork', 'HIGH5: Coach', 'Big Five: Warmth']
                }
            },
            {
                id: 'cc-d',
                label: 'Cut through the loop: name the single highest-stakes risk, pick a bold direction, and ask who is in.',
                weights: { drive: 3, horizon: 2, strategy: 1 },
                observer: {
                    headline: 'Momentum Breaker',
                    meaning:
                        'You recognize when discussion has turned into disguised procrastination. Your willingness to absorb decision risk energizes stalled teams.',
                    tradeoff: 'Pair decisive calls with a quick "what am I missing?" check so buy-in sticks.',
                    frameworks: ['O*NET: Enterprising', 'MAPP: Executive Drive', 'Big Five: High Assertiveness']
                }
            }
        ]
    },
    {
        id: 'half-finished-library',
        numeral: 'VIII',
        title: 'The Library of Half-Finished Maps',
        realm: 'The Archive Spire',
        motif: 'library',
        palette: ['#131135', '#211c52', '#173452'],
        accent: '#f0abfc',
        narrative:
            'You unlock a round library filled with brilliant, unfinished inventions and half-drawn maps left by past dreamers. You get to spend a full weekend inside with zero interruptions. Which table calls your name?',
        options: [
            {
                id: 'hf-a',
                label: 'The Blank Drafting Table — start something totally original inspired by three scraps from different shelves.',
                weights: { creation: 3, horizon: 2, strategy: 1 },
                observer: {
                    headline: 'Zero-to-One Combinatorial Creator',
                    meaning:
                        'Your brain thrives on cross-pollination—fusing ideas from separate worlds into something nobody else thought to combine.',
                    tradeoff: 'Starting is intoxicating; building light accountability helps ensure your favorite sparks cross the finish line.',
                    frameworks: ['O*NET: Artistic', 'VIA: Creativity', 'HIGH5: Ideation / Chameleon']
                }
            },
            {
                id: 'hf-b',
                label: 'The 80%-Finished Prototype — troubleshoot the last tricky flaw and finally make a stalled gem actually work.',
                weights: { architecture: 3, drive: 2, strategy: 1 },
                observer: {
                    headline: 'Closer & Turnaround Finisher',
                    meaning:
                        'Organizations overflow with half-baked concepts; you get genuine satisfaction from taking messy potential across the goal line into reality.',
                    tradeoff: 'Guard against becoming everyone’s cleanup crew at the expense of designing your own vision.',
                    frameworks: ['HIGH5: Deliverer', 'Big Five: Self-Discipline', 'Truity: Execution Specialist']
                }
            },
            {
                id: 'hf-c',
                label: 'The Cross-Index Wall — figure out how six disconnected drawers actually belong to one unified blueprint.',
                weights: { strategy: 3, architecture: 2, creation: 1 },
                observer: {
                    headline: 'Meta-Pattern Synthesizer',
                    meaning:
                        'You see invisible architecture across silos. Where others see 12 separate initiatives, you see one scalable platform.',
                    tradeoff: 'Make sure your grand blueprint starts with one bite-sized first step others can grasp immediately.',
                    frameworks: ['123test: Abstract Reasoning', 'O*NET: Investigative', 'HIGH5: Strategist']
                }
            },
            {
                id: 'hf-d',
                label: 'The Storyteller’s Desk — translate the densest technical notebooks into vivid guides anyone could love.',
                weights: { creation: 3, stewardship: 3 },
                observer: {
                    headline: 'Bridge-Builder & Plain-Language Alchemist',
                    meaning:
                        'You live at the rare intersection of depth and accessibility. Turning intimidating complexity into human clarity is an executive superpower.',
                    tradeoff: 'Make sure organizations value your translation work as strategic leadership, not just copy polishing.',
                    frameworks: ['O*NET: Artistic + Social', 'VIA: Curiosity & Social Intelligence', '16Personalities: Communicator']
                }
            }
        ]
    },
    {
        id: 'shifting-gravity',
        numeral: 'IX',
        title: 'The Shifting Gravity Room',
        realm: 'The Battle Room Echo',
        motif: 'gravity',
        palette: ['#09172e', '#102a4c', '#291547'],
        accent: '#67e8f9',
        narrative:
            'Mid-stride, the floor tilts ninety degrees and gravity dissolves. What used to be the wall is now the path forward, and all your neatly stacked gear floats loose around you. What is your genuine internal reaction in the first 30 seconds?',
        options: [
            {
                id: 'sg-a',
                label: 'A quiet jolt of focus—"the enemy’s gate is down"—let’s see what new angles just opened up.',
                weights: { horizon: 3, strategy: 3 },
                observer: {
                    headline: 'Zero-G Adaptive Strategist',
                    meaning:
                        'Disruption sharpens your mind instead of scattering it. While others mourn the old floor, you are already spotting new geometry.',
                    tradeoff: 'Remember that teammates may still be catching their breath while you are already three moves ahead.',
                    frameworks: ['Big Five: Emotional Stability + Openness', 'CareerFitter: High-Change Resilience', '123test: Spatial Flexibility']
                }
            },
            {
                id: 'sg-b',
                label: 'Anchor the three most critical tools first so nothing vital drifts away while the room stabilizes.',
                weights: { architecture: 3, drive: 2, horizon: 1 },
                observer: {
                    headline: 'Crisis Triage Anchor',
                    meaning:
                        'Under sudden turbulence, your calm instinct is immediate prioritization—protecting core assets before chasing shiny reactions.',
                    tradeoff: 'Once stabilized, let yourself re-examine whether all three old tools still fit the new gravity.',
                    frameworks: ['Big Five: Composure & Order', 'HIGH5: Focus / Problem Solver', 'CareerFitter: Steady Operator']
                }
            },
            {
                id: 'sg-c',
                label: 'Grab the nearest floating teammate’s hand first so nobody slams into a bulkhead alone.',
                weights: { stewardship: 3, horizon: 2, drive: 1 },
                observer: {
                    headline: 'Human-First Stabilizer',
                    meaning:
                        'Your nervous system tracks people before objects. In high-stress transitions, you are the person teams rally around because they know you have their back.',
                    tradeoff: 'Remember to clip your own safety tether too so you do not burn out absorbing everyone else’s shock.',
                    frameworks: ['VIA: Bravery & Kindness', '16Personalities: Protector/Advocate', 'HIGH5: Empathizer']
                }
            },
            {
                id: 'sg-d',
                label: 'Experiment playfully—kick off a wall lightly to learn the physics before deciding where to aim.',
                weights: { creation: 2, horizon: 3, strategy: 1 },
                observer: {
                    headline: 'Playful Experimenter',
                    meaning:
                        'You treat sudden change like a live sandbox rather than an emergency. Rapid low-stakes prototyping is how you master unfamiliar environments.',
                    tradeoff: 'In high-formality rooms, briefly narrating the purpose of your experiment builds executive confidence.',
                    frameworks: ['CareerExplorer: Experimental Style', 'VIA: Playfulness & Curiosity', 'Big Five: Openness']
                }
            }
        ]
    },
    {
        id: 'signal-tower',
        numeral: 'X',
        title: 'The Silent Signal Tower',
        realm: 'The High Watch',
        motif: 'tower',
        palette: ['#141036', '#261857', '#0e3752'],
        accent: '#67e8f9',
        narrative:
            'From a glass spire above the fog, you spot a massive shift approaching the valley below—one the leaders down there haven’t noticed yet. You can reach them in one of four ways. Which feels most natural to you?',
        options: [
            {
                id: 'st-a',
                label: 'Build a working miniature model of the shift so they can touch and test what is coming in 60 seconds.',
                weights: { creation: 3, architecture: 2, strategy: 2 },
                observer: {
                    headline: 'Show-Don’t-Tell Proof Builder',
                    meaning:
                        'You intuitively practice the highest level of solution selling: replacing abstract warnings with undeniable, interactive proof.',
                    tradeoff: 'Make sure the conversation stays anchored on the executive outcome, not just the cleverness of the model.',
                    frameworks: ['O*NET: Artistic + Realistic', 'HIGH5: Strategist + Deliverer', 'CareerExplorer: Product Maker']
                }
            },
            {
                id: 'st-b',
                label: 'Write a razor-sharp 1-page briefing translating the threat into the exact stakes they already lose sleep over.',
                weights: { strategy: 3, drive: 2, creation: 1 },
                observer: {
                    headline: 'Executive Framing Specialist',
                    meaning:
                        'You understand that busy decision-makers do not buy raw data—they buy crisp framing tied to their existing priorities.',
                    tradeoff: 'Strong writing opens the door; pairing it with live dialogue ensures they co-own the solution.',
                    frameworks: ['O*NET: Investigative + Enterprising', 'Truity: Analytical Communicator', 'MAPP: Persuasion']
                }
            },
            {
                id: 'st-c',
                label: 'Walk down and sit across from two trusted decision-makers one-on-one before sounding any public alarm.',
                weights: { stewardship: 3, drive: 2, strategy: 1 },
                observer: {
                    headline: 'Back-Channel Trust Builder',
                    meaning:
                        'You know real change happens through credibility and private candor, not public grandstanding. You respect how people save face while shifting course.',
                    tradeoff: 'Quiet influence can occasionally leave your own contribution invisible unless you also claim visible outcomes.',
                    frameworks: ['16Personalities: Diplomatic Strategist', 'VIA: Prudence & Social Intelligence', 'CareerFitter: Consultative']
                }
            },
            {
                id: 'st-d',
                label: 'Light the main beacon and assemble a cross-valley working group with clear roles before dusk.',
                weights: { drive: 3, stewardship: 2, architecture: 1 },
                observer: {
                    headline: 'Coalition Mobilizer',
                    meaning:
                        'You energize people around urgent moments and naturally turn isolated concern into coordinated collective movement.',
                    tradeoff: 'Verify the early facts before lighting the biggest beacon so your credibility stays ironclad.',
                    frameworks: ['O*NET: Enterprising + Social', 'HIGH5: Catalyst / Commander', 'Big Five: Extraversion/Agency']
                }
            }
        ]
    },
    {
        id: 'price-of-crown',
        numeral: 'XI',
        title: 'The Price of the Higher Seat',
        realm: 'The Upper Terrace',
        motif: 'crown',
        palette: ['#241136', '#3d194d', '#1c2a54'],
        accent: '#fcd34d',
        narrative:
            'A gatekeeper gestures toward a terrace two levels higher than any room you have stood in before. "Every larger seat carries a real weight," she says softly. "Pick the weight you are genuinely willing to carry."',
        options: [
            {
                id: 'pc-a',
                label: 'Owning big, ambiguous outcomes where nobody hands you a checklist—and the blame or credit lands on your desk.',
                weights: { drive: 3, horizon: 2, strategy: 1 },
                observer: {
                    headline: 'True Executive Ownership Readiness',
                    meaning:
                        'You are psychologically ready for VP/C-suite altitude: you would rather carry real accountability with real authority than stay safely insulated.',
                    tradeoff: 'High accountability requires deliberate recovery rituals so work never eats your whole identity.',
                    frameworks: ['MAPP: Responsibility & Leadership', 'O*NET: Enterprising', 'CareerExplorer: Senior Trajectory']
                }
            },
            {
                id: 'pc-b',
                label: 'Stepping back from doing every hands-on craft piece yourself so you can multiply the impact of ten others.',
                weights: { stewardship: 3, architecture: 2, drive: 1 },
                observer: {
                    headline: 'Multiplier & System-Leader Shift',
                    meaning:
                        'You recognize the pivotal leadership leap from hero maker to force multiplier—building conditions where a whole team ships better work.',
                    tradeoff: 'Keep one small personal creative sandbox (like a lab!) so your maker spark never dries out.',
                    frameworks: ['HIGH5: Coach + Organizer', 'VIA: Leadership', 'Truity: People & Ops Leader']
                }
            },
            {
                id: 'pc-c',
                label: 'Entering unfamiliar industries as an outsider and proving your value through fresh diagnosis rather than credentials.',
                weights: { horizon: 3, strategy: 2, creation: 1 },
                observer: {
                    headline: 'Cross-Industry Solution Seller',
                    meaning:
                        'You are willing to feel like a beginner for 60 days in exchange for breaking out of your old sector’s ceiling forever.',
                    tradeoff: 'Outsider fresh eyes are gold—just pair them with deep respect for insiders’ hard-won scars.',
                    frameworks: ['CareerExplorer: Career Reinvention', 'Big Five: High Openness', '123test: Transferable Aptitude']
                }
            },
            {
                id: 'pc-d',
                label: 'Saying no to flattering distractions so you can build one signature body of work that stands the test of time.',
                weights: { creation: 3, architecture: 2, horizon: 1 },
                observer: {
                    headline: 'Focused Depth & Legacy Builder',
                    meaning:
                        'You understand that saying yes to every shiny promotion dilutes genius. You prefer unmistakable mastery and durable proof over hollow status.',
                    tradeoff: 'Ensure strategic visibility keeps pace with your depth so the right decision-makers actually find your work.',
                    frameworks: ['VIA: Perseverance & Creativity', 'Big Five: Focus', 'CareerFitter: Specialist Mastery']
                }
            }
        ]
    },
    {
        id: 'end-of-world-mirror',
        numeral: 'XII',
        title: 'The Mirror at the End of the World',
        realm: 'The Tower Glass',
        motif: 'mirror',
        palette: ['#130b2e', '#261452', '#0d344f'],
        accent: '#f0abfc',
        narrative:
            'At the top of the tower stands a tall silver mirror framed in starlight. Before the surface clears to show who you are becoming, it asks one quiet, ordinary question—like an old friend over late-night coffee: "A year from tonight, what would make you smile and say, yeah, I really stepped into myself?"',
        options: [
            {
                id: 'mw-a',
                label: 'Solving harder, more fascinating problems in rooms I once assumed were out of reach.',
                weights: { strategy: 3, drive: 2, horizon: 2 },
                observer: {
                    headline: 'Horizon-Expanding Problem Solver',
                    meaning:
                        'Your core hunger is intellectual altitude and real stakes—outgrowing old rooms by earning your place at bigger tables through undeniable clarity.',
                    tradeoff: 'Celebrate each milestone as you climb so your expanding horizon stays joyful rather than restless.',
                    frameworks: ['MAPP: Growth & Challenge', 'O*NET: Investigative + Enterprising', 'VIA: Curiosity']
                }
            },
            {
                id: 'mw-b',
                label: 'Knowing I built original things—tools, ideas, or stories—that unmistakably carry my fingerprint and help real people.',
                weights: { creation: 3, stewardship: 2, horizon: 1 },
                observer: {
                    headline: 'Signature Creator & Human Catalyst',
                    meaning:
                        'You want career growth without losing your voice. Your ideal future fuses originality, tangible building, and genuine human usefulness.',
                    tradeoff: 'Remember that charging executive value for your fingerprint honors your craft rather than compromising it.',
                    frameworks: ['O*NET: Artistic + Social', 'VIA: Creativity & Meaning', 'HIGH5: Storyteller']
                }
            },
            {
                id: 'mw-c',
                label: 'Leading a calm, high-trust team or operation where chaos turns into pride, craft, and sustainable momentum.',
                weights: { architecture: 3, stewardship: 3, drive: 1 },
                observer: {
                    headline: 'Trusted Operational Architect',
                    meaning:
                        'You derive deep pride from transforming stressed, fragmented environments into humane, high-performing systems people love working inside.',
                    tradeoff: 'Make sure the organization you choose actually values operational sanity at the top.',
                    frameworks: ['Big Five: Conscientiousness + Agreeableness', 'Truity: Operations Leader', 'CareerFitter: Collaborative Structure']
                }
            },
            {
                id: 'mw-d',
                label: 'Realizing I no longer shrink my goals to fit someone else’s job description—I design my own seat.',
                weights: { drive: 3, horizon: 3, creation: 1 },
                observer: {
                    headline: 'Self-Authored Solution Seller',
                    meaning:
                        'You have outgrown waiting to be picked. Your true trajectory is proactive creation—diagnosing real needs and shaping roles around your full range.',
                    tradeoff: 'Self-authored paths take courage in the quiet middle months—keep your daily system steady.',
                    frameworks: ['CareerExplorer: Self-Authorship', 'MAPP: Autonomy + Impact', 'HIGH5: Catalyst']
                }
            }
        ]
    }
];
