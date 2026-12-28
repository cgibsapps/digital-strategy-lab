window.SHATTERED_GLASS_DATA = {
    beats: [
        {
            id: 'bargain',
            title: 'The Bargaining',
            audioMode: 'VOICEOVER · SOFT PEN',
            pacing: 'HOLD: 6.2s',
            light: '2800K DESK LAMP',
            aspect: '2.39:1 LETTER DESK',
            letterbox: 11,
            pillarbox: 0,
            mode: 'letter',
            linesShown: 4,
            fracture: 0.0,
            glitter: 0.0,
            waveLevel: 2
        },
        {
            id: 'suspend',
            title: 'Adding Up the "One Mores"',
            audioMode: 'VOICEOVER · SLOW BREATH',
            pacing: 'HOLD: 8.4s',
            light: '2600K WARM AMBER',
            aspect: '2.10:1 CLOSER IN',
            letterbox: 9,
            pillarbox: 0,
            mode: 'letter',
            linesShown: 7,
            fracture: 0.0,
            glitter: 0.0,
            waveLevel: 3
        },
        {
            id: 'ambush',
            title: 'The Diegetic Memory Cut',
            audioMode: 'LIVE AUDIO · LAUGHTER',
            pacing: 'CUT: 0.8s HANDHELD',
            light: '5200K SUNLIT CHAOS',
            aspect: '1.66:1 HANDHELD BURST',
            letterbox: 4,
            pillarbox: 5,
            mode: 'flashback',
            linesShown: 7,
            fracture: 0.0,
            glitter: 0.0,
            waveLevel: 16
        },
        {
            id: 'turn',
            title: '"But That’s Not Real, Is It?"',
            audioMode: 'HARD CUT · DEAD QUIET',
            pacing: 'PAUSE: 4.5s',
            light: '4800K TWILIGHT SLATE',
            aspect: '1.85:1 STILLNESS',
            letterbox: 8,
            pillarbox: 4,
            mode: 'turn',
            linesShown: 11,
            fracture: 0.18,
            glitter: 0.0,
            waveLevel: 1
        },
        {
            id: 'shatter',
            title: 'Break vs. Shatter',
            audioMode: 'VOICEOVER · GLASS EDGE',
            pacing: 'CRACK: 1.9s',
            light: '5600K COLD SILVER',
            aspect: '1.50:1 FRACTURE',
            letterbox: 5,
            pillarbox: 7,
            mode: 'shatter',
            linesShown: 13,
            fracture: 1.0,
            glitter: 0.0,
            waveLevel: 5
        },
        {
            id: 'glitter',
            title: 'Let the Light In, Forever',
            audioMode: 'VOICEOVER + NATE SHOUT',
            pacing: 'OPEN AIR: 9.0s',
            light: 'GOLDEN HOUR SUNBEAM',
            aspect: '2.39:1 WIDE RELEASE',
            letterbox: 10,
            pillarbox: 0,
            mode: 'glitter',
            linesShown: 16,
            fracture: 1.0,
            glitter: 1.0,
            waveLevel: 10
        }
    ],
    letterLines: [
        'Do you think I can have one more kiss?',
        'I’ll find closure on your lips, and then I’ll go.',
        'Maybe also one more breakfast, one more lunch, and one more dinner.',
        'I’ll be full and happy and we can part.',
        'But in between meals, maybe we can lie in bed one more time.',
        'One more prolonged moment where time suspends indefinitely as I rest my head on your chest.',
        'My hope is if we add up the “one mores,” they will equal a lifetime, and I’ll never have to get to the part where I let you go.',
        ', ',
        'But that’s not real, is it? There are no more “one mores.”',
        'I met you when everything was new and exciting, and the possibilities of the world seemed endless. And they still are. For you, for me. But not for us.',
        'Somewhere between then and now, here and there, I guess we didn’t just grow apart, we grew up.',
        'When something breaks, if the pieces are large enough, you can fix it.',
        'Unfortunately, sometimes things don’t break, they shatter.',
        'But when you let the light in, shattered glass will glitter.',
        'And in those moments, when the pieces of what we were catch the sun, I’ll remember just how beautiful it was. Just how beautiful it’ll always be.',
        'Because it was us. And we were magic. Forever.'
    ],
    flashbackSnippets: [
        '[laughing] “Yes, baby! Baby, wait. Grip on. Grip on tight.”',
        '“We’re okay. Go, go, go, go. No, f*ck this.”',
        '“Actually, you owe my a*s a... Okay, fine. Let’s do it.”',
        '“Oh! sh*t! [laughing] You’re a d*ck!”'
    ],
    cutStructures: {
        real: {
            label: 'The Film’s Cut (Diegetic Ambush)',
            note: 'Interrupting Jenny’s poetic voiceover with loud, messy, handheld laughter (“Grip on tight... You’re a d*ck!”) proves their love wasn’t an idealized poem, it was loud, reckless, and real. That makes the sudden silence of “But that’s not real, is it?” hit like a physical drop.',
            sequence: [
                { tag: 'VOICEOVER · QUIET', text: '“My hope is if we add up the ‘one mores,’ they will equal a lifetime, and I’ll never have to get to the part where I let you go.”', kind: 'vo' },
                { tag: 'DIEGETIC CUT · LOUD + HANDHELD', text: '[laughing] “Yes, baby! Grip on tight. Go, go, go, no, f*ck this... Oh! sh*t! You’re a d*ck!”', kind: 'diegetic' },
                { tag: 'HARD CUT TO SILENCE · THE TURN', text: '“But that’s not real, is it? There are no more ‘one mores.’”', kind: 'turn' },
                { tag: 'GOLDEN HOUR · VOICEOVER + ECHO', text: '“When you let the light in, shattered glass will glitter... Forever.”  [Nate shouts] “Forever!”  [Jenny laughs]', kind: 'glitter' }
            ]
        },
        smooth: {
            label: 'Uninterrupted Voiceover Only',
            note: 'Cutting straight from the “one mores” into “But that’s not real, is it?” reads cleanly on paper, but stays at one emotional temperature the entire time. Without the noisy, imperfect flashback breaking in, you never feel the whiplash of waking up from a memory.',
            sequence: [
                { tag: 'VOICEOVER · CONTINUOUS', text: '“My hope is if we add up the ‘one mores,’ they will equal a lifetime, and I’ll never have to get to the part where I let you go.”', kind: 'vo' },
                { tag: 'VOICEOVER · CONTINUOUS (NO CUTAWAY)', text: '“But that’s not real, is it? There are no more ‘one mores.’”', kind: 'vo' },
                { tag: 'VOICEOVER · CONTINUOUS', text: '“Somewhere between then and now, here and there, I guess we didn’t just grow apart, we grew up.”', kind: 'vo' },
                { tag: 'VOICEOVER · CONTINUOUS', text: '“When you let the light in, shattered glass will glitter. Because it was us. And we were magic. Forever.”', kind: 'glitter' }
            ]
        }
    },
    lightModes: {
        closed: {
            label: 'Before the Light (Just Broken)',
            note: 'With the blinds shut, the exact same fracture lines read as pure loss, cold slate glass and sharp edges.'
        },
        sunbeam: {
            label: 'Let the Light In (Glitter)',
            note: 'Not a single crack disappears or gets glued back together. Changing the light angle turns the exact same shards into golden prism light, visual proof that grief and gratitude can occupy the same frame.'
        }
    }
};
