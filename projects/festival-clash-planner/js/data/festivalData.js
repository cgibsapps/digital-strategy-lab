export const STAGES = [
    { id: 'main', label: 'Main Field', zone: 0 },
    { id: 'pine', label: 'Pine Grove Tent', zone: 1 },
    { id: 'river', label: 'River Stage', zone: 2 },
    { id: 'dome', label: 'Discovery Dome', zone: 3 }
];

// Times in minutes from midnight (e.g., 13*60 = 780 -> 1:00 PM)
export const SAMPLE_SETS = [
    { id: 's1', artist: 'Col3trane', stage: 'main', start: 810, end: 870, selected: true },
    { id: 's2', artist: 'Cedar & Smoke', stage: 'pine', start: 840, end: 900, selected: false },
    { id: 's3', artist: 'Mariah the Scientist', stage: 'river', start: 900, end: 960, selected: true },
    { id: 's4', artist: 'Neon Postcards', stage: 'dome', start: 930, end: 990, selected: false },
    { id: 's5', artist: 'The Westheimer Sound', stage: 'main', start: 990, end: 1050, selected: true },
    { id: 's6', artist: 'Blue Ridge Revival', stage: 'pine', start: 1020, end: 1080, selected: false },
    { id: 's7', artist: 'Shaboozey', stage: 'river', start: 1080, end: 1140, selected: true },
    { id: 's8', artist: 'Analog Ghosts', stage: 'dome', start: 1110, end: 1170, selected: false },
    { id: 's9', artist: 'Jon Bellion', stage: 'main', start: 1170, end: 1245, selected: true },
    { id: 's10', artist: 'Halsey', stage: 'pine', start: 1200, end: 1260, selected: true },
    { id: 's11', artist: 'Astral Frequencies', stage: 'river', start: 1260, end: 1335, selected: true },
    { id: 's12', artist: 'Savlanta Bananas Vinyl Set (No Talking During Songs)', stage: 'dome', start: 1290, end: 1365, selected: false }
];
