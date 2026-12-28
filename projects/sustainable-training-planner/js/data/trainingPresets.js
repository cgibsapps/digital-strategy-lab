window.TRAINING_PRESETS = {
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    sessionTypes: {
        rest:     { id: 'rest',     label: 'Full Rest',         short: 'Rest',     weight: 0.0, zone: 'rest',  defaultMin: 0,  color: '#D9D0C1', text: '#586069' },
        walk:     { id: 'walk',     label: 'Recovery Walk',     short: 'Walk',     weight: 0.5, zone: 'easy',  defaultMin: 40, color: '#84B8A8', text: '#1C2228' },
        zone2:    { id: 'zone2',    label: 'Zone 2 Easy',       short: 'Zone 2',   weight: 1.0, zone: 'easy',  defaultMin: 50, color: '#2F6F5E', text: '#FFFFFF' },
        strength: { id: 'strength', label: 'Strength Session',  short: 'Strength', weight: 1.3, zone: 'str',   defaultMin: 45, color: '#334E68', text: '#FFFFFF' },
        gray:     { id: 'gray',     label: 'Gray-Zone Hard',    short: 'Gray Zone',weight: 1.7, zone: 'gray',  defaultMin: 45, color: '#C27D28', text: '#FFFFFF' },
        hiit:     { id: 'hiit',     label: 'Threshold / HIIT',  short: 'HIIT',     weight: 2.3, zone: 'hard',  defaultMin: 35, color: '#B84A39', text: '#FFFFFF' }
    },
    typeOrder: ['rest', 'walk', 'zone2', 'strength', 'gray', 'hiit'],
    scenarios: {
        longWalker: {
            label: 'Long Walker (Sports & Wild Animals Only)',
            rampPct: 3,
            baseLoad: 210,
            week: [
                { type: 'walk', mins: 55 },
                { type: 'walk', mins: 60 },
                { type: 'strength', mins: 40 },
                { type: 'walk', mins: 50 },
                { type: 'zone2', mins: 45 },
                { type: 'walk', mins: 75 },
                { type: 'rest', mins: 0 }
            ]
        },
        burnout: {
            label: 'All-Out January Burnout',
            rampPct: 12,
            baseLoad: 240,
            week: [
                { type: 'hiit', mins: 45 },
                { type: 'gray', mins: 50 },
                { type: 'strength', mins: 50 },
                { type: 'gray', mins: 45 },
                { type: 'hiit', mins: 40 },
                { type: 'gray', mins: 60 },
                { type: 'rest', mins: 0 }
            ]
        },
        polarized: {
            label: '80/20 Polarized Base',
            rampPct: 6,
            baseLoad: 280,
            week: [
                { type: 'zone2', mins: 50 },
                { type: 'strength', mins: 45 },
                { type: 'zone2', mins: 50 },
                { type: 'hiit', mins: 30 },
                { type: 'walk', mins: 40 },
                { type: 'zone2', mins: 70 },
                { type: 'rest', mins: 0 }
            ]
        },
        med: {
            label: 'Busy-Week Minimum Dose',
            rampPct: 4,
            baseLoad: 220,
            week: [
                { type: 'zone2', mins: 35 },
                { type: 'strength', mins: 35 },
                { type: 'walk', mins: 35 },
                { type: 'zone2', mins: 40 },
                { type: 'rest', mins: 0 },
                { type: 'zone2', mins: 50 },
                { type: 'walk', mins: 30 }
            ]
        }
    }
};
