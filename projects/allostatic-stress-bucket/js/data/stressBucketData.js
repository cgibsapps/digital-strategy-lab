window.STRESS_BUCKET_DATA = {
    stressors: [
        { id: 'shortSleep',  label: '6-Hour Short Sleep',      cat: 'Sleep & Clock', load: 22, color: '#334E68' },
        { id: 'calls',       label: 'Back-to-Back Calls',      cat: 'Work & Cognitive', load: 17, color: '#C27D28' },
        { id: 'heavyGym',    label: 'Heavy Legs / Hard HIIT',  cat: 'Physical', load: 18, color: '#B84A39' },
        { id: 'commute',     label: '60-Min Traffic Commute',  cat: 'Environment', load: 12, color: '#8A5A44' },
        { id: 'conflict',    label: 'Work / Family Tension',   cat: 'Relational', load: 20, color: '#A33E30' },
        { id: 'drinks',      label: '2 Evening Drinks',        cat: 'Sleep & Clock', load: 14, color: '#5A4A6A' },
        { id: 'lateCaf',     label: '3:30 PM Rescue Coffee',   cat: 'Sleep & Clock', load: 10, color: '#C27D28' },
        { id: 'doomscroll',  label: '90m News / Doomscrolling',cat: 'Work & Cognitive', load: 9,  color: '#6E7781' },
        { id: 'skippedMeal', label: 'Skipped Lunch / Low Fuel',cat: 'Physical', load: 11, color: '#B0722B' },
        { id: 'skippedNap',  label: 'Pushed Through Midday Nap',cat: 'Sleep & Clock', load: 13, color: '#5A4A6A' },
        { id: 'lateProject', label: 'Up Late Coding / Great Book',cat: 'Sleep & Clock', load: 12, color: '#334E68' }
    ],
    drains: [
        { id: 'walk20',     label: '20m Outdoor Walk (Phone-Free)', drain: 14, hint: 'Optic flow + low-intensity cortisol clearance' },
        { id: 'sigh60',     label: '60s Physiological Sigh Reset',  drain: 8,  hint: 'Acute vagal brake engagement' },
        { id: 'solidSleep', label: 'Protected 8h Sleep Night',      drain: 24, hint: 'Largest single overnight allostatic drain' },
        { id: 'zone2Flush', label: '35m Easy Zone 2 Flush',         drain: 9,  hint: 'Clears stress metabolites without spiking load' },
        { id: 'sayNo',      label: 'Cancel / Decline 1 Non-Urgent', drain: 15, hint: 'Reclaims agency and lowers cognitive threat' },
        { id: 'analogEve',  label: 'Phone Free Walk to See Foxes',  drain: 13, hint: 'Climate fiction + long outdoor walk with zero screens' },
        { id: 'workMusic',  label: 'Good Playlist While Working',   drain: 9,  hint: 'Steadies mood and makes workdays noticeably more chill' }
    ],
    presets: {
        crunch: {
            label: 'Thursday Crunch (Near Overflow)',
            stressors: ['shortSleep', 'calls', 'heavyGym', 'commute', 'drinks', 'lateCaf'],
            drains: [],
            tinyEmail: false
        },
        balanced: {
            label: 'Protected High-Output Day',
            stressors: ['calls', 'heavyGym', 'commute'],
            drains: ['walk20', 'sigh60', 'analogEve'],
            tinyEmail: false
        },
        burnout: {
            label: 'Full Overflow Week',
            stressors: ['shortSleep', 'calls', 'heavyGym', 'conflict', 'drinks', 'doomscroll', 'skippedMeal'],
            drains: [],
            tinyEmail: true
        }
    }
};
