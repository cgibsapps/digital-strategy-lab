window.ULTRADIAN_PRESETS = {
    cadences: {
        grind:     { id: 'grind',     label: '4-Hr Nonstop Grind', workMin: 240, breakMin: 15, note: 'Pushes past your 90-min attention cliff until focus decays sharply.' },
        pomodoro:  { id: 'pomodoro',  label: '25/5 Pomodoro',      workMin: 25,  breakMin: 5,  note: 'Great for modular admin, but repeatedly slices deep analytical work mid-ramp.' },
        ultradian: { id: 'ultradian', label: '90/20 Ultradian',    workMin: 90,  breakMin: 20, note: 'Rides Kleitman\'s ~90-minute Basic Rest-Activity Cycle and fully restores reserve.' },
        custom:    { id: 'custom',    label: 'Custom Wave',        workMin: 75,  breakMin: 15, note: 'Dial your own focus wave and recovery break duration.' }
    },
    breakTypes: {
        offline: {
            id: 'offline',
            label: 'True Offline Rest',
            recoveryEff: 0.80,
            residuePenalty: 0,
            examples: '15-min walk outside, gaze out a window, brew tea phone-free, or 10-min eyes-closed NSDR.'
        },
        mixed: {
            id: 'mixed',
            label: 'Half-Rest (Quick Check)',
            recoveryEff: 0.48,
            residuePenalty: 8,
            examples: 'Stretching for 5 minutes, then glancing at Slack and two news headlines.'
        },
        fake: {
            id: 'fake',
            label: '"Fake Rest" (Phone / Inbox)',
            recoveryEff: 0.19,
            residuePenalty: 16,
            examples: 'Doomscrolling social feeds, triaging email, or bouncing across browser tabs during breaks.'
        }
    }
};
