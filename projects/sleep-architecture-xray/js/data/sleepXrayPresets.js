window.SLEEP_XRAY_PRESETS = {
    scenarios: {
        nightcap: {
            label: 'Friday 2-Drink Nightcap',
            drinks: 2,
            drinkHrsPreBed: 1.5,
            roomTempF: 70,
            warmShower: false,
            lateMeal: false,
            note: 'The classic myth: 2 drinks shave ~9 minutes off falling asleep via GABA sedation—then trigger 3:30 AM rebound micro-wakes and shred second-half REM sleep.'
        },
        warmDinner: {
            label: 'Warm Room + Late Dinner',
            drinks: 1,
            drinkHrsPreBed: 2.0,
            roomTempF: 75,
            warmShower: false,
            lateMeal: true,
            note: 'Elevated bedroom heat (75°F) plus digestion thermogenesis keeps core body temperature too high for deep N3 slow-wave consolidation.'
        },
        sanctuary: {
            label: 'Cool Dark Sanctuary',
            drinks: 0,
            drinkHrsPreBed: 3.0,
            roomTempF: 66,
            warmShower: true,
            lateMeal: false,
            note: 'A 66°F room plus a warm shower 90 minutes pre-bed accelerates peripheral heat dumping, unlocking full first-half Deep N3 and rich morning REM cycles.'
        }
    }
};
