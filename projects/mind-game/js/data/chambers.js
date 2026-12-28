export const CHAMBERS = [
    {
        id: 'threshold',
        number: 1,
        title: 'The Mousehole & The Threshold',
        realm: 'The Outer Corridor',
        motif: 'threshold',
        palette: ['#130b2e', '#241352', '#122b4d'],
        accent: '#67e8f9',
        narrative:
            'A low, open stone archway curves into the wall at the end of a quiet corridor. No sign explains what lies beyond, only a cool draft pulling inward. Along the stone beside the opening, earlier travelers have scratched a jumble of arrows and symbols in white chalk, half of them smudged out, and someone left a stub of chalk resting on a ledge. Before you move past the arch, what do you actually do?',
        options: [
            {
                id: 'th-a',
                label: 'Crouch beside the wall and study the smudged chalk marks first to figure out what made earlier travelers hesitate.',
                weights: { strategy: 3, architecture: 2, horizon: 1 },
                nextBridge:
                    'After a minute of tracing the overlapping chalk arrows, one sketch clicks into focus: a towering figure seated right past the bend. Tucking that quiet warning away, you duck under the low stone arch and follow the draft into a vaulted hall.',
                observer: {
                    headline: 'Quiet Detective Before Moving',
                    meaning:
                        'You look for clues before stepping into the dark. Instead of brushing off old warnings, you treat other people’s false starts as free intelligence.',
                    tradeoff: 'Sometimes the real clues only appear once you cross the doorway, so watch out for lingering too long on the outside.',
                    frameworks: ['O*NET: Investigative', '123test: Pattern Reading', 'Big Five: Intellect']
                }
            },
            {
                id: 'th-b',
                label: 'Duck straight under the arch. You only really understand a strange place once you are standing inside it.',
                weights: { horizon: 3, drive: 2, creation: 1 },
                nextBridge:
                    'You duck straight under the low stone arch without looking back, letting the cool draft pull you through a winding tunnel until it opens into a vaulted hall.',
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
                label: 'Pick up the chalk stub from the ledge and draw a clear mark of your own beside the arch so whoever walks past next has a clean sign.',
                weights: { stewardship: 3, creation: 2, architecture: 1 },
                nextBridge:
                    'You set the chalk stub back on the ledge, glance once at the fresh arrow you left for the next traveler, and duck under the stone arch into a winding passage that opens into a vaulted hall.',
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
                label: 'Test the curved stonework and check the footing just inside the arch so you know the passage is solid and the way back stays clear.',
                weights: { architecture: 3, drive: 1, strategy: 2 },
                nextBridge:
                    'Satisfied that the carved arch is solid and your retreat stays unobstructed, you duck beneath the stone curve and follow the cool draft into a vaulted hall.',
                observer: {
                    headline: 'Grounded Builder',
                    meaning:
                        'You are totally willing to walk into unfamiliar places, as long as you understand how the passage is built and where the exits sit.',
                    tradeoff: 'Checking every stone keeps you safe, though once in a while a great leap asks you to step before every detail is certain.',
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
        palette: ['#1b0b2e', '#3a134d', '#1c244f'],
        accent: '#f0abfc',
        narrative:
            'In the center of the hall, a towering Giant rests two mismatched goblets on a slab of dark stone. "One takes you to Fairyland," he grins. "One turns you to ash. Pick, or walk back down the tunnel." Something in the way he smiles makes you wonder whether the game itself is rigged, or if he is only trying to make you doubt yourself. What is your honest gut move?',
        options: [
            {
                id: 'gd-a',
                label: 'Ignore both cups, look past his elbow, and hunt for a loose stone or hidden passage behind the table.',
                weights: { strategy: 3, horizon: 3, drive: 1 },
                nextBridge:
                    'Sure enough, a narrow seam in the masonry sits unguarded behind his chair. You slip past while he chuckles over his own cups and push through an ivy-draped archway into open twilight air.',
                observer: {
                    headline: 'Refuses Rigged Choices',
                    meaning:
                        'When someone hands you a suspicious binary, you refuse to accept the container. You instinctively step outside the rules and inspect the room itself.',
                    tradeoff: 'People who love strict rules can misunderstand your side-door thinking until you show them why the original game felt off.',
                    frameworks: ['123test: Lateral Reasoning', 'MAPP: Problem-Solving Instinct', 'Big Five: Divergent Thinking']
                }
            },
            {
                id: 'gd-b',
                label: 'Pull up a stool and ask why he is stuck guarding this table at all. Keep him talking until you see what he actually wants.',
                weights: { stewardship: 3, strategy: 2, creation: 1 },
                nextBridge:
                    'Ten minutes later, the Giant is still rambling about how nobody ever asks how he ended up at that table. Grinning for real now, he leans back and waves you past his elbow toward an ivy-draped archway.',
                observer: {
                    headline: 'Reads the Person Behind the Gate',
                    meaning:
                        'You assume every stubborn barrier has a human story or motive underneath it. Curiosity and calm conversation are your favorite keys.',
                    tradeoff: 'A few rigged traps do not soften with conversation, so knowing when to walk around matters too.',
                    frameworks: ['16Personalities: Perceptive Listener', 'VIA: Social Intelligence', 'HIGH5: Empathizer']
                }
            },
            {
                id: 'gd-c',
                label: 'Push both cups aside and offer him a brand-new riddle on your own terms.',
                weights: { drive: 3, horizon: 2, creation: 1 },
                nextBridge:
                    'Startled to meet a traveler who refuses to play by his script, the Giant lets out a booming laugh, calls your wager fair, and swings open an ivy-draped archway behind him.',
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
                label: 'Hang back in the shadows and watch another traveler take a turn first to see how the table actually behaves.',
                weights: { architecture: 3, strategy: 2, stewardship: 1 },
                nextBridge:
                    'Watching the next traveler step up reveals a subtle tilt in the stone slab, and an unlatched side passage behind the Giant’s knee. Waiting for the table to reset, you slip silently out through an ivy-draped archway.',
                observer: {
                    headline: 'Patient Systems Watcher',
                    meaning:
                        'You treat mystery like mechanics. Watching one full cycle tells you more than guessing in the dark ever could.',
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
        palette: ['#131138', '#221b54', '#133752'],
        accent: '#6ee7b7',
        narrative:
            'Ahead stretches an impossibly wide valley glowing under violet twilight. Four landmarks shimmer in the distance, none of them marked on any map. Which one pulls your eyes first?',
        options: [
            {
                id: 'fl-a',
                label: 'A glass observatory on the highest ridge where you can see how every river, bridge, and road connects.',
                weights: { strategy: 3, architecture: 2, horizon: 1 },
                nextBridge:
                    'You follow a slate trail climbing toward the glass observatory, until the hillside drops suddenly into a misty canyon spanned by a swaying rope bridge.',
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
                nextBridge:
                    'Drawn by the warm hum of music, you head toward the lantern theater, only to discover a misty canyon cutting straight across your path, spanned by a swaying rope bridge.',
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
                nextBridge:
                    'You set off briskly toward the masts of the harbor, until the lane narrows at the edge of a misty canyon, where the only way across is a swaying rope bridge.',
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
                nextBridge:
                    'You follow the narrow deer path toward the unnamed hills until the ferns part suddenly at the rim of a misty canyon, crossed by a single swaying rope bridge.',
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
        palette: ['#18123a', '#242954', '#143c4a'],
        accent: '#6ee7b7',
        narrative:
            'Halfway across the swaying rope bridge, two travelers are stuck arguing. One wants to hurry across before the wind picks up; the other wants to inch along slowly so the ropes stay steady. Neither is budging, and nobody can get past. What feels like your honest first instinct?',
        options: [
            {
                id: 'gb-a',
                label: 'Ask each of them what they are actually seeing, maybe one hears a storm coming and the other spotted a frayed rope, so they stop talking past each other.',
                weights: { stewardship: 3, creation: 1, strategy: 2 },
                nextBridge:
                    'Once they actually hear each other out, the tension breaks, one really did spot dark clouds and the other saw a loose plank near the rail. Working together, all three of you cross safely and follow a terraced path toward the hum of turning brass wheels.',
                observer: {
                    headline: 'Calms the Storm in the Room',
                    meaning:
                        'You hear the real worry hiding underneath loud disagreement. Once people feel understood instead of brushed off, you unlock movement nobody else could force.',
                    tradeoff: 'Soaking up other people’s stress takes real energy, so remember not to carry everyone’s tension home with you.',
                    frameworks: ['VIA: Perspective & Fairness', '16Personalities: Mediator Instinct', 'Big Five: High Agreeableness']
                }
            },
            {
                id: 'gb-b',
                label: 'Suggest testing just the next ten feet together at a medium pace so everyone can feel how the bridge actually handles before arguing about the rest.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                nextBridge:
                    'Ten calm feet prove the ropes hold far steadier than either feared. With the guesswork out of the way, everyone crosses smoothly and heads down a terraced path echoing with the hum of brass wheels.',
                observer: {
                    headline: 'Replaces Arguing With a Small Test',
                    meaning:
                        'Instead of debating theories in midair, you propose a tiny, safe experiment that lets real evidence settle the disagreement.',
                    tradeoff: 'Sometimes nervous people need thirty seconds to feel heard before they are ready to trust even a smart small test.',
                    frameworks: ['Truity: Practical Investigator', '123test: Applied Logic', 'HIGH5: Problem Solver']
                }
            },
            {
                id: 'gb-c',
                label: 'Offer to go across first yourself and call back from the far bank so they can see the ropes hold instead of standing frozen in the wind.',
                weights: { drive: 3, horizon: 1, stewardship: 2 },
                nextBridge:
                    'Seeing you reach the far bank calmly breaks the stalemate. Both travelers hurry across behind you, and the trail winds down a terraced hillside echoing with the hum of brass wheels.',
                observer: {
                    headline: 'Steps Forward When Everyone Freezes',
                    meaning:
                        'When standing still is riskier than moving, you step up and take the first uncertain move so everyone else can follow.',
                    tradeoff: 'If you always volunteer to go first, people around you can get used to waiting instead of building their own nerve.',
                    frameworks: ['MAPP: Decisive Drive', 'HIGH5: Commander', 'Big Five: Assertiveness']
                }
            },
            {
                id: 'gb-d',
                label: 'Suggest stopping the clump altogether: go one at a time at whatever pace each person wants, leaving a gap so nobody shakes the ropes for the next person.',
                weights: { creation: 3, strategy: 2, architecture: 1 },
                nextBridge:
                    'Both travelers blink at how simple that is. One crosses briskly, the next takes their time, and you follow last, stepping off the far bank onto a terraced path humming with turning brass wheels.',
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
        palette: ['#181236', '#1e2c45', '#1b3a3a'],
        accent: '#93c5fd',
        narrative:
            'You step into a glowing terraced orchard fed by a narrow hillside stream that flows through stone water channels to turn a row of old brass wheels. Half the brass wheels are jammed with tangled vines, yet the wild overgrown branches are heavy with the brightest fruit in the valley. You have one hour of twilight left here. Where do your hands go?',
        options: [
            {
                id: 'co-a',
                label: 'Untangle the main brass wheel and wedge a flat stone guard beside it so the stream turns the whole hillside cleanly on its own.',
                weights: { architecture: 3, strategy: 2, drive: 1 },
                nextBridge:
                    'With a satisfying metallic clank, the main brass wheel catches the stream and the whole orchard hums back to life. Wiping your hands, you follow the warm lantern glow out the orchard gate into a quiet midnight plaza.',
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
                label: 'Taste the fruit on the wild vines and trace where their roots reach into the hillside stream to figure out why the untamed rows are beating the neat ones.',
                weights: { strategy: 3, creation: 2, horizon: 1 },
                nextBridge:
                    'Tracing the roots reveals a rich mineral seam hidden beneath the old stone channels, a quiet discovery worth keeping. Pocketing a bright piece of fruit, you stroll out the orchard gate into a quiet midnight plaza.',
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
                label: 'Fill two baskets with the ripest fruit right now and set them by the orchard gate so tired travelers passing through actually taste it tonight.',
                weights: { creation: 2, stewardship: 3, drive: 1 },
                nextBridge:
                    'By the time you step through the orchard gate yourself, two passing travelers are already grinning over the baskets you left. Still smiling, you follow the lantern-lit lane into a quiet midnight plaza.',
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
                label: 'Adjust the wooden gates along the stone water channels so the strongest stream current goes straight to the terraces bearing the heaviest fruit instead of dry dirt.',
                weights: { drive: 3, strategy: 2, architecture: 1 },
                nextBridge:
                    'The redirected stream surges down the best terraces, turning a trickle into a real harvest. Stepping out past the orchard gate, you follow the lantern-lit lane into a quiet midnight plaza.',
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
            'In the midnight plaza, a quiet lantern-maker sets four glowing glass lamps on a violet velvet cloth. Each one lights a real road ahead, and each one is too heavy to carry alongside the others. If you can only lift one for the next stretch of your life, which wins?',
        options: [
            {
                id: 'lm-a',
                label: 'The Wind Lantern. Total freedom to choose your own roads, hours, and direction, even when the trail is steep.',
                weights: { horizon: 3, drive: 2, creation: 1 },
                nextBridge:
                    'Lifting the Wind Lantern, you feel the lane open wide ahead of you. Half a mile up the ridge, its pale blue beam catches a circle of travelers huddled around dying embers.',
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
                nextBridge:
                    'As you lift the Prism Lantern, soft bands of violet and gold ripple across the cobblestones. Carrying its bright glow up the ridge, you come upon a circle of travelers huddled around dying embers.',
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
                nextBridge:
                    'The Beacon Lantern throws a wide golden beam halfway across the hills. Following its reach up the ridge, you walk up to a circle of travelers huddled around dying embers.',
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
                nextBridge:
                    'The Hearth Lantern warms your palms like a cup of tea on a cold night. Carrying its steady amber glow up the ridge, you arrive at a circle of travelers huddled around dying embers.',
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
            'Seven tired travelers sit around the fading fire arguing over three different trails for tomorrow’s climb. Everyone has a fair point, midnight is closing in, and the mood in the circle is sinking fast. Without even trying, what part do you slip into?',
        options: [
            {
                id: 'cc-a',
                label: 'Listen silently while the noise swirls, then drop one simple observation that suddenly makes two stubborn camps nod.',
                weights: { strategy: 3, stewardship: 2, creation: 1 },
                nextBridge:
                    'The circle goes quiet for a beat, then two travelers laugh and agree on a shared trail. As camp settles down, one of them points you toward a round stone tower nearby, the old Library of Maps, left unlocked for anyone still wide awake.',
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
                nextBridge:
                    'Seeing the three routes scratched side by side in the dirt settles the debate in five minutes. Impressed by your sketch, a traveler gestures up the hill to a round stone tower, the old Library of Maps, open to anyone still awake.',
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
                nextBridge:
                    'Once the two quiet travelers speak up, they point out a sheltered pass nobody else remembered. Grateful for the warmth you brought back to the fire, one of them hands you a brass key to a round stone tower nearby, the old Library of Maps.',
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
                nextBridge:
                    'Your clear call snaps the circle out of its loop, and everyone packs their gear with fresh energy. Before turning in, a guide points up the hill to a round stone tower, the old Library of Maps, stocked with charts for tomorrow’s climb.',
                observer: {
                    headline: 'Breaks the Deadlock',
                    meaning:
                        'You can tell when careful talk has turned into stalling. Being willing to make a clear call gives tired groups their energy back.',
                    tradeoff: 'Pair your decisive move with one quick check, "anything I missed?", so the group owns the march with you.',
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
        palette: ['#171038', '#291c5c', '#183254'],
        accent: '#f0abfc',
        narrative:
            'Inside the round stone tower, tall shelves overflow with half-drawn atlases, torn coastline charts, faded city maps, and jars of ink left behind by past wanderers. You have a whole quiet night inside with zero interruptions. Which map table pulls you in?',
        options: [
            {
                id: 'hf-a',
                label: 'Unroll a blank sheet of vellum, borrow rivers, harbors, and mountain passes from three half-drawn maps, and start charting a brand-new island nobody has imagined yet.',
                weights: { creation: 3, horizon: 2, strategy: 1 },
                nextBridge:
                    'Hours slip by in a happy blur as fresh ink dries across your brand-new coastline. Rolling your map up as dawn turns the skylight violet, you push open the tall glass doors leading into the tower’s upper conservatory.',
                observer: {
                    headline: 'Original Mash-Up Maker',
                    meaning:
                        'Your mind sparks when combining pieces from totally separate worlds into something nobody else thought to stitch together.',
                    tradeoff: 'Starting fresh creations is thrilling; light finishing habits help your favorite sparks cross the finish line.',
                    frameworks: ['O*NET: Artistic', 'VIA: Creativity', 'HIGH5: Chameleon']
                }
            },
            {
                id: 'hf-b',
                label: 'Grab the nearly finished city map whose last neighborhood was left smudged and misaligned, pull out a brass ruler, and carefully true up the streets so the map actually works.',
                weights: { architecture: 3, drive: 2, strategy: 1 },
                nextBridge:
                    'With the final district squared and inked cleanly, the once-broken city map finally works from edge to edge. Stretching your shoulders as dawn turns the skylight violet, you push open the glass doors into the tower’s upper conservatory.',
                observer: {
                    headline: 'Satisfied Finisher',
                    meaning:
                        'The world is full of abandoned drafts. You get genuine satisfaction from fixing the stubborn final knot and making a real tool actually work.',
                    tradeoff: 'Be careful not to spend all your time fixing other people’s half-baked projects instead of building your own.',
                    frameworks: ['HIGH5: Deliverer', 'Big Five: Self-Discipline', 'Truity: Finisher']
                }
            },
            {
                id: 'hf-c',
                label: 'Pin six torn regional maps onto the cork wall and slide their edges together until you uncover how they all fit into one hidden continent.',
                weights: { strategy: 3, architecture: 2, creation: 1 },
                nextBridge:
                    'When the sixth torn coastline clicks into place, a whole forgotten continent appears across the cork wall. Stepping back with a quiet grin, you push through the tall glass doors into the tower’s upper conservatory.',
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
                label: 'Take the most intimidating navigator’s map, covered in cryptic compass marks, and redraw it as a clear, welcoming illustrated map any first-time traveler could actually read.',
                weights: { creation: 3, stewardship: 3 },
                nextBridge:
                    'You leave your bright, hand-drawn map drying by the front table where the next tired traveler cannot miss it. Smiling to yourself, you push through the tall glass doors into the tower’s upper conservatory.',
                observer: {
                    headline: 'Plain-Spoken Translator',
                    meaning:
                        'You live at a rare crossroads of depth and warmth. Turning intimidating complexity into something clear and human is a huge gift.',
                    tradeoff: 'Never let people treat clear translation as light decoration, clarity is often the hardest work in the room.',
                    frameworks: ['O*NET: Artistic + Social', 'VIA: Curiosity & Social Intelligence', '16Personalities: Communicator']
                }
            }
        ]
    },
    {
        id: 'shifting-gravity',
        number: 9,
        title: 'The Upside-Down Conservatory',
        realm: 'The Weightless Garden',
        motif: 'gravity',
        palette: ['#180c36', '#2e1659', '#162c52'],
        accent: '#67e8f9',
        narrative:
            'You step into a luminous violet glass conservatory where orchids bloom from the ceiling and teacups sit on tables bolted sideways to the walls. Mid-step, a silver chime rings and gravity tips ninety degrees, turning the far glass wall into the floor. Velvet cushions, floating oranges, your lantern, and a startled fellow traveler all lift gently into midair around you. What is your honest first reaction?',
        options: [
            {
                id: 'sg-a',
                label: 'A sudden grin and a snap of focus: if the far wall is the floor now, all those high secret balconies are suddenly right within reach.',
                weights: { horizon: 3, strategy: 3 },
                nextBridge:
                    'Gliding toward what used to be a high balcony, you spot an open spiral staircase tucked behind the floating ferns and climb straight up into the high wind of a glass watchtower.',
                observer: {
                    headline: 'Sharpens When the Floor Moves',
                    meaning:
                        'Sudden change wakes up your best thinking instead of scattering it. While others miss the old floor, you are already spotting brand-new doors.',
                    tradeoff: 'Remember that people beside you may still be catching their breath while you are already three moves ahead.',
                    frameworks: ['Big Five: Emotional Stability + Openness', 'CareerFitter: High-Change Resilience', '123test: Spatial Flexibility']
                }
            },
            {
                id: 'sg-b',
                label: 'Snag your lantern, your rolled-up map, and a cushion out of midair first so nothing important drifts away while the room settles.',
                weights: { architecture: 3, drive: 2, horizon: 1 },
                nextBridge:
                    'With your lantern and map tucked safely under one arm, you touch down cleanly on the new floor and head up a spiral staircase winding into a high glass watchtower.',
                observer: {
                    headline: 'Steady Under Sudden Chaos',
                    meaning:
                        'When everything flips at once, your calm reflex is protecting what actually matters first instead of chasing floating clutter.',
                    tradeoff: 'Once the room settles, check whether all the old items you saved still fit the new rules.',
                    frameworks: ['Big Five: Composure & Order', 'HIGH5: Focus', 'CareerFitter: Steady Operator']
                }
            },
            {
                id: 'sg-c',
                label: 'Reach out and catch the startled traveler drifting past you so nobody tumbles awkwardly into the glass orchids alone.',
                weights: { stewardship: 3, horizon: 2, drive: 1 },
                nextBridge:
                    'You steady your fellow traveler until you both touch down laughing beside a patch of lavender. Spotting a spiral staircase winding upward into the clouds, you climb into a high glass watchtower.',
                observer: {
                    headline: 'Looks Out for People First',
                    meaning:
                        'Your instinct tracks human beings before objects. When life gets bumpy, people naturally gravitate toward you because they know you have their back.',
                    tradeoff: 'Remember to look out for your own footing too so you do not wear yourself out catching everyone else.',
                    frameworks: ['VIA: Bravery & Kindness', '16Personalities: Protector', 'HIGH5: Empathizer']
                }
            },
            {
                id: 'sg-d',
                label: 'Kick lightly off a floating bench and try a slow midair somersault just to feel how the room moves before deciding where to land.',
                weights: { creation: 2, horizon: 3, strategy: 1 },
                nextBridge:
                    'Halfway through a slow, weightless spin, you spot a sunlit hatch in the glass roof opening onto a spiral staircase, so you push off a chandelier and glide straight up into a high watchtower.',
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
        palette: ['#161038', '#2a185c', '#103554'],
        accent: '#67e8f9',
        narrative:
            'From the glass watchtower above the clouds, you spot a massive dark squall rolling toward the valley below. Down in the streets, nobody has noticed the sky changing yet. You have four ways to warn them. Which feels most natural to you?',
        options: [
            {
                id: 'st-a',
                label: 'Rig a small spinning wind-vane and drop it straight into the market square so people can see the shifting air with their own eyes.',
                weights: { creation: 3, architecture: 2, strategy: 2 },
                nextBridge:
                    'Watching your spinning wind-vane wake up the square below proves how far one clear demonstration travels. Beside the parapet, a quiet caretaker nods and unlocks an iron gate onto the tower’s highest balcony.',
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
                nextBridge:
                    'Down below, lanterns flare along the exact river bend you named as crews hustle to secure the bridge. Beside you, a quiet caretaker nods with respect and unlocks an iron gate onto the tower’s highest balcony.',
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
                label: 'Hurry down the spiral stairs and knock silently on the doors of two trusted town elders so they can prepare without causing a stampede.',
                weights: { stewardship: 3, drive: 2, strategy: 1 },
                nextBridge:
                    'Within minutes, calm voices are guiding neighbors indoors with zero panic. Climbing back up the tower steps, you meet a quiet caretaker who unlocks an iron gate onto the highest balcony.',
                observer: {
                    headline: 'Quiet, Trusted Messenger',
                    meaning:
                        'You know real change happens through personal trust and calm private honesty, not shouting from a rooftop.',
                    tradeoff: 'Working silently behind the curtain keeps the peace, though make sure your own insight does not go completely unseen.',
                    frameworks: ['16Personalities: Quiet Diplomat', 'VIA: Prudence & Social Intelligence', 'CareerFitter: Consultative']
                }
            },
            {
                id: 'st-d',
                label: 'Pull the tower’s storm bell yourself, hurry down to the square, and start helping neighbors lash down market stalls and haul goods inside before the first drop falls.',
                weights: { drive: 3, stewardship: 2, architecture: 1 },
                nextBridge:
                    'By the time the first fat raindrops hit the cobblestones, every stall is tied down and half the square is grinning at how fast the town pulled together. Back atop the spire, a quiet caretaker unlocks an iron gate onto the highest balcony.',
                observer: {
                    headline: 'Steps Into the Square & Mobilizes',
                    meaning:
                        'When a real moment arrives, you do not wait around for somebody else to act. You sound the alert and put your own shoulder into rallying everyone around you.',
                    tradeoff: 'Make sure you pause long enough to check the horizon before ringing the biggest bell so people always trust your call.',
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
        palette: ['#241138', '#3d1952', '#1c2a54'],
        accent: '#fcd34d',
        narrative:
            'Out on the wide stone balcony, two stories above any room you have stood in before, stretches a living city of workshops, bridges, and dark forests. "Every higher vantage asks something real of the person standing here," the caretaker says softly. "Which weight are you honestly willing to carry?"',
        options: [
            {
                id: 'pc-a',
                label: 'Holding the front lantern when the fog rolls in, knowing there is no map and everyone is watching which step you take next.',
                weights: { drive: 3, horizon: 2, strategy: 1 },
                nextBridge:
                    'The caretaker smiles softly and steps aside. Holding your own lantern steady in the night breeze, you climb the final twelve marble steps to the very peak of the spire.',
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
                nextBridge:
                    'The caretaker nods as if she has waited a long time to hear that answer, and points you up the final twelve marble steps to the very peak of the spire.',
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
                nextBridge:
                    'A cool breeze sweeps in from the distant hills as the caretaker steps aside, gesturing up the final twelve marble steps to the very peak of the spire.',
                observer: {
                    headline: 'Unbound Reinventor',
                    meaning:
                        'You are willing to feel like a beginner for a season if it means breaking out of a ceiling that no longer fits who you are becoming.',
                    tradeoff: 'Fresh outsider eyes spot huge truths, just pair them with genuine respect for the people who already built the city.',
                    frameworks: ['CareerExplorer: Reinvention', 'Big Five: High Openness', '123test: Transferable Aptitude']
                }
            },
            {
                id: 'pc-d',
                label: 'Turning down noisy invitations from the lower square so you can pour real time into one unmistakable body of work that lasts.',
                weights: { creation: 3, architecture: 2, horizon: 1 },
                nextBridge:
                    'The chatter from the lower square fades to a gentle hush as the caretaker opens the way up the final twelve marble steps to the very peak of the spire.',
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
        palette: ['#150b33', '#291559', '#0e3252'],
        accent: '#f0abfc',
        narrative:
            'Standing at the top of the spire is a tall silver mirror framed in starlight. Before the glass clears to show your reflection, it asks one quiet, ordinary question, like an old friend over late-night tea: "A year from tonight, what would make you smile and think, yeah, I really stepped into myself?"',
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
                label: 'Pointing to real things I made from scratch, stories, tools, or spaces, that unmistakably carry my voice and actually helped people.',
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
                        'You feel deepest fulfillment when transforming frayed, noisy spaces into steady, humane places where people do work they are proud of.',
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
