/**
 * Data & Presets for Jeopardy Scoresheet & Live Host
 * Separated cleanly from scoring and rendering logic so categories,
 * clue values, and sample game nights can be edited without touching math.
 */

export const STORAGE_KEY = 'cgibsonlab_jeopardy_scoresheet_v2';
export const EMAIL_PREFS_KEY = 'cgibsonlab_jeopardy_email_prefs_v1';

export const DEFAULT_R1_VALUES = [200, 400, 600, 800, 1000];
export const DEFAULT_R2_VALUES = [400, 800, 1200, 1600, 2000];

export const DEFAULT_RULES = {
    deductIncorrect: true,
    allowNegativeInFinal: false,
    r1Values: [...DEFAULT_R1_VALUES],
    r2Values: [...DEFAULT_R2_VALUES]
};

export const EPISODE_PRESETS = {
    show5825: {
        id: 'show5825',
        label: 'Show #5825 (Jan 1, 2010)',
        title: 'Show #5825: Friday, January 1, 2010',
        notes: 'Season 26 Episode 80 standard board ($200 to $1,000 and $400 to $2,000). Edit any category, player name, or clue note at any time.',
        players: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
        r1Categories: ['Category 1', 'Category 2', 'Category 3', 'Category 4', 'Category 5', 'Category 6'],
        r2Categories: ['Double Category 1', 'Double Category 2', 'Double Category 3', 'Double Category 4', 'Double Category 5', 'Double Category 6'],
        finalCategory: 'Final Jeopardy Category'
    },
    blankCustom: {
        id: 'blankCustom',
        label: 'Blank Custom Episode',
        title: 'Living Room Trivia Night',
        notes: 'Custom question set. Click any category header or use Bulk Edit Categories to drop in your own board.',
        players: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
        r1Categories: ['Round 1 Topic A', 'Round 1 Topic B', 'Round 1 Topic C', 'Round 1 Topic D', 'Round 1 Topic E', 'Round 1 Topic F'],
        r2Categories: ['Round 2 Topic A', 'Round 2 Topic B', 'Round 2 Topic C', 'Round 2 Topic D', 'Round 2 Topic E', 'Round 2 Topic F'],
        finalCategory: 'Final Clue Topic'
    },
    sampleGameNight: {
        id: 'sampleGameNight',
        label: 'Sample Game Night (Demo)',
        title: 'Friday Night Living Room Match (Sample)',
        notes: 'Preloaded sample match in progress so you can test the board, Daily Double swings, Final Jeopardy reveal, and exports right away.',
        players: ['Greg Miller', 'Tanya Cho', 'Pat O\'Donnell', 'Keisha Grant', 'LaTrell Jackson', 'Samira Haddad'],
        r1Categories: [
            'Washington DC Streets',
            'Savlanta Bananas',
            'Carrots Are a Psyop',
            'Records & Espresso Martinis',
            'Houston to Chapel Hill',
            'Regalata Themall Inc.'
        ],
        r2Categories: [
            'Savannah Porch History',
            'Doomerist Consumerist Lore',
            'First Pet Named Kaiba',
            'Corporate Buzzword Bingo',
            'Stadium Math',
            'Late Night Diners'
        ],
        finalCategory: 'Famous Third Places'
    }
};

export function createCluesGrid(r1Values, r2Values) {
    const clues = [];
    let idx = 1;
    // Round 1: 30 clues (row by row for clean clue numbering)
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
            clues.push({
                id: `r1-c${col}-r${row}`,
                num: idx++,
                round: 1,
                catIndex: col,
                rowIndex: row,
                value: r1Values[row],
                isDailyDouble: false,
                ddPlayerIndex: null,
                ddWager: 0,
                ddCorrect: null, // true | false | null
                responses: [0, 0, 0, 0, 0, 0], // 1 = correct, -1 = incorrect, 0 = none
                tripleStumper: false,
                played: false,
                note: ''
            });
        }
    }
    // Round 2: 30 clues
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
            clues.push({
                id: `r2-c${col}-r${row}`,
                num: idx++,
                round: 2,
                catIndex: col,
                rowIndex: row,
                value: r2Values[row],
                isDailyDouble: false,
                ddPlayerIndex: null,
                ddWager: 0,
                ddCorrect: null,
                responses: [0, 0, 0, 0, 0, 0],
                tripleStumper: false,
                played: false,
                note: ''
            });
        }
    }
    return clues;
}

export function createFreshState(presetId = 'show5825') {
    const preset = EPISODE_PRESETS[presetId] || EPISODE_PRESETS.show5825;
    const rules = {
        deductIncorrect: DEFAULT_RULES.deductIncorrect,
        allowNegativeInFinal: DEFAULT_RULES.allowNegativeInFinal,
        r1Values: [...DEFAULT_R1_VALUES],
        r2Values: [...DEFAULT_R2_VALUES]
    };

    const state = {
        version: 2,
        episodeTitle: preset.title,
        episodeDate: new Date().toISOString().slice(0, 10),
        episodeNotes: preset.notes,
        activeTab: 'board', // 'board' | 'tracker' | 'standings'
        activeRound: 1, // 1 | 2
        trackerFilter: 'all',
        hideFinalWagers: false,
        players: preset.players.map((name, idx) => ({
            id: `p${idx + 1}`,
            name,
            manualAdjustment: 0
        })),
        categories: {
            1: [...preset.r1Categories],
            2: [...preset.r2Categories]
        },
        rules,
        clues: createCluesGrid(rules.r1Values, rules.r2Values),
        finalJeopardy: {
            category: preset.finalCategory,
            clueNote: '',
            entries: [0, 1, 2, 3, 4, 5].map(() => ({
                wager: 0,
                result: 'pending' // 'pending' | 'correct' | 'incorrect'
            }))
        }
    };

    if (presetId === 'sampleGameNight') {
        populateSampleActivity(state);
    }

    return state;
}

function populateSampleActivity(state) {
    const findClue = (round, catIndex, rowIndex) =>
        state.clues.find(c => c.round === round && c.catIndex === catIndex && c.rowIndex === rowIndex);

    const standardPlays = [
        [1, 0, 0, [1, 0, 0, 0, 0, 0], 'Dupont Circle fountain trivia'],
        [1, 0, 1, [0, 1, 0, 0, 0, 0], 'Anacostia River trail'],
        [1, 1, 0, [0, 0, -1, 1, 0, 0], 'Classic Savlanta Bananas import quiz'],
        [1, 1, 2, [0, 0, 0, 0, 1, 0], 'LaTrell nailed the banana tariff clue'],
        [1, 2, 1, [0, 0, 0, 0, 0, 1], 'Night vision myth from WWII propaganda'],
        [1, 3, 0, [1, 0, 0, 0, 0, 0], 'Vinyl RPM speeds'],
        [1, 3, 2, [0, 1, 0, -1, 0, 0], 'Cold brew concentrate ratio'],
        [1, 4, 1, [0, 0, 1, 0, 0, 0], 'Franklin Street landmark'],
        [1, 5, 0, [0, 0, 0, 1, 0, 0], 'Regalata Themall quarterly synergy joke'],
        [1, 5, 3, [0, 0, 0, 0, 0, 0], 'Nobody buzzed on the mall escalators question', true],
        [2, 0, 0, [0, 0, 0, 0, 1, 0], 'Forsyth Park fountain'],
        [2, 1, 1, [0, 1, 0, 0, 0, 0], 'Doomerist Consumerist Foundation manifesto'],
        [2, 2, 2, [1, 0, 0, 0, 0, 0], 'Best dog energy'],
        [2, 3, 1, [0, 0, 0, 0, -1, 1], 'Translate circle back into real speech'],
        [2, 4, 3, [0, 0, 1, 0, 0, 0], 'Expected points added on 4th down']
    ];

    standardPlays.forEach(([round, col, row, responses, note, stumper]) => {
        const clue = findClue(round, col, row);
        if (!clue) return;
        clue.responses = [...responses];
        clue.note = note || '';
        clue.tripleStumper = Boolean(stumper);
        clue.played = true;
    });

    // Round 1 Daily Double
    const dd1 = findClue(1, 2, 3);
    if (dd1) {
        dd1.isDailyDouble = true;
        dd1.ddPlayerIndex = 3;
        dd1.ddWager = 1000;
        dd1.ddCorrect = true;
        dd1.played = true;
        dd1.note = 'Keisha went full True Daily Double on the carrot conspiracy clue';
    }

    // Round 2 Daily Double
    const dd2 = findClue(2, 5, 2);
    if (dd2) {
        dd2.isDailyDouble = true;
        dd2.ddPlayerIndex = 1;
        dd2.ddWager = 1400;
        dd2.ddCorrect = true;
        dd2.played = true;
        dd2.note = 'Tanya picked the waffle house index clue';
    }

    // Final Jeopardy sample entries
    state.finalJeopardy.clueNote = 'Sociologist Ray Oldenburg coined this term in 1989 for social hangouts outside home and work.';
    const sampleFinals = [
        { wager: 1200, result: 'correct' },
        { wager: 1500, result: 'correct' },
        { wager: 800, result: 'incorrect' },
        { wager: 1100, result: 'correct' },
        { wager: 900, result: 'correct' },
        { wager: 1000, result: 'incorrect' }
    ];
    state.finalJeopardy.entries = sampleFinals;
}
