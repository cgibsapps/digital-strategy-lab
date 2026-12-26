window.ESSAY_04_DATA = {
    youtubeId: 'QtcrAzpNvNw',
    trackLabel: 'Mike Posner & Matthew Schuler — "Perfect" (Official Audio)',
    stages: [
        {
            id: 'cliff',
            eraLabel: 'STREAMING PAYOUT RULE · 0:30 THRESHOLD',
            title: 'Skip at 0:29 = $0.00',
            introSec: 12,
            playheadSec: 29,
            dynamicRange: 0.55,
            mode: 'cliff',
            caption: 'Under streaming’s 30-second rule, an artist earns nothing until a listener crosses the red line. Hit Play above to hear "Perfect" cross it live.'
        },
        {
            id: 'classic',
            eraLabel: '1975 – 2008 · ALBUM ERA TOP 10',
            title: 'Average Intro: 21.4 Seconds',
            introSec: 21.4,
            playheadSec: 22,
            dynamicRange: 0.92,
            mode: 'classic',
            caption: 'Songs had a foyer you could walk into: basslines, guitar riffs, quiet chords setting the temperature.'
        },
        {
            id: 'algo',
            eraLabel: '2016 – 2026 · ALGORITHM ERA',
            title: 'Average Intro: 4.2 Seconds',
            introSec: 4.2,
            playheadSec: 14,
            dynamicRange: 0.24,
            mode: 'algo',
            caption: 'The 0:30 wall acts like gravity—pulling vocals to 0:01 and flattening dynamic valleys into a brickwall of loud.'
        },
        {
            id: 'perfect',
            eraLabel: 'LIVE EXHIBIT · MIKE POSNER — "PERFECT" (6:24)',
            title: 'Refusing to Beg for Your Attention',
            introSec: 28,
            playheadSec: 36,
            dynamicRange: 0.96,
            mode: 'perfect',
            caption: 'Listen as "Perfect" opens on A Real Good Kid—unhurried, atmospheric, and willing to let silence breathe past the 0:30 cliff before blooming.'
        },
        {
            id: 'contrast',
            eraLabel: 'DYNAMIC ARCHITECTURE · SPACE CREATES IMPACT',
            title: 'No Valleys = No Peaks',
            introSec: 20,
            playheadSec: 44,
            dynamicRange: 0.88,
            mode: 'contrast',
            caption: 'When everything starts at volume 10 in second two, nothing ever feels like a climax.'
        }
    ],
    audioModes: {
        patient: {
            label: 'Patient Album Pacing (Slow Build)',
            skipRate: '34% of impatient scroll-listeners skip before 0:20 — yet 82% of those who stay save the track.',
            contrastScore: '9.4 / 10 Dynamic Contrast',
            desc: 'Opens with warm sparse space, lets chords breathe across 18 seconds, then blooms into a full harmonic drop past the 0:20 mark.'
        },
        algo: {
            label: '2026 Algorithm Edit (Instant Hook Slam)',
            skipRate: 'Only 14% skip before 0:20 — yet repeat-memory & emotional resonance fade fast.',
            contrastScore: '3.1 / 10 Dynamic Contrast',
            desc: 'Slams straight into maximum density at 0:01 so nobody hits skip—sacrificing tension, buildup, and surprise.'
        }
    }
};
