/**
 * Red-Handed, Combinatorial Scenario & Witness-Graph Templates
 *
 * Every scenario dynamically binds to:
 *  - theme rooms (including optional custom places!)
 *  - theme props & victim
 *  - live cross-player timeline observations (true clues + innocent red herrings)
 *  - player personal quirks (optional)
 *
 * Choices carry mechanical tags:
 *  - moveMode: 'stay' | 'nextRoom' | 'altRoom' | 'quietRoom' | 'crimeRoom' | 'socialRoom'
 *  - heatDelta: raises likelihood of becoming the Emergent Killer (Act I)
 *  - victimProximity: +1/+2 if the action brings the player near the victim
 *  - takeProp: true if player picks up or moves a theme prop
 *  - shadyTag: makes this move look interesting when witnessed by another player
 *  - publicAction: clean, murder-free sentence template for the end-of-game dossier
 *  - witnessSnippet: what another player sees if they cross paths with this event
 */

export const ACT1_SCENARIOS = [
    {
        id: 'a1-overheard-whisper',
        prompt: 'Near the entrance to the {room}, you catch {victim} arguing in hushed tones before slipping away. A {prop} sits unattended on a side table right beside you.',
        choices: [
            {
                key: 'A',
                label: 'Pocket the {prop} and trail {victim} toward the {nextRoom}',
                moveMode: 'nextRoom',
                heatDelta: 3,
                victimProximity: 3,
                takeProp: true,
                shadyTag: true,
                outcome: 'You tuck the {prop} out of sight and shadow {victim} into the {destRoom}, keeping just behind the crowd.',
                publicAction: 'picked up a {prop} near the {room} and followed the commotion into the {destRoom}',
                witnessSnippet: 'slipping into the {destRoom} while tucking a {prop} out of sight'
            },
            {
                key: 'B',
                label: 'Step casually into the {altRoom} to mingle where everyone can see you',
                moveMode: 'altRoom',
                heatDelta: 0,
                victimProximity: 0,
                takeProp: false,
                shadyTag: false,
                outcome: 'You steer clear of the drama, grab a fresh drink, and chat loudly in the {destRoom}.',
                publicAction: 'headed straight into the {destRoom} to mingle in plain sight',
                witnessSnippet: 'chatting casually in the {destRoom} as if nothing was wrong'
            },
            {
                key: 'C',
                label: 'Duck behind the curtain near the {room} to listen for another minute',
                moveMode: 'stay',
                heatDelta: 2,
                victimProximity: 2,
                takeProp: false,
                shadyTag: true,
                outcome: 'You freeze behind the drapery. Footsteps hurry past, leaving the {room} strangely quiet.',
                publicAction: 'lingered silently near the doorway of the {room} to overhear the conversation',
                witnessSnippet: 'stepping out from behind a curtain in the {room} looking startled'
            },
            {
                key: 'D',
                label: 'Move the {prop} onto a shelf in the {quietRoom} so nobody else grabs it',
                moveMode: 'quietRoom',
                heatDelta: 2,
                victimProximity: 1,
                takeProp: true,
                shadyTag: true,
                outcome: 'You carry the {prop} quickly into the {destRoom} and stash it behind a stack of trays.',
                publicAction: 'carried a {prop} into the {destRoom} to set it aside out of the way',
                witnessSnippet: 'hastily setting a {prop} down inside the {destRoom} and glancing over their shoulder'
            }
        ]
    },
    {
        id: 'a1-flickering-lights',
        prompt: 'Right as {ambient}, the doorway to the {nextRoom} swings ajar. You spot a folded note tucked under a {prop} near the wall.',
        choices: [
            {
                key: 'A',
                label: 'Read the note and slip into the {nextRoom} before anyone notices',
                moveMode: 'nextRoom',
                heatDelta: 3,
                victimProximity: 2,
                takeProp: false,
                shadyTag: true,
                outcome: 'The note mentions a private meeting with {victim} right now. You slip through the {destRoom} door.',
                publicAction: 'checked a folded note by the {room} and walked silently into the {destRoom}',
                witnessSnippet: 'pocketing a folded note and hurrying through the doorway of the {destRoom}'
            },
            {
                key: 'B',
                label: 'Grab the {prop} as a keepsake and head toward the {altRoom}',
                moveMode: 'altRoom',
                heatDelta: 2,
                victimProximity: 1,
                takeProp: true,
                shadyTag: true,
                outcome: 'You scoop up the {prop} and blend back into the chatter of the {destRoom}.',
                publicAction: 'picked up a {prop} and carried it over to the {destRoom}',
                witnessSnippet: 'walking out toward the {destRoom} with a {prop} half-hidden under their arm'
            },
            {
                key: 'C',
                label: 'Leave it untouched and ask a passing guest what is going on in the {socialRoom}',
                moveMode: 'socialRoom',
                heatDelta: 0,
                victimProximity: 0,
                takeProp: false,
                shadyTag: false,
                outcome: 'You keep your hands clean and drift into the {destRoom}, trading theories with other guests.',
                publicAction: 'left the corridor alone and wandered into the {destRoom} to catch up with other guests',
                witnessSnippet: 'standing openly in the {destRoom} asking around about the noise'
            },
            {
                key: 'D',
                label: 'Slip the note into your pocket and detour through the {quietRoom}',
                moveMode: 'quietRoom',
                heatDelta: 2,
                victimProximity: 2,
                takeProp: false,
                shadyTag: true,
                outcome: 'You fold the paper neatly away and take the quiet back route into the {destRoom}.',
                publicAction: 'took a quiet shortcut through the {destRoom} to get a moment alone',
                witnessSnippet: 'taking the back corridor into the {destRoom} while checking both directions'
            }
        ]
    },
    {
        id: 'a1-awkward-toast',
        prompt: '{victim} waves you over near the {room} with a sharp smile, clearly trying to corner you about an awkward subject while {ambient}.',
        choices: [
            {
                key: 'A',
                label: 'Pull {victim} aside into the {quietRoom} to settle things privately',
                moveMode: 'quietRoom',
                heatDelta: 3,
                victimProximity: 3,
                takeProp: false,
                shadyTag: true,
                outcome: 'The conversation turns tense fast inside the {destRoom}. {victim} mutters a warning and walks off.',
                publicAction: 'stepped into the {destRoom} for a brief, tense private word',
                witnessSnippet: 'emerging from the {destRoom} looking flushed right after a heated whisper'
            },
            {
                key: 'B',
                label: 'Fake an urgent errand and duck out to the {nextRoom}',
                moveMode: 'nextRoom',
                heatDelta: 1,
                victimProximity: 1,
                takeProp: false,
                shadyTag: true,
                outcome: 'You murmur an excuse and slip smoothly into the {destRoom} before the conversation can start.',
                publicAction: 'excused themselves quickly and ducked into the {destRoom}',
                witnessSnippet: 'hurrying briskly into the {destRoom} to dodge someone behind them'
            },
            {
                key: 'C',
                label: 'Laugh it off loudly and steer everyone toward the {socialRoom}',
                moveMode: 'socialRoom',
                heatDelta: 0,
                victimProximity: 1,
                takeProp: false,
                shadyTag: false,
                outcome: 'You defuse the tension with a joke and bring the whole conversation out into the {destRoom}.',
                publicAction: 'defused an awkward moment and strolled into the {destRoom}',
                witnessSnippet: 'laughing loudly near the center of the {destRoom}'
            },
            {
                key: 'D',
                label: 'Wait until {victim} turns away, then snag the {prop} from the table and head to the {altRoom}',
                moveMode: 'altRoom',
                heatDelta: 3,
                victimProximity: 2,
                takeProp: true,
                shadyTag: true,
                outcome: 'You swipe the {prop} smoothly and cross into the {destRoom} before anyone clocks it.',
                publicAction: 'swiped a {prop} off a side table and moved into the {destRoom}',
                witnessSnippet: 'slipping a {prop} into their pocket on the way into the {destRoom}'
            }
        ]
    },
    {
        id: 'a1-locked-door',
        prompt: 'Wandering past the {room}, you notice the latch to the {quietRoom} has been propped open with a {prop}. Inside, papers rustle in a draft.',
        choices: [
            {
                key: 'A',
                label: 'Step inside the {quietRoom}, kick the door shut behind you, and inspect the desk',
                moveMode: 'quietRoom',
                heatDelta: 3,
                victimProximity: 2,
                takeProp: true,
                shadyTag: true,
                outcome: 'You slip into the {destRoom} and pocket the {prop} as the latch clicks shut.',
                publicAction: 'stepped inside the {destRoom} to inspect a propped-open door',
                witnessSnippet: 'silently pulling the door of the {destRoom} shut from the inside'
            },
            {
                key: 'B',
                label: 'Leave the door propped and hurry down to the {nextRoom}',
                moveMode: 'nextRoom',
                heatDelta: 1,
                victimProximity: 1,
                takeProp: false,
                shadyTag: false,
                outcome: 'Not your business. You briskly head down the hall into the {destRoom}.',
                publicAction: 'noticed an open door by the {room} and walked on to the {destRoom}',
                witnessSnippet: 'walking briskly past the doorway toward the {destRoom}'
            },
            {
                key: 'C',
                label: 'Remove the {prop} so the door locks itself, then stroll into the {socialRoom}',
                moveMode: 'socialRoom',
                heatDelta: 2,
                victimProximity: 2,
                takeProp: true,
                shadyTag: true,
                outcome: 'The heavy latch clicks locked. Holding the {prop}, you drift casually into the {destRoom}.',
                publicAction: 'pulled a {prop} out of a propped doorway and walked over to the {destRoom}',
                witnessSnippet: 'testing a door handle before strolling casually toward the {destRoom}'
            },
            {
                key: 'D',
                label: 'Stay near the {room} archway for a minute to see who comes back for it',
                moveMode: 'stay',
                heatDelta: 1,
                victimProximity: 1,
                takeProp: false,
                shadyTag: true,
                outcome: 'You linger in the shadows of the {room}, watching the corridor traffic pass by.',
                publicAction: 'waited near the {room} archway watching guests move up and down the hall',
                witnessSnippet: 'hovering silently in the corner of the {room} watching the corridor'
            }
        ]
    },
    {
        id: 'a1-spilled-drink',
        prompt: 'In the buzz of the {room}, someone bumps your elbow right as {ambient}. You spot a clean towel and a {prop} sitting near the service hall to the {nextRoom}.',
        choices: [
            {
                key: 'A',
                label: 'Slip down the service hall into the {nextRoom} to clean up alone',
                moveMode: 'nextRoom',
                heatDelta: 2,
                victimProximity: 2,
                takeProp: false,
                shadyTag: true,
                outcome: 'The service passage is empty and fast, you emerge silently inside the {destRoom}.',
                publicAction: 'slipped down the service hall into the {destRoom} to brush off a spill',
                witnessSnippet: 'emerging from the service corridor into the {destRoom} wiping their hands'
            },
            {
                key: 'B',
                label: 'Borrow the {prop} while nobody is looking and cross into the {quietRoom}',
                moveMode: 'quietRoom',
                heatDelta: 3,
                victimProximity: 2,
                takeProp: true,
                shadyTag: true,
                outcome: 'You tuck the {prop} away and head into the {destRoom} where the air is cooler.',
                publicAction: 'stepped into the {destRoom} carrying a {prop} from the service counter',
                witnessSnippet: 'ducking into the {destRoom} while concealing a {prop}'
            },
            {
                key: 'C',
                label: 'Joke about the spill and grab a fresh glass over in the {socialRoom}',
                moveMode: 'socialRoom',
                heatDelta: 0,
                victimProximity: 0,
                takeProp: false,
                shadyTag: false,
                outcome: 'A couple of guests laugh with you as you cross into the {destRoom} for a refill.',
                publicAction: 'laughed off a spilled drink and walked over to the {destRoom} for a fresh glass',
                witnessSnippet: 'laughing by the drinks table in the {destRoom}'
            },
            {
                key: 'D',
                label: 'Stay put in the {room} and keep an eye on {victim} across the room',
                moveMode: 'stay',
                heatDelta: 2,
                victimProximity: 2,
                takeProp: false,
                shadyTag: false,
                outcome: 'You dab your sleeve and watch {victim} slip silently out the far side of the {room}.',
                publicAction: 'stayed near the {room} keeping an eye on the crowd',
                witnessSnippet: 'standing near the edge of the {room} intently watching the exits'
            }
        ]
    },
    {
        id: 'a1-petty-sabotage',
        prompt: 'You find a quiet stretch outside the {room} right by a breaker box and a {prop}. From the {quietRoom}, you hear {victim} rehearsing something loud and smug.',
        choices: [
            {
                key: 'A',
                label: 'Flip a minor switch or jam the latch just to rattle {victim}, then slip to the {nextRoom}',
                moveMode: 'nextRoom',
                heatDelta: 4,
                victimProximity: 3,
                takeProp: false,
                shadyTag: true,
                outcome: 'A sharp click echoes down the hall. You casually round the corner into the {destRoom}.',
                publicAction: 'walked past the utility panel near the {room} and turned into the {destRoom}',
                witnessSnippet: 'hurrying away from the corridor outside the {room} right as something clicked'
            },
            {
                key: 'B',
                label: 'Knock firmly and walk straight into the {quietRoom} to interrupt',
                moveMode: 'quietRoom',
                heatDelta: 3,
                victimProximity: 3,
                takeProp: false,
                shadyTag: true,
                outcome: '{victim} snaps shut a folder the second you enter the {destRoom}. The silence is icy.',
                publicAction: 'walked straight into the {destRoom} for a brief conversation',
                witnessSnippet: 'entering the {destRoom} with a determined stride'
            },
            {
                key: 'C',
                label: 'Ignore the petty impulse and head back to the {socialRoom}',
                moveMode: 'socialRoom',
                heatDelta: 0,
                victimProximity: 0,
                takeProp: false,
                shadyTag: false,
                outcome: 'You shake your head and rejoin the louder group gathering inside the {destRoom}.',
                publicAction: 'decided to steer clear of the back hall and returned to the {destRoom}',
                witnessSnippet: 'returning casually to the {destRoom} empty-handed'
            },
            {
                key: 'D',
                label: 'Swap the {prop} with something nearby and head toward the {altRoom}',
                moveMode: 'altRoom',
                heatDelta: 3,
                victimProximity: 2,
                takeProp: true,
                shadyTag: true,
                outcome: 'A tiny harmless switch, or so it seems. You carry the {prop} briskly into the {destRoom}.',
                publicAction: 'rearranged a couple of items outside the {room} before walking into the {destRoom}',
                witnessSnippet: 'fiddling with a {prop} near the doorway before heading into the {destRoom}'
            }
        ]
    }
];

/**
 * Act II/III Innocent Scenarios (interleaved with real Witness Observations!)
 */
export const INNOCENT_LATE_SCENARIOS = [
    {
        id: 'inn-corridor-crossing',
        prompt: 'The evening feels noticeably tenser now. Leaving the {room} just as {ambient}, you hear hurried footsteps echoing from the {nextRoom}.',
        choices: [
            {
                key: 'A',
                label: 'Investigate the {nextRoom} right away',
                moveMode: 'nextRoom',
                shadyTag: true,
                takeProp: false,
                outcome: 'You step into the {destRoom} just moments after whoever was there slipped out the far exit.',
                publicAction: 'walked over to the {destRoom} to see what caused the commotion',
                witnessSnippet: 'stepping briskly into the {destRoom} looking around the room'
            },
            {
                key: 'B',
                label: 'Take the quieter route into the {quietRoom} to collect your thoughts',
                moveMode: 'quietRoom',
                shadyTag: true,
                takeProp: false,
                outcome: 'The {destRoom} is hushed and dimly lit, giving you a clear view of the hallway door.',
                publicAction: 'ducked into the {destRoom} for a few quiet minutes away from the noise',
                witnessSnippet: 'slipping silently out of sight inside the {destRoom}'
            },
            {
                key: 'C',
                label: 'Head straight to the {socialRoom} so someone can vouch for where you are',
                moveMode: 'socialRoom',
                shadyTag: false,
                takeProp: false,
                outcome: 'You make a point of grabbing a drink and chatting openly inside the {destRoom}.',
                publicAction: 'joined the group in the {destRoom} and stayed in plain view',
                witnessSnippet: 'chatting openly with guests in the {destRoom}'
            },
            {
                key: 'D',
                label: 'Pick up a stray {prop} near the hall and drop it off in the {altRoom}',
                moveMode: 'altRoom',
                shadyTag: true,
                takeProp: true,
                outcome: 'You pick up the misplaced {prop} and leave it on a table inside the {destRoom}.',
                publicAction: 'picked up a stray {prop} and set it down in the {destRoom}',
                witnessSnippet: 'carrying a {prop} swiftly into the {destRoom}'
            }
        ]
    },
    {
        id: 'inn-missing-item',
        prompt: 'Inside the {room}, you notice a chair knocked slightly askew and a faint smudge near the exit to the {altRoom}. Nobody else seems to have noticed yet.',
        choices: [
            {
                key: 'A',
                label: 'Straighten the chair and walk through to the {altRoom} to see who just left',
                moveMode: 'altRoom',
                shadyTag: true,
                takeProp: false,
                outcome: 'You right the chair and step into the {destRoom}, scanning faces as you enter.',
                publicAction: 'tidied up a knocked chair in the {room} and walked into the {destRoom}',
                witnessSnippet: 'adjusting something near the doorway before entering the {destRoom}'
            },
            {
                key: 'B',
                label: 'Do not touch a thing, head straight into the {socialRoom}',
                moveMode: 'socialRoom',
                shadyTag: false,
                takeProp: false,
                outcome: 'Smart instincts. You keep your hands in your pockets and walk into the {destRoom}.',
                publicAction: 'avoided touching an out-of-place chair and walked to the {destRoom}',
                witnessSnippet: 'walking steadily from the {room} into the {destRoom} with their hands in their pockets'
            },
            {
                key: 'C',
                label: 'Check behind the side door leading toward the {quietRoom}',
                moveMode: 'quietRoom',
                shadyTag: true,
                takeProp: false,
                outcome: 'A cool draft greets you inside the {destRoom}. Whoever rushed through was in a hurry.',
                publicAction: 'checked the side passage leading into the {destRoom}',
                witnessSnippet: 'peering carefully around the door frame of the {destRoom}'
            },
            {
                key: 'D',
                label: 'Stay in the {room} for a few minutes and watch who comes back',
                moveMode: 'stay',
                shadyTag: false,
                takeProp: false,
                outcome: 'You lean casually against the far wall of the {room}, clocking every person who walks past.',
                publicAction: 'lingered in the {room} watching guests come and go',
                witnessSnippet: 'standing silently in the {room} watching the doorway'
            }
        ]
    },
    {
        id: 'inn-sudden-draft',
        prompt: 'A sudden draft sweeps through the {room} as {ambient}. Through the doorway toward the {nextRoom}, you catch the glint of a {prop} lying on the floor.',
        choices: [
            {
                key: 'A',
                label: 'Step into the {nextRoom} and nudge the {prop} out of the walkway',
                moveMode: 'nextRoom',
                shadyTag: true,
                takeProp: true,
                outcome: 'You crouch briefly in the {destRoom} to move the {prop} aside before standing back up.',
                publicAction: 'stepped into the {destRoom} and moved a {prop} out of the walkway',
                witnessSnippet: 'crouching down in the {destRoom} beside a {prop} before quickly standing up'
            },
            {
                key: 'B',
                label: 'Step around it and drift over to the {socialRoom}',
                moveMode: 'socialRoom',
                shadyTag: false,
                takeProp: false,
                outcome: 'You leave it where it lies and join the conversation over in the {destRoom}.',
                publicAction: 'walked past the corridor and joined others in the {destRoom}',
                witnessSnippet: 'strolling calmly into the {destRoom}'
            },
            {
                key: 'C',
                label: 'Follow the draft down to the {quietRoom} to see what door was left open',
                moveMode: 'quietRoom',
                shadyTag: true,
                takeProp: false,
                outcome: 'You trace the breeze into the {destRoom} and find the far latch barely clicked shut.',
                publicAction: 'traced a sudden draft down into the {destRoom}',
                witnessSnippet: 'testing the latch inside the {destRoom} as if checking whether it was locked'
            },
            {
                key: 'D',
                label: 'Grab a fresh napkin and detour into the {altRoom}',
                moveMode: 'altRoom',
                shadyTag: false,
                takeProp: false,
                outcome: 'You make a quick loop through the {destRoom}, nodding to a couple of familiar faces.',
                publicAction: 'took a quick loop through the {destRoom}',
                witnessSnippet: 'crossing briskly through the {destRoom} glancing at their watch'
            }
        ]
    },
    {
        id: 'inn-whispered-rumor',
        prompt: 'Standing near the {room}, you realize nobody has seen {victim} for a while. Meanwhile, someone left a door ajar between the {altRoom} and the {quietRoom}.',
        choices: [
            {
                key: 'A',
                label: 'Poke your head into the {quietRoom} to check if anyone is in there',
                moveMode: 'quietRoom',
                shadyTag: true,
                takeProp: false,
                outcome: 'The {destRoom} looks empty at first glance, though the air smells faintly different.',
                publicAction: 'poked their head into the {destRoom} looking for familiar faces',
                witnessSnippet: 'slipping out of the {destRoom} with a puzzled expression'
            },
            {
                key: 'B',
                label: 'Head into the {altRoom} to ask if anyone saw where {victim} went',
                moveMode: 'altRoom',
                shadyTag: false,
                takeProp: false,
                outcome: 'Nobody in the {destRoom} gives a straight answer, everyone seems slightly on edge.',
                publicAction: 'went into the {destRoom} asking if anyone had seen the host lately',
                witnessSnippet: 'asking hushed questions near the entrance to the {destRoom}'
            },
            {
                key: 'C',
                label: 'Stay near the {socialRoom} where the lighting is brightest',
                moveMode: 'socialRoom',
                shadyTag: false,
                takeProp: false,
                outcome: 'You park yourself in the well-lit {destRoom} and keep mental notes on everyone’s movements.',
                publicAction: 'stayed under the bright lights of the {destRoom} keeping an eye on the room',
                witnessSnippet: 'watching the crowd silently from the corner of the {destRoom}'
            },
            {
                key: 'D',
                label: 'Duck back into the {room} to double-check a detail you noticed earlier',
                moveMode: 'stay',
                shadyTag: true,
                takeProp: false,
                outcome: 'You double back into the {room} for thirty seconds, long enough to raise an eyebrow if anyone saw.',
                publicAction: 'doubled back into the {room} briefly to look for something they thought they dropped',
                witnessSnippet: 'doubling back unexpectedly into the {room} and scanning the floor'
            }
        ]
    }
];

/**
 * The Fatal Catalyst Turn, Played by the Emergent Killer right at the midpoint!
 * Choice A/B/C/D all look tense/mischievous before clicking, then reveal the fatal twist
 * tailored to Noir vs. Chaotic tone, flipping their UI to CRIMSON for the rest of the game!
 */
export const FATAL_CATALYST_SCENARIO = {
    noir: {
        prompt: 'Inside the {crimeRoom}, you run straight into {victim} alone, holding proof tied to {motive}. Right as {ambient}, {victim} smirks and warns you they are announcing everything in five minutes. A {weapon} sits within arm’s reach.',
        choices: [
            {
                key: 'A',
                label: 'Grab the {weapon} and silence {victim} before they can reach the door',
                tactic: 'direct-confrontation',
                publicAction: 'stepped briefly into the {crimeRoom} before returning to the hallway alone',
                witnessSnippet: 'hurrying out of the {crimeRoom} gripping a {weapon} tightly'
            },
            {
                key: 'B',
                label: 'Block the doorway, turn the lights off, and make sure {victim} never makes that speech',
                tactic: 'darkened-ambush',
                publicAction: 'passed through the darkened corridor outside the {crimeRoom}',
                witnessSnippet: 'slipping out of the darkened {crimeRoom} and smoothing their collar'
            },
            {
                key: 'C',
                label: 'Use the {weapon} cleanly while the noise covers the sound, then lock the side latch',
                tactic: 'calculated-strike',
                publicAction: 'walked past the side door of the {crimeRoom} while checking the latch',
                witnessSnippet: 'pulling the {crimeRoom} door silently shut and pausing to listen'
            },
            {
                key: 'D',
                label: 'Lure {victim} toward the back corner of the {crimeRoom} and end the threat permanently',
                tactic: 'cornered-silence',
                publicAction: 'briefly stepped into the back corner near the {crimeRoom} before heading out',
                witnessSnippet: 'emerging briskly from the {crimeRoom} right after a muffled thud'
            }
        ]
    },
    chaotic: {
        prompt: 'You corner {victim} in the {crimeRoom} to pull off a quick move—{chaoticTrigger}—right as {ambient}. A {weapon} is sitting right beside them, and you only have three seconds to act before they walk out.',
        choices: [
            {
                key: 'A',
                label: 'Go through with the move fast using the {weapon} and slip out the side exit',
                tactic: 'rushed-mishap',
                publicAction: 'ducked briefly through the {crimeRoom} on the way to the side corridor',
                witnessSnippet: 'bolting out of the {crimeRoom} looking wide-eyed with a {weapon} nearby'
            },
            {
                key: 'B',
                label: 'Shove the door shut to stall {victim} for five minutes, what is the worst that could happen?',
                tactic: 'botched-lockin',
                publicAction: 'closed the door to the {crimeRoom} on their way past the corridor',
                witnessSnippet: 'shoving the {crimeRoom} door shut firmly and walking off fast'
            },
            {
                key: 'C',
                label: 'Grab the {weapon} out of their reach so they cannot ruin your night',
                tactic: 'tussle-accident',
                publicAction: 'had a quick awkward run-in near the {crimeRoom} before leaving',
                witnessSnippet: 'backing out of the {crimeRoom} breathlessly wiping their sleeves'
            },
            {
                key: 'D',
                label: 'Trigger the distraction right now and scramble around the corner',
                tactic: 'chain-reaction',
                publicAction: 'hurried around the corner outside the {crimeRoom} right as a loud crash sounded',
                witnessSnippet: 'darting away from the {crimeRoom} moments after a heavy crash'
            }
        ]
    }
};

/**
 * Act III Killer "RED TURNS", Cover-Up, Framing, Alibi Fabrication & Misdirection
 * Dynamically fills {frameTarget} with a real innocent player!
 */
export const KILLER_RED_SCENARIOS = [
    {
        id: 'red-coverup-1',
        prompt: 'Your pulse is hammering. Nobody has discovered the {crimeRoom} yet, but you just realized you left a trace involving the {weapon}—and {frameTarget} was last spotted near the {targetRoom}.',
        choices: [
            {
                key: 'A',
                label: '[WIPE TRACKS] Duck back near the {crimeRoom} to wipe prints off the {weapon} and hide it in the {quietRoom}',
                strategy: 'wipe',
                moveMode: 'quietRoom',
                outcome: 'You scrub the {weapon} clean and stash it in the {destRoom}. Risky, anyone in the hall might have clocked your exit.',
                publicAction: 'made a quick quiet pass near the {destRoom} before rejoining the crowd',
                coverReminder: 'You wiped prints off the {weapon} and hid it in the {destRoom}.',
                witnessSnippet: 'slipping quickly from the direction of the {crimeRoom} toward the {destRoom} wiping a cloth'
            },
            {
                key: 'B',
                label: '[FRAME {frameTarget}] Plant the {weapon} near {frameTarget}’s coat or bag inside the {targetRoom}',
                strategy: 'frame',
                moveMode: 'targetRoom',
                outcome: 'Cold-blooded. You slip the {weapon} right beside {frameTarget}’s belongings in the {destRoom} and walk away calm.',
                publicAction: 'strolled casually through the {destRoom} while checking the coat rack',
                coverReminder: 'You planted the {weapon} near {frameTarget} in the {destRoom}—lean on that in the debate.',
                witnessSnippet: 'hovering suspiciously near {frameTarget}’s things inside the {destRoom}',
                plantedWitnessSnippet: 'noticing a misplaced {weapon} tucked right next to {frameTarget}’s belongings in the {destRoom}'
            },
            {
                key: 'C',
                label: '[BUILD ALIBI] Walk straight into the {socialRoom}, pour a loud drink, and lock eyes with {alibiTarget}',
                strategy: 'alibi',
                moveMode: 'socialRoom',
                outcome: 'You flash an smooth smile in the {destRoom} and strike up a loud story with {alibiTarget} to anchor your timeline.',
                publicAction: 'chatted loudly with {alibiTarget} inside the {destRoom} over a fresh drink',
                coverReminder: 'You used {alibiTarget} in the {destRoom} to build a public alibi, cite them early.',
                witnessSnippet: 'talking unusually loudly with {alibiTarget} in the {destRoom} as if trying to be noticed'
            },
            {
                key: 'D',
                label: '[MISDIRECT] Leave the {altRoom} door wide open and drop a fake rumor pointing toward the {altRoom}',
                strategy: 'misdirect',
                moveMode: 'altRoom',
                outcome: 'You swing the {destRoom} door open and casually mention seeing someone sprint past there minutes ago.',
                publicAction: 'paused by the open doorway of the {destRoom} claiming to have heard footsteps there',
                coverReminder: 'You tried to draw suspicion toward the {destRoom}—steer the group away from the {crimeRoom}.',
                witnessSnippet: 'propping open the {destRoom} door and glancing nervously back toward the {crimeRoom}'
            }
        ]
    },
    {
        id: 'red-coverup-2',
        prompt: 'Time is shrinking. Someone just asked where {victim} disappeared to, and you spot {frameTarget} walking alone toward the {targetRoom}. You need a clean story before the body is found.',
        choices: [
            {
                key: 'A',
                label: '[STASH EVIDENCE] Slip into the {quietRoom} to rinse your hands and check your sleeves for marks',
                strategy: 'wipe',
                moveMode: 'quietRoom',
                outcome: 'You scrub away a faint smudge inside the {destRoom} and steady your breathing in the mirror.',
                publicAction: 'ducked into the {destRoom} briefly to freshen up',
                coverReminder: 'You stopped in the {destRoom} to clean up, claim you were just taking a breather.',
                witnessSnippet: 'coming out of the {destRoom} checking their sleeves and hands closely'
            },
            {
                key: 'B',
                label: '[FRAME {frameTarget}] Casually ask {alibiTarget} if {frameTarget} seemed "strangely tense" near the {crimeRoom}',
                strategy: 'frame',
                moveMode: 'socialRoom',
                outcome: 'You plant the seed smoothly in the {destRoom}. {alibiTarget} furrows their brow and glances toward {frameTarget}.',
                publicAction: 'exchanged a brief worried whisper with {alibiTarget} in the {destRoom}',
                coverReminder: 'You whispered to {alibiTarget} that {frameTarget} looked tense near the {crimeRoom}.',
                witnessSnippet: 'silently pulling {alibiTarget} aside in the {destRoom} and pointing toward {frameTarget}',
                plantedWitnessSnippet: 'seeing {frameTarget} walking alone near the hall outside the {crimeRoom} looking oddly tense'
            },
            {
                key: 'C',
                label: '[FAKE TIMELINE] Stage a loud clumsy spill in the {socialRoom} so everyone remembers you were right there',
                strategy: 'alibi',
                moveMode: 'socialRoom',
                outcome: 'Half the {destRoom} turns as you laugh off the spill. Instant unforgettable alibi, for this minute, at least.',
                publicAction: 'caused a loud, friendly commotion over a spilled drink in the {destRoom}',
                coverReminder: 'You staged a loud spill in the {destRoom} to anchor everyone’s memory of where you were.',
                witnessSnippet: 'making a very noticeable scene over a spilled drink in the {destRoom}'
            },
            {
                key: 'D',
                label: '[LOCK DOWN] Double back to lock the {crimeRoom} from the outside and pocket the spare latch key',
                strategy: 'misdirect',
                moveMode: 'crimeRoom',
                outcome: 'The lock clicks softly behind you. That buys precious minutes, provided nobody saw you at the door.',
                publicAction: 'walked quickly down the corridor past the {crimeRoom} checking the time',
                coverReminder: 'You doubled back to lock the {crimeRoom}—do NOT admit you went back down that hall.',
                witnessSnippet: 'turning silently away from the locked door of the {crimeRoom} and pocketing something metallic'
            }
        ]
    },
    {
        id: 'red-coverup-3',
        prompt: 'The clock is nearly out and someone is heading down the hall toward the {crimeRoom}. One last move to muddy the waters before the alarm goes up.',
        choices: [
            {
                key: 'A',
                label: '[PLANT CLUE] Drop a spare {prop} right outside the {targetRoom} where {frameTarget} just walked',
                strategy: 'frame',
                moveMode: 'targetRoom',
                outcome: 'You let the {prop} clatter softly outside the {destRoom} and slip smoothly back into the hall.',
                publicAction: 'crossed past the {destRoom} just as the evening started winding down',
                coverReminder: 'You dropped a {prop} outside the {destRoom} to point fingers at {frameTarget}.',
                witnessSnippet: 'dropping a {prop} outside the {destRoom} and briskly turning away',
                plantedWitnessSnippet: 'spotting a {prop} lying right outside the {destRoom} right after {frameTarget} left'
            },
            {
                key: 'B',
                label: '[BLEND IN] Slide casually next to {alibiTarget} in the {socialRoom} and ask what everyone has been up to',
                strategy: 'alibi',
                moveMode: 'socialRoom',
                outcome: 'Cool as ice. You act mildly bored inside the {destRoom}, waiting for someone else to scream.',
                publicAction: 'relaxed beside {alibiTarget} in the {destRoom} chatting casually',
                coverReminder: 'You played it cool next to {alibiTarget} in the {destRoom}—stick to calm questions.',
                witnessSnippet: 'standing next to {alibiTarget} in the {destRoom} asking oddly specific questions about the time'
            },
            {
                key: 'C',
                label: '[DIVERSION] Kill a hallway light near the {altRoom} to scatter everyone’s sense of timing',
                strategy: 'misdirect',
                moveMode: 'altRoom',
                outcome: 'Shadows swallow the corridor outside the {destRoom}. Confused voices erupt down the hall.',
                publicAction: 'was standing near the {destRoom} when the hallway lights suddenly went out',
                coverReminder: 'You killed the hallway light by the {destRoom} to scramble everyone’s timelines.',
                witnessSnippet: 'stepping away from the light switch near the {destRoom} right as the hall went dark'
            },
            {
                key: 'D',
                label: '[ALIBI CHECK] Walk out onto the {quietRoom} terrace and make sure you are seen coming back inside',
                strategy: 'wipe',
                moveMode: 'quietRoom',
                outcome: 'Cold air hits your face in the {destRoom}. You straighten your clothes and walk back in calmly.',
                publicAction: 'stepped briefly into the {destRoom} for fresh air before returning inside',
                coverReminder: 'You stepped into the {destRoom} for air, say you were there the whole last ten minutes.',
                witnessSnippet: 'returning briskly from the {destRoom} looking noticeably out of breath'
            }
        ]
    }
];
