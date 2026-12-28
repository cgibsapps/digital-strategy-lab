window.CAFFEINE_PRESETS = {
    drinksCatalog: [
        { id: 'drip', label: 'Drip Coffee (12 oz)', short: 'Drip', mg: 140 },
        { id: 'latte', label: 'Iced Latte (2 shots)', short: 'Iced Latte', mg: 150 },
        { id: 'coldbrew', label: 'Cold Brew (16 oz)', short: 'Cold Brew', mg: 200 },
        { id: 'espresso', label: 'Single Espresso', short: 'Espresso', mg: 75 },
        { id: 'matcha', label: 'Matcha Latte', short: 'Matcha', mg: 70 },
        { id: 'greentea', label: 'Green Tea', short: 'Green Tea', mg: 35 },
        { id: 'energy', label: 'Energy Drink (12 oz)', short: 'Energy Can', mg: 160 },
        { id: 'martini', label: 'Espresso Martini (1 shot)', short: 'Esp. Martini', mg: 75 }
    ],
    scenarios: {
        zero: {
            label: 'Zero Caffeine Baseline',
            note: 'All natural energy with zero daily coffee or tea. Bedtime caffeine stays at 0 mg, meaning your afternoon focus depends on taking a quick power nap on time instead of pushing through it.',
            drinks: []
        },
        martiniNight: {
            label: 'Zero Daily + Espresso Martini',
            note: 'The lone exception to a zero caffeine life: zero daytime coffee, then one 9:00 PM espresso martini out with friends that still leaves a subtle midnight ripple.',
            drinks: [
                { uid: 'd1', type: 'martini', short: 'Esp. Martini', mg: 75, timeMin: 1260 }
            ]
        },
        tuesday: {
            label: 'Ordinary Tuesday',
            note: '8:30 AM drip + 2:45 PM iced latte — the classic afternoon pick-me-up that quietly trims deep sleep.',
            drinks: [
                { uid: 'd1', type: 'drip', short: 'Drip Coffee', mg: 140, timeMin: 510 },
                { uid: 'd2', type: 'latte', short: 'Iced Latte', mg: 150, timeMin: 885 }
            ]
        },
        coldbrew: {
            label: 'Double Cold Brew',
            note: 'Heavy 400 mg day showing high bedtime carryover and next-day afternoon rebound.',
            drinks: [
                { uid: 'd1', type: 'coldbrew', short: 'Cold Brew', mg: 200, timeMin: 465 },
                { uid: 'd2', type: 'coldbrew', short: 'Cold Brew #2', mg: 200, timeMin: 810 }
            ]
        },
        clean: {
            label: 'Clean Curfew',
            note: 'Front-loaded caffeine finishing before noon so bedtime bloodstream load stays below 35 mg.',
            drinks: [
                { uid: 'd1', type: 'drip', short: 'Drip Coffee', mg: 140, timeMin: 495 },
                { uid: 'd2', type: 'matcha', short: 'Matcha', mg: 70, timeMin: 690 }
            ]
        }
    }
};
