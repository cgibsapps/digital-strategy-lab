export const CHAMBERS = [
    {
        id: 'threshold',
        number: 1,
        title: 'The Mousehole & The Threshold',
        realm: 'The Outer Corridor',
        motif: 'threshold',
        palette: ['#130b2e', '#1f1547', '#0f304d'],
        accent: '#67e8f9',
        narrative:
            'A low archway opens at the edge of a quiet stone hall. No sign explains what waits on the other side, only a cool draft and a scatter of half-erased chalk marks left by travelers who turned back. Before you duck inside, what do you actually do?',
        options: [
            {
                id: 'th-a',
                label: 'Crouch down and read the chalk marks first to figure out what made the earlier travelers stop.',
                weights: { strategy: 3, architecture: 2, horizon: 1 },
                observer: {
                    headline: 'Quiet Detective Before Moving',
                    meaning:
                        'You look for clues before stepping into the dark. Instead of dismissing old warnings, you treat other people’s false starts as free intelligence.',
                    tradeoff: 'Sometimes the real clues only appear once you cross the doorway, so watch out for waiting too long on the outside.',
                    frameworks: ['O*NET: Investigative', '123test: Pattern Reading', 'Big Five: Intellect']
                }
            },
            {
                id: 'th-b',
                label: 'Duck straight through. You only really understand a strange room once you are standing inside it.',
                weights: { horizon: 3, drive: 2, creation: 1 },
                observer: {
                    headline: 'First-Step Explorer',
                    meaning:
                        'Mystery wakes you up instead of freezing you. You trust your ability to read a room live more than secondhand rumors.',
                    tradeoff: 'People walking beside you might need an extra beat to get their bearings before following you into the dark.',
                    frameworks: ['CareerExplorer: Exploration Appetite', 'Big Five: High Openness', 'CareerFitter: Self-Directed Pace']
                }
            },
            {
                id: 'th-c',
                label: 'Leave a fresh chalk mark of your own by the arch so whoever walks past next has a clear sign.',
                weights: { stewardship: 3, creation: 2, architecture: 1 },
                observer: {
                    headline: 'Thoughtful Trail-Maker',
                    meaning:
                        'Even when you are exploring alone, your mind naturally looks out for the people coming behind you. You turn personal discovery into something helpful for others.',
                    tradeoff: 'Taking care of everyone behind you can occasionally slow down your own boldest moves.',
                    frameworks: ['VIA: Kindness & Citizenship', 'HIGH5: Coach', '16Personalities: Warm Instinct']
                }
            },
            {
                id: 'th-d',
                label: 'Press a hand against the frame and check the latch so you know how the door opens back out.',
                weights: { architecture: 3, drive: 1, strategy: 2 },
                observer: {
                    headline: 'Grounded Builder',
                    meaning:
                        'You are totally willing to walk into unfamiliar places, as long as you understand how the room is put together and where the exits sit.',
                    tradeoff: 'Checking every hinge keeps you safe, though once in a while a great leap asks you to step before every detail is certain.',
                    frameworks: ['Truity: Practical Planner', 'CareerFitter: Grounded Pace', 'Big Five: Deliberation']
                }
            }
        ]
    },
    {
        id: 'giants-drink',
        number: 2,
        title: "The Giant's Drink",
        realm: 'The Impossible Table',
        motif: 'goblets',
        palette: ['#1b0b2e', '#3a1347', '#1a2749'],
        accent: '#f0abfc',
        narrative:
            'A towering Giant sets two mismatched goblets on a slab of dark stone. "One takes you to Fairyland," he grins. "One turns you to ash. Pick, or go back the way you came." Something in the corners of his smile tells you both cups are poisoned. What is your honest gut move?',
        options: [
            {
                id: 'gd-a',
                label: 'Ignore both cups, look past his elbow, and hunt for a loose stone or hidden passage behind the table.',
                weights: { strategy: 3, horizon: 3, drive: 1 },
                observer: {
                    headline: 'Refuses Rigged Choices',
                    meaning:
                        'When someone hands you two bad options, you refuse to accept the trap. You instinctively step outside the rules and inspect the room itself.',
                    tradeoff: 'People who love strict rules can misunderstand your side-door thinking until you show them why the original game was rigged.',
                    frameworks: ['123test: Lateral Reasoning', 'MAPP: Problem-Solving Instinct', 'Big Five: Divergent Thinking']
                }
            },
            {
                id: 'gd-b',
                label: 'Pull up a stool and ask why he is stuck guarding this table at all. Keep him talking until he slips.',
                weights: { stewardship: 3, strategy: 2, creation: 1 },
                observer: {
                    headline: 'Reads the Person Behind the Gate',
                    meaning:
                        'You assume every stubborn barrier has a story or motive underneath it. Curiosity and calm conversation are your favorite keys.',
                    tradeoff: 'A few rigged traps do not soften with conversation, so knowing when to walk around matters too.',
                    frameworks: ['16Personalities: Perceptive Listener', 'VIA: Social Intelligence', 'HIGH5: Empathizer']
                }
            },
            {
                id: 'gd-c',
                label: 'Sweep both cups off the stone and offer him a brand-new riddle on your own terms.',
                weights: { drive: 3, horizon: 2, creation: 1 },
                observer: {
                    headline: 'Bold Rule-Breaker',
                    meaning:
                        'You have zero patience for losing games designed to keep you small. You would rather risk real friction than play along politely.',
                    tradeoff: 'Bold resets change the whole room fast, though they can catch quieter allies off guard if you move too suddenly.',
                    frameworks: ['MAPP: High Agency', 'O*NET: Enterprising', 'HIGH5: Commander']
                }
            },
            {
                id: 'gd-d',
                label: 'Step back into the shadows and watch another traveler take a turn first to see how the trick works.',
                weights: { architecture: 3, strategy: 2, stewardship: 1 },
                observer: {
                    headline: 'Patient Systems Watcher',
                    meaning:
                        'You treat illusions like mechanics. Watching one full cycle tells you more than guessing in the dark ever could.',
                    tradeoff: 'Waiting to gather clean proof is smart, though sometimes a bolder traveler grabs the opening while you are still measuring.',
                    frameworks: ['O*NET: Investigative', 'Big Five: Cautiousness', 'Truity: Analytical Observer']
                }
            }
        ]
    },
    {
        id: 'fairyland',
        number: 3,
        title: 'The Clearing Beyond the Giant',
        realm: 'Unmapped Fairyland',
        motif: 'horizon',
        palette: ['#0a2335', '#153a54', '#1d1d4f'],
        accent: '#6ee7b7',
        narrative:
            'Past the stone table lies a wide valley glowing under violet twilight. Four landmarks shimmer in the distance, none of them marked on any map. Which one genuinely pulls your eyes first?',
        options: [
            {
                id: 'fl-a',
                label: 'A glass observatory on the highest ridge where you can see how every river, bridge, and road connects.',
                weights: { strategy: 3, architecture: 2, horizon: 1 },
                observer: {
                    headline: 'Drawn to the Whole Map',
                    meaning:
                        'You love climbing high enough to see how scattered pieces fit together into one clear picture. Big-picture clarity recharges you.',
                    tradeoff: 'Once you see the whole valley from above, repetitive ground-level errands can start feeling cramped.',
                    frameworks: ['HIGH5: Strategist', 'O*NET: Investigative', 'Big Five: Openness to Ideas']
                }
            },
            {
                id: 'fl-b',
                label: 'An open-air lantern theater where travelers are trading songs, sketches, and strange stories.',
                weights: { creation: 3, stewardship: 2, horizon: 1 },
                observer: {
                    headline: 'Pulled Toward Craft & Atmosphere',
                    meaning:
                        'Human expression, music, and shared stories light you up. You know that feeling and meaning move people farther than bare facts alone.',
                    tradeoff: 'Lively creative spaces are magnetic, though it helps to keep one eye on practical follow-through too.',
                    frameworks: ['O*NET: Artistic + Social', 'VIA: Appreciation of Beauty', 'CareerExplorer: Creative Culture']
                }
            },
            {
                id: 'fl-c',
                label: 'A busy wooden harbor where half-rigged ships sit waiting for someone to rally the crews and set sail.',
                weights: { drive: 3, architecture: 2, stewardship: 1 },
                observer: {
                    headline: 'Gets Things Moving',
                    meaning:
                        'Wasted potential makes your hands itch. You feel most alive when turning stalled plans into real momentum with a crew behind you.',
                    tradeoff: 'Make sure you actually like where a ship is headed before you volunteer to captain it.',
                    frameworks: ['O*NET: Enterprising', 'HIGH5: Deliverer', 'CareerFitter: Action-Oriented']
                }
            },
            {
                id: 'fl-d',
                label: 'A narrow deer path winding straight off the edge of the valley into misty, unnamed hills.',
                weights: { horizon: 3, creation: 2, strategy: 1 },
                observer: {
                    headline: 'Chases the Unmapped Edge',
                    meaning:
                        'Even a gorgeous place starts feeling familiar pretty quickly. Your deepest spark lives past the border of what anyone has named yet.',
                    tradeoff: 'You can lose interest right after the big discovery, when a project settles into steady routine.',
                    frameworks: ['CareerExplorer: Novelty Seeking', 'Big Five: Adventurousness', 'VIA: Curiosity']
                }
            }
        ]
    },
    {
        id: 'glass-bridge',
        number: 4,
        title: 'The Bridge of Two Voices',
        realm: 'The Rift Crossing',
        motif: 'bridge',
        palette: ['#0f2830', '#183e4a', '#2b1c47'],
        accent: '#6ee7b7',
        narrative:
            'Halfway across a swaying rope bridge over a misty canyon, two travelers are stuck arguing. One swears moving fast will keep the ropes steady; the other swears slow steps are the only way to keep the planks from snapping. Nobody is budging, and the wind is picking up. What naturally comes out of you?',
        options: [
            {
                id: 'gb-a',
                label: 'Say back what each person is actually afraid of in plain words until their shoulders drop and they can hear each other.',
                weights: { stewardship: 3, creation: 1, strategy: 2 },
                observer: {
                    headline: 'Calms the Storm in the Room',
                    meaning:
                        'You hear the honest worry hiding underneath loud arguments. Once people feel understood instead of brushed off, you unlock movement nobody else could force.',
                    tradeoff: 'Soaking up other people’s stress takes real energy, so remember not to carry everyone’s tension home with you.',
                    frameworks: ['VIA: Perspective & Fairness', '16Personalities: Mediator Instinct', 'Big Five: High Agreeableness']
                }
            },
            {
                id: 'gb-b',
                label: 'Tap the next plank with your boot, count a steady beat out loud, and test two steps together to prove what holds.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                observer: {
                    headline: 'Replaces Arguing With a Small Test',
                    meaning:
                        'Instead of debating theories in midair, you run a tiny, safe experiment that lets real evidence settle the argument.',
                    tradeoff: 'Sometimes stressed people need thirty seconds to feel heard before they are ready to trust even a great experiment.',
                    frameworks: ['Truity: Practical Investigator', '123test: Applied Logic', 'HIGH5: Problem Solver']
                }
            },
            {
                id: 'gb-c',
                label: 'Settle the stalemate: pick the crossing order, take the lead rope yourself, and walk out onto the next plank.',
                weights: { drive: 3, horizon: 1, stewardship: 2 },
                observer: {
                    headline: 'Steps Forward When Everyone Freezes',
                    meaning:
                        'When standing still is riskier than moving, you step up and take the first uncertain step so everyone else can follow.',
                    tradeoff: 'If you always take the lead rope first, people around you can get used to waiting instead of stepping up themselves.',
                    frameworks: ['MAPP: Decisive Drive', 'HIGH5: Commander', 'Big Five: Assertiveness']
                }
            },
            {
                id: 'gb-d',
                label: 'Point out that both rails carry weight separately and show them how to stagger footsteps side by side.',
                weights: { creation: 3, strategy: 2, architecture: 1 },
                observer: {
                    headline: 'Invents the Third Way',
                    meaning:
                        'Your brain naturally looks for a fresh design where two competing worries actually solve each other.',
                    tradeoff: 'Clever third options work best when you keep the explanation simple so anxious people grasp it right away.',
                    frameworks: ['VIA: Creativity', 'Big Five: Creative Synthesis', 'CareerExplorer: Design Thinking']
                }
            }
        ]
    },
    {
        id: 'clockwork-orchard',
        number: 5,
        title: 'The Clockwork Orchard',
        realm: 'The Living Engine',
        motif: 'orchard',
        palette: ['#10262b', '#1c3b36', '#281d45'],
        accent: '#93c5fd',
        narrative:
            'You step into a glowing terraced orchard watered by old brass wheels. Half the wheels are tangled in thick vines, yet the overgrown branches are heavy with the brightest fruit in the valley. You have one hour of twilight left here. Where do your hands go?',
        options: [
            {
                id: 'co-a',
                label: 'Untangle the main waterwheel and wedge a wooden guard beside it so the whole hillside flows cleanly on its own.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                observer: {
                    headline: 'Fixes the Root Gear Once',
                    meaning:
                        'You hate patching the same squeak twice. You instinctively hunt for the one upstream fix that makes everything downstream run smoother.',
                    tradeoff: 'Neat machinery feels great, though watch out for trimming away wild, messy growth that was actually working.',
                    frameworks: ['O*NET: Realistic + Conventional', 'Big Five: Orderliness', 'Truity: Builder']
                }
            },
            {
                id: 'co-b',
                label: 'Taste the fruit on the wild vines and trace their roots to figure out why the untamed rows are beating the neat ones.',
                weights: { strategy: 3, creation: 2, horizon: 1 },
                observer: {
                    headline: 'Curiosity Over Old Assumptions',
                    meaning:
                        'Where others see a mess that needs cleaning up, you notice an unexpected clue. You ask why something is thriving before forcing it back into the old pattern.',
                    tradeoff: 'Chasing fascinating surprises is a gift, especially when paired with someone keeping the daily basics running.',
                    frameworks: ['O*NET: Investigative', 'VIA: Curiosity & Judgment', 'CareerExplorer: Research Mindset']
                }
            },
            {
                id: 'co-c',
                label: 'Fill two baskets with the ripest fruit right now and set them by the gate so tired travelers actually taste it tonight.',
                weights: { creation: 2, stewardship: 3, drive: 1 },
                observer: {
                    headline: 'Brings the Work to Real People',
                    meaning:
                        'Clever machinery only matters to you if someone actually enjoys the harvest. You naturally connect behind-the-scenes work to a warm human moment.',
                    tradeoff: 'Delivering immediate joy feels wonderful, just remember not to leave the jammed wheel waiting forever.',
                    frameworks: ['O*NET: Social + Artistic', 'HIGH5: Believer / Storyteller', '16Personalities: Human Impact']
                }
            },
            {
                id: 'co-d',
                label: 'Follow the main creek and open the wooden gates toward the healthiest terraces so none of the precious water goes to dry dirt.',
                weights: { drive: 3, strategy: 2, architecture: 1 },
                observer: {
                    headline: 'Focuses Energy Where It Counts',
                    meaning:
                        'You naturally spot what deserves your best time and energy. Instead of spreading yourself thin across every branch, you pour fuel where the harvest is real.',
                    tradeoff: 'Cutting back weak branches works best when you let others know what you are protecting, not just what you are letting go.',
                    frameworks: ['MAPP: Focused Results', 'O*NET: Enterprising', 'CareerFitter: Practical Prioritizer']
                }
            }
        ]
    },
    {
        id: 'lantern-market',
        number: 6,
        title: 'The Lantern Market',
        realm: 'The Trade-Off Square',
        motif: 'lanterns',
        palette: ['#221138', '#3e1a4a', '#4a2439'],
        accent: '#fcd34d',
        narrative:
            'In a quiet midnight square, a lantern-maker sets four glowing glass lamps on a velvet cloth. Each one lights a real road ahead, and each one is too heavy to carry alongside the others. If you can only lift one for the next stretch of your life, which wins?',
        options: [
            {
                id: 'lm-a',
                label: 'The Wind Lantern. Total freedom to choose your own roads, hours, and direction, even when the trail is steep.',
                weights: { horizon: 3, drive: 2, creation: 1 },
                observer: {
                    headline: 'Freedom Comes First',
                    meaning:
                        'Being boxed in or hovered over drains you faster than hard work ever could. Room to steer your own path is essential fuel for you.',
                    tradeoff: 'Wide-open freedom also means building your own rhythm and staying steady when nobody hands you a map.',
                    frameworks: ['MAPP: Independence Driver', 'CareerFitter: Self-Directed Space', 'CareerExplorer: Autonomy Value']
                }
            },
            {
                id: 'lm-b',
                label: 'The Prism Lantern. Quiet mastery of a craft so sharp and original that people pause just to take it in.',
                weights: { creation: 3, architecture: 2, strategy: 1 },
                observer: {
                    headline: 'Devoted to Real Craft',
                    meaning:
                        'Hollow hype leaves you cold. You care deeply about making things that hold up under close inspection and carry your genuine standard of quality.',
                    tradeoff: 'Caring that deeply about craft can occasionally make you polish something past the point where it was already ready to share.',
                    frameworks: ['VIA: Love of Learning & Creativity', 'O*NET: Artistic + Investigative', 'Big Five: Aesthetic Depth']
                }
            },
            {
                id: 'lm-c',
                label: 'The Beacon Lantern. A bright light set high enough that one bold turn from you reshapes the whole valley below.',
                weights: { drive: 3, strategy: 2, stewardship: 1 },
                observer: {
                    headline: 'Hungry for Real Reach',
                    meaning:
                        'You are ready for larger rooms and bigger stakes. You want your judgment and energy applied where the ripple effect is unmistakable.',
                    tradeoff: 'High hills catch stronger wind, so bigger reach asks for thicker skin alongside clear judgment.',
                    frameworks: ['O*NET: Enterprising', 'MAPP: Influence & Growth', 'HIGH5: Commander']
                }
            },
            {
                id: 'lm-d',
                label: 'The Hearth Lantern. Deep trust, loyal companions, and a life that stays warm and full long after the work is put away.',
                weights: { stewardship: 3, architecture: 1, horizon: 2 },
                observer: {
                    headline: 'Protects a Whole, Rich Life',
                    meaning:
                        'You refuse to win a shiny prize if it costs you your peace or the people you love. You measure real success across every part of your life.',
                    tradeoff: 'Valuing warmth and peace can occasionally make you hold back from asking for the bigger room or reward you actually earned.',
                    frameworks: ['VIA: Love & Balance', 'CareerExplorer: Cultural Fit', 'Big Five: Warmth & Stability']
                }
            }
        ]
    },
    {
        id: 'campfire-circle',
        number: 7,
        title: 'The Circle Around Cold Embers',
        realm: 'The Gathering Ridge',
        motif: 'campfire',
        palette: ['#1a1130', '#311a42', '#3d2536'],
        accent: '#fda4af',
        narrative:
            'Seven tired travelers sit around dying embers arguing over three different routes for tomorrow’s hike. Everyone has a fair point, midnight is closing in, and the mood around the fire is sinking fast. Without even trying, what part do you slip into?',
        options: [
            {
                id: 'cc-a',
                label: 'Listen quietly while the noise swirls, then drop one simple observation that suddenly makes two stubborn camps nod.',
                weights: { strategy: 3, stewardship: 2, creation: 1 },
                observer: {
                    headline: 'Speaks Rarely, Lands Hard',
                    meaning:
                        'You do not need to talk first or loudest to guide a group. You wait until the real knot shows itself, then offer the clear sentence everyone remembers.',
                    tradeoff: 'In fast, noisy circles, waiting too long can let a weaker idea lock in before you share your read.',
                    frameworks: ['16Personalities: Thoughtful Strategist', 'VIA: Perspective', 'HIGH5: Thinker']
                }
            },
            {
                id: 'cc-b',
                label: 'Pick up a dry twig and sketch the three trails, water stops, and steep climbs in the dirt so everyone can actually see them.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                observer: {
                    headline: 'Turns Fog Into a Clear Picture',
                    meaning:
                        'Your gift is making tangled talk concrete. Drawing the options out where everyone can see them lowers anxiety and turns circles into movement.',
                    tradeoff: 'Just leave room for a weird creative idea before locking every line into the dirt too early.',
                    frameworks: ['Truity: Structured Problem Solver', 'HIGH5: Organizer', 'Big Five: Conscientiousness']
                }
            },
            {
                id: 'cc-c',
                label: 'Look over at the two quiet travelers who stopped talking an hour ago, ask what they noticed, and warm the circle back up.',
                weights: { stewardship: 3, horizon: 1, drive: 2 },
                observer: {
                    headline: 'Brings Out the Quiet Voices',
                    meaning:
                        'You know the sharpest insight in a tired group often belongs to the person who stopped fighting for airtime. People relax and trust you fast.',
                    tradeoff: 'Once everyone feels included, make sure the circle still picks a trail before the fire goes out.',
                    frameworks: ['VIA: Leadership & Teamwork', 'HIGH5: Coach', 'Big Five: Warmth']
                }
            },
            {
                id: 'cc-d',
                label: 'Stand up, name the biggest storm risk waiting at dawn, point to the ridge that beats it, and ask who is walking with you.',
                weights: { drive: 3, horizon: 2, strategy: 1 },
                observer: {
                    headline: 'Breaks the Deadlock',
                    meaning:
                        'You can tell when careful talk has turned into stalling. Being willing to make a clear call gives tired groups their energy back.',
                    tradeoff: 'Pair your decisive move with one quick check—"anything I missed?"—so the group owns the march with you.',
                    frameworks: ['O*NET: Enterprising', 'MAPP: Leadership Drive', 'Big Five: Assertiveness']
                }
            }
        ]
    },
    {
        id: 'half-finished-library',
        number: 8,
        title: 'The Library of Half-Finished Maps',
        realm: 'The Archive Spire',
        motif: 'library',
        palette: ['#131135', '#211c52', '#173452'],
        accent: '#f0abfc',
        narrative:
            'You unlock a round tower room packed with half-built brass contraptions, unfinished atlases, and ink-stained journals left behind by past wanderers. You have a whole rainy weekend inside with zero interruptions. Which table pulls you in?',
        options: [
            {
                id: 'hf-a',
                label: 'The blank oak table by the window. Pull three weird scraps from different shelves and invent something totally new.',
                weights: { creation: 3, horizon: 2, strategy: 1 },
                observer: {
                    headline: 'Original Mash-Up Maker',
                    meaning:
                        'Your mind sparks when combining ideas from totally separate worlds into something nobody else thought to stitch together.',
                    tradeoff: 'Starting fresh creations is thrilling; light finishing habits help your favorite sparks cross the finish line.',
                    frameworks: ['O*NET: Artistic', 'VIA: Creativity', 'HIGH5: Chameleon']
                }
            },
            {
                id: 'hf-b',
                label: 'The workbench with the almost-working brass compass. Hunt down the last jammed spring and finally make it spin.',
                weights: { architecture: 3, drive: 2, strategy: 1 },
                observer: {
                    headline: 'Satisfied Finisher',
                    meaning:
                        'The world is full of abandoned dreams. You get genuine satisfaction from solving the stubborn final knot and making something real actually work.',
                    tradeoff: 'Be careful not to spend all your time fixing other people’s half-baked projects instead of building your own.',
                    frameworks: ['HIGH5: Deliverer', 'Big Five: Self-Discipline', 'Truity: Finisher']
                }
            },
            {
                id: 'hf-c',
                label: 'The wall of loose star charts. Piece together how six scattered scraps actually trace one hidden coastline.',
                weights: { strategy: 3, architecture: 2, creation: 1 },
                observer: {
                    headline: 'Hidden-Pattern Connector',
                    meaning:
                        'You spot invisible connections across separate corners. Where others see a pile of random scraps, you see one unified map.',
                    tradeoff: 'When you share your big connection, give people one simple entry point so they can follow your leap.',
                    frameworks: ['123test: Abstract Reasoning', 'O*NET: Investigative', 'HIGH5: Strategist']
                }
            },
            {
                id: 'hf-d',
                label: 'The storyteller’s desk. Turn the densest, dustiest riddle books into vivid plain-spoken tales anyone could fall in love with.',
                weights: { creation: 3, stewardship: 3 },
                observer: {
                    headline: 'Plain-Spoken Translator',
                    meaning:
                        'You live at a rare crossroads of depth and warmth. Turning intimidating complexity into something clear and human is a huge gift.',
                    tradeoff: 'Never let people treat clear translation as light decoration—clarity is often the hardest work in the room.',
                    frameworks: ['O*NET: Artistic + Social', 'VIA: Curiosity & Social Intelligence', '16Personalities: Communicator']
                }
            }
        ]
    },
    {
        id: 'shifting-gravity',
        number: 9,
        title: 'The Shifting Gravity Room',
        realm: 'The Weightless Hall',
        motif: 'gravity',
        palette: ['#09172e', '#102a4c', '#291547'],
        accent: '#67e8f9',
        narrative:
            'Mid-stride, the floor tilts ninety degrees and gravity lets go. What used to be the wall is now the path forward, and your neatly packed satchel floats open in midair. What is your honest gut reaction in the first thirty seconds?',
        options: [
            {
                id: 'sg-a',
                label: 'A sudden calm snap of focus. If down is sideways now, what brand-new doors just came within reach?',
                weights: { horizon: 3, strategy: 3 },
                observer: {
                    headline: 'Sharpens When the Floor Moves',
                    meaning:
                        'Sudden change wakes up your best thinking instead of scattering it. While others miss the old floor, you are already mapping the new angles.',
                    tradeoff: 'Remember that people beside you may still be catching their breath while you are already three moves ahead.',
                    frameworks: ['Big Five: Emotional Stability + Openness', 'CareerFitter: High-Change Resilience', '123test: Spatial Flexibility']
                }
            },
            {
                id: 'sg-b',
                label: 'Catch your three essential tools first and clip them to your belt so nothing vital drifts out of reach.',
                weights: { architecture: 3, drive: 2, horizon: 1 },
                observer: {
                    headline: 'Steady Under Sudden Chaos',
                    meaning:
                        'When everything flips at once, your calm reflex is protecting what actually matters first instead of chasing floating clutter.',
                    tradeoff: 'Once the room settles, check whether all three old tools still fit the new rules.',
                    frameworks: ['Big Five: Composure & Order', 'HIGH5: Focus', 'CareerFitter: Steady Operator']
                }
            },
            {
                id: 'sg-c',
                label: 'Reach out and steady the nearest floating companion first so nobody drifts into a stone wall alone.',
                weights: { stewardship: 3, horizon: 2, drive: 1 },
                observer: {
                    headline: 'Looks Out for People First',
                    meaning:
                        'Your instinct tracks human beings before objects. When life gets bumpy, people naturally gravitate toward you because they know you have their back.',
                    tradeoff: 'Remember to clip your own tether too so you do not wear yourself out catching everyone else.',
                    frameworks: ['VIA: Bravery & Kindness', '16Personalities: Protector', 'HIGH5: Empathizer']
                }
            },
            {
                id: 'sg-d',
                label: 'Push lightly off the nearest pillar with a grin just to feel how the air moves before deciding where to aim.',
                weights: { creation: 2, horizon: 3, strategy: 1 },
                observer: {
                    headline: 'Playful Experimenter',
                    meaning:
                        'You treat sudden twists like a live playground rather than a disaster. Testing the physics playfully is how you learn fast.',
                    tradeoff: 'In serious rooms, a quick word explaining what you are testing helps nervous folks trust your curiosity.',
                    frameworks: ['CareerExplorer: Experimental Style', 'VIA: Playfulness & Curiosity', 'Big Five: Openness']
                }
            }
        ]
    },
    {
        id: 'signal-tower',
        number: 10,
        title: 'The Silent Signal Tower',
        realm: 'The High Watch',
        motif: 'tower',
        palette: ['#141036', '#261857', '#0e3752'],
        accent: '#67e8f9',
        narrative:
            'From a glass watchtower above the clouds, you spot a massive dark squall rolling toward the valley below. Down in the streets, nobody has noticed the sky changing yet. You have four ways to warn them. Which feels most natural to you?',
        options: [
            {
                id: 'st-a',
                label: 'Rig a small spinning wind-vane and drop it straight into the market square so people can see the shifting air with their own eyes.',
                weights: { creation: 3, architecture: 2, strategy: 2 },
                observer: {
                    headline: 'Shows Proof Instead of Arguing',
                    meaning:
                        'You intuitively know that letting someone see or touch a real working demonstration beats a long lecture every single time.',
                    tradeoff: 'Just keep the focus on what the demonstration means for them, not only how clever the device is.',
                    frameworks: ['O*NET: Artistic + Realistic', 'HIGH5: Strategist + Deliverer', 'CareerExplorer: Hands-On Maker']
                }
            },
            {
                id: 'st-b',
                label: 'Send a single crisp note down the bell-wire naming the exact bridge and river bend the rain will hit first.',
                weights: { strategy: 3, drive: 2, creation: 1 },
                observer: {
                    headline: 'Cuts Straight to What Matters',
                    meaning:
                        'You do not overwhelm busy people with fifty clouds in the sky. You name the exact stake they already care about in one unforgettable line.',
                    tradeoff: 'Sharp clarity opens doors quickly; staying around for the follow-up conversation helps people act on it.',
                    frameworks: ['O*NET: Investigative + Enterprising', 'Truity: Clear Communicator', 'MAPP: Persuasion']
                }
            },
            {
                id: 'st-c',
                label: 'Hurry down the spiral stairs and knock quietly on the doors of two trusted town elders so they can prepare without causing a stampede.',
                weights: { stewardship: 3, drive: 2, strategy: 1 },
                observer: {
                    headline: 'Quiet, Trusted Messenger',
                    meaning:
                        'You know real change happens through personal trust and calm private honesty, not shouting from a rooftop.',
                    tradeoff: 'Working quietly behind the curtain keeps the peace, though make sure your own insight does not go completely unseen.',
                    frameworks: ['16Personalities: Quiet Diplomat', 'VIA: Prudence & Social Intelligence', 'CareerFitter: Consultative']
                }
            },
            {
                id: 'st-d',
                label: 'Strike a match to the great bronze brazier at the top of the tower and call the whole valley toward high ground before dark.',
                weights: { drive: 3, stewardship: 2, architecture: 1 },
                observer: {
                    headline: 'Rallies the Whole Town',
                    meaning:
                        'When a real moment arrives, you do not hesitate. You know how to wake up a sleepy crowd and turn scattered concern into shared action.',
                    tradeoff: 'Double-check the horizon before lighting the biggest signal fire so people always trust your call.',
                    frameworks: ['O*NET: Enterprising + Social', 'HIGH5: Catalyst / Commander', 'Big Five: Energy & Agency']
                }
            }
        ]
    },
    {
        id: 'price-of-crown',
        number: 11,
        title: 'The High Balcony',
        realm: 'The Upper Terrace',
        motif: 'crown',
        palette: ['#241136', '#3d194d', '#1c2a54'],
        accent: '#fcd34d',
        narrative:
            'A quiet caretaker unlocks an iron gate onto a wide stone balcony two stories above any room you have stood in before. Below stretches a living city of workshops, bridges, and dark forests. "Every higher vantage asks something real of the person standing here," she says. "Which weight are you honestly willing to carry?"',
        options: [
            {
                id: 'pc-a',
                label: 'Holding the front lantern when the fog rolls in, knowing there is no map and everyone is watching which step you take next.',
                weights: { drive: 3, horizon: 2, strategy: 1 },
                observer: {
                    headline: 'Ready to Stand at the Front',
                    meaning:
                        'You are willing to carry real responsibility without a safety script. You would rather have genuine say in the outcome than stay safely hidden in the back.',
                    tradeoff: 'Carrying the front lantern is exhilarating, just make sure you build real rest into your life so the weight stays healthy.',
                    frameworks: ['MAPP: Responsibility & Agency', 'O*NET: Enterprising', 'CareerExplorer: Leadership Trajectory']
                }
            },
            {
                id: 'pc-b',
                label: 'Setting down your own chisel so ten younger makers in the courtyard have the space, tools, and nerve to build something bigger than you could alone.',
                weights: { stewardship: 3, architecture: 2, drive: 1 },
                observer: {
                    headline: 'Multiplies Other People’s Gifts',
                    meaning:
                        'You understand the rare leap from doing every brilliant piece yourself to creating the conditions where a whole circle of people does their best work.',
                    tradeoff: 'Keep one small personal workbench on the side so your own hands never lose the joy of making things.',
                    frameworks: ['HIGH5: Coach + Organizer', 'VIA: Leadership', 'Truity: People-First Builder']
                }
            },
            {
                id: 'pc-c',
                label: 'Leaving familiar walls behind to walk into a strange city where nobody knows your name, earning trust from scratch by what you notice and build.',
                weights: { horizon: 3, strategy: 2, creation: 1 },
                observer: {
                    headline: 'Unbound Reinventor',
                    meaning:
                        'You are willing to feel like a beginner for a season if it means breaking out of a ceiling that no longer fits who you are becoming.',
                    tradeoff: 'Fresh outsider eyes spot huge truths—just pair them with genuine respect for the people who already built the city.',
                    frameworks: ['CareerExplorer: Reinvention', 'Big Five: High Openness', '123test: Transferable Aptitude']
                }
            },
            {
                id: 'pc-d',
                label: 'Turning down noisy invitations from the lower square so you can pour real time into one unmistakable body of work that lasts.',
                weights: { creation: 3, architecture: 2, horizon: 1 },
                observer: {
                    headline: 'Depth Over Noise',
                    meaning:
                        'You know that chasing every shiny offer thins out your best gifts. You would rather leave behind something unmistakably yours than collect empty applause.',
                    tradeoff: 'Remember to step out of the studio occasionally so the right people actually get to see what you built.',
                    frameworks: ['VIA: Perseverance & Creativity', 'Big Five: Focus', 'CareerFitter: Deep Mastery']
                }
            }
        ]
    },
    {
        id: 'end-of-world-mirror',
        number: 12,
        title: 'The Mirror at the End of the World',
        realm: 'The Tower Glass',
        motif: 'mirror',
        palette: ['#130b2e', '#261452', '#0d344f'],
        accent: '#f0abfc',
        narrative:
            'At the very top of the spire stands a tall silver mirror framed in starlight. Before the glass clears to show your reflection, it asks one quiet, ordinary question, like an old friend over late-night tea: "A year from tonight, what would make you smile and think, yeah, I really stepped into myself?"',
        options: [
            {
                id: 'mw-a',
                label: 'Looking back at tangled, intimidating riddles I once thought were above my head and realizing I walked right through them.',
                weights: { strategy: 3, drive: 2, horizon: 2 },
                observer: {
                    headline: 'Outgrows Old Ceilings',
                    meaning:
                        'Your deepest hunger is bigger, truer puzzles. You come alive when you prove to yourself that rooms you once thought were out of reach actually fit you.',
                    tradeoff: 'Pause and enjoy each summit for a minute before immediately scanning for the next mountain.',
                    frameworks: ['MAPP: Growth & Challenge', 'O*NET: Investigative + Enterprising', 'VIA: Curiosity']
                }
            },
            {
                id: 'mw-b',
                label: 'Pointing to real things I made from scratch—stories, tools, or spaces—that unmistakably carry my voice and actually helped people.',
                weights: { creation: 3, stewardship: 2, horizon: 1 },
                observer: {
                    headline: 'Voice & Usefulness Together',
                    meaning:
                        'You do not want growth that erases who you are. Your best chapter blends unmistakable originality, hands-on making, and genuine usefulness to real people.',
                    tradeoff: 'Never feel shy about asking for full respect and fair reward for work that carries your signature.',
                    frameworks: ['O*NET: Artistic + Social', 'VIA: Creativity & Meaning', 'HIGH5: Storyteller']
                }
            },
            {
                id: 'mw-c',
                label: 'Looking around at a once-stressed circle of people who now breathe easier, trust one another, and take real pride in what we built together.',
                weights: { architecture: 3, stewardship: 3, drive: 1 },
                observer: {
                    headline: 'Turns Chaos Into Pride & Calm',
                    meaning:
                        'You feel deepest fulfillment when transforming frayed, noisy spaces into steady, humane places where people do work they are genuinely proud of.',
                    tradeoff: 'Choose places and leaders who actually appreciate calm craftsmanship rather than rewarding constant drama.',
                    frameworks: ['Big Five: Conscientiousness + Agreeableness', 'Truity: Steady Builder', 'CareerFitter: Collaborative Structure']
                }
            },
            {
                id: 'mw-d',
                label: 'Realizing I stopped squeezing myself into small chairs other people set out, and finally built a table of my own.',
                weights: { drive: 3, horizon: 3, creation: 1 },
                observer: {
                    headline: 'Authors Their Own Path',
                    meaning:
                        'You have outgrown waiting to be picked. Your truest path is proactive creation: spotting real needs and shaping your work and life around your full range.',
                    tradeoff: 'Building your own table takes patience during the quiet middle stretch, so keep your daily habits gentle and steady.',
                    frameworks: ['CareerExplorer: Self-Authorship', 'MAPP: Autonomy + Impact', 'HIGH5: Catalyst']
                }
            }
        ]
    }
];
