/**
 * Data & Presets for Jeopardy Party Host & Live Scoresheet
 * Supports 2 to 8 players/teams (default 6), Show #5825 with its actual Round 1 board,
 * Blank Custom Episode, Sample Game Night, and Generated Party Games.
 */

import { SHOW_5825_R1_CLUES } from './fallbackClues.js';

export const STORAGE_KEY = 'cgibsonlab_jeopardy_scoresheet_v3';
export const EMAIL_PREFS_KEY = 'cgibsonlab_jeopardy_email_prefs_v1';
export const SOUND_PREF_KEY = 'cgibsonlab_jeopardy_sound_muted_v1';

export const DEFAULT_R1_VALUES = [200, 400, 600, 800, 1000];
export const DEFAULT_R2_VALUES = [400, 800, 1200, 1600, 2000];

export const PLAYER_COLORS = ['#f5c842', '#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#fb923c', '#60a5fa', '#f472b6'];

export const DEFAULT_RULES = {
    deductIncorrect: true,
    allowNegativeInFinal: false,
    instantBuzz: false, // Default: host locked while reading, press Spacebar or click Unlock
    r1Values: [...DEFAULT_R1_VALUES],
    r2Values: [...DEFAULT_R2_VALUES]
};

export const EPISODE_PRESETS = {
    show5825: {
        id: 'show5825',
        label: 'Show #5825 (Jan 1, 2010)',
        title: 'Show #5825: Friday, January 1, 2010',
        notes: 'Season 26 Episode 80 standard board ($200 to $1,000 and $400 to $2,000). Round 1 clues preloaded; edit any clue, category, or player name anytime.',
        players: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
        r1Categories: [
            'THE NEW TESTAMENT',
            'NAME THE FILM',
            'SKIRTING THE ISSUE',
            'IDEAS FOR TOURISM CAMPAIGNS',
            'FOOD & DRINK',
            'TIME TO "EAT"'
        ],
        r2Categories: [
            'DOUBLE CATEGORY 1',
            'DOUBLE CATEGORY 2',
            'DOUBLE CATEGORY 3',
            'DOUBLE CATEGORY 4',
            'DOUBLE CATEGORY 5',
            'DOUBLE CATEGORY 6'
        ],
        finalCategory: 'FINAL JEOPARDY',
        finalClueText: '',
        finalAnswer: ''
    },
    blankCustom: {
        id: 'blankCustom',
        label: 'Blank Custom Scoresheet',
        title: 'Living Room Trivia Night',
        notes: 'Scorecard mode ready for any TV episode or custom trivia deck. Edit categories inline or launch Create Party Game to auto generate clues.',
        players: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
        r1Categories: ['CATEGORY 1', 'CATEGORY 2', 'CATEGORY 3', 'CATEGORY 4', 'CATEGORY 5', 'CATEGORY 6'],
        r2Categories: ['DOUBLE 1', 'DOUBLE 2', 'DOUBLE 3', 'DOUBLE 4', 'DOUBLE 5', 'DOUBLE 6'],
        finalCategory: 'FINAL CLUE TOPIC',
        finalClueText: '',
        finalAnswer: ''
    },
    sampleGameNight: {
        id: 'sampleGameNight',
        label: 'Sample Game Night (Demo)',
        title: 'Friday Night Living Room Match (Sample)',
        notes: 'Preloaded sample match in progress so you can test the board, hover answers, Daily Double swings, Final Jeopardy reveal, and exports right away.',
        players: ['Greg Miller', 'Tanya Cho', 'Pat O\'Donnell', 'Keisha Grant', 'LaTrell Jackson', 'Samira Haddad'],
        r1Categories: [
            'WASHINGTON DC STREETS',
            'SAVLANTA BANANAS',
            'CARROTS ARE A PSYOP',
            'RECORDS & ESPRESSO MARTINIS',
            'HOUSTON TO CHAPEL HILL',
            'REGALATA THEMALL INC.'
        ],
        r2Categories: [
            'SAVANNAH PORCH HISTORY',
            'DOOMERIST CONSUMERIST LORE',
            'FIRST PET NAMED KAIBA',
            'CORPORATE BUZZWORD BINGO',
            'STADIUM MATH',
            'LATE NIGHT DINERS'
        ],
        finalCategory: 'FAMOUS THIRD PLACES',
        finalClueText: 'Sociologist Ray Oldenburg coined this two word term in 1989 for social hangouts outside home and work.',
        finalAnswer: 'What is a Third Place?'
    }
};

export function createCluesGrid(r1Values, r2Values, playerCount = 6) {
    const clues = [];
    let idx = 1;
    const emptyResponses = () => Array.from({ length: playerCount }, () => 0);

    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
            clues.push({
                id: `r1-c${col}-r${row}`,
                num: idx++,
                round: 1,
                catIndex: col,
                rowIndex: row,
                value: r1Values[row],
                question: '',
                answer: '',
                isDailyDouble: false,
                ddPlayerIndex: null,
                ddWager: 0,
                ddCorrect: null,
                responses: emptyResponses(),
                tripleStumper: false,
                played: false,
                note: ''
            });
        }
    }
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
            clues.push({
                id: `r2-c${col}-r${row}`,
                num: idx++,
                round: 2,
                catIndex: col,
                rowIndex: row,
                value: r2Values[row],
                question: '',
                answer: '',
                isDailyDouble: false,
                ddPlayerIndex: null,
                ddWager: 0,
                ddCorrect: null,
                responses: emptyResponses(),
                tripleStumper: false,
                played: false,
                note: ''
            });
        }
    }
    return clues;
}

export function createFreshState(presetId = 'show5825', playerCount = 6) {
    const preset = EPISODE_PRESETS[presetId] || EPISODE_PRESETS.show5825;
    const count = Math.max(2, Math.min(8, Number(playerCount) || preset.players.length || 6));
    const rules = {
        deductIncorrect: DEFAULT_RULES.deductIncorrect,
        allowNegativeInFinal: DEFAULT_RULES.allowNegativeInFinal,
        instantBuzz: DEFAULT_RULES.instantBuzz,
        r1Values: [...DEFAULT_R1_VALUES],
        r2Values: [...DEFAULT_R2_VALUES]
    };

    const players = Array.from({ length: count }, (_, idx) => ({
        id: `p${idx + 1}`,
        name: preset.players[idx] || `Player ${idx + 1}`,
        manualAdjustment: 0,
        joined: false,
        avatarColor: PLAYER_COLORS[idx % PLAYER_COLORS.length]
    }));

    const clues = createCluesGrid(rules.r1Values, rules.r2Values, count);

    // Preload Show #5825 Round 1 clues & answers (hover to reveal!)
    if (presetId === 'show5825') {
        for (let col = 0; col < 6; col++) {
            for (let row = 0; row < 5; row++) {
                const c = clues.find(item => item.round === 1 && item.catIndex === col && item.rowIndex === row);
                if (c && SHOW_5825_R1_CLUES[col] && SHOW_5825_R1_CLUES[col][row]) {
                    c.question = SHOW_5825_R1_CLUES[col][row][0];
                    c.answer = SHOW_5825_R1_CLUES[col][row][1];
                }
            }
        }
        // Mark Show #5825's actual Round 1 Daily Double spot (THE NEW TESTAMENT $1,000) as optional hidden DD? No, leave clean so host toggles if desired!
    }

    const state = {
        version: 3,
        episodeTitle: preset.title,
        episodeDate: new Date().toISOString().slice(0, 10),
        episodeNotes: preset.notes,
        activeTab: 'board', // 'board' | 'tracker' | 'standings'
        activeRound: 1,
        boardDisplayMode: 'dollars', // 'dollars' | 'clues'
        trackerFilter: 'all',
        hideFinalWagers: false,
        players,
        categories: {
            1: [...preset.r1Categories],
            2: [...preset.r2Categories]
        },
        categoryMeta: {
            1: preset.r1Categories.map(() => ({ difficulty: '' })),
            2: preset.r2Categories.map(() => ({ difficulty: '' }))
        },
        rules,
        clues,
        finalJeopardy: {
            category: preset.finalCategory,
            clueText: preset.finalClueText || '',
            answer: preset.finalAnswer || '',
            clueNote: '',
            entries: Array.from({ length: count }, () => ({
                wager: 0,
                result: 'pending',
                answer: ''
            }))
        }
    };

    if (presetId === 'sampleGameNight') {
        populateSampleActivity(state);
    }

    return state;
}

export function resizeRoster(state, newCount) {
    const count = Math.max(2, Math.min(8, Number(newCount) || 6));
    while (state.players.length < count) {
        const idx = state.players.length;
        state.players.push({
            id: `p${idx + 1}`,
            name: `Player ${idx + 1}`,
            manualAdjustment: 0,
            joined: false,
            avatarColor: PLAYER_COLORS[idx % PLAYER_COLORS.length]
        });
    }
    if (state.players.length > count) {
        state.players = state.players.slice(0, count);
    }

    for (const c of state.clues) {
        while (c.responses.length < count) c.responses.push(0);
        if (c.responses.length > count) c.responses = c.responses.slice(0, count);
        if (c.ddPlayerIndex !== null && c.ddPlayerIndex >= count) {
            c.ddPlayerIndex = 0;
        }
    }

    while (state.finalJeopardy.entries.length < count) {
        state.finalJeopardy.entries.push({ wager: 0, result: 'pending', answer: '' });
    }
    if (state.finalJeopardy.entries.length > count) {
        state.finalJeopardy.entries = state.finalJeopardy.entries.slice(0, count);
    }
    return state;
}

function populateSampleActivity(state) {
    const findClue = (round, catIndex, rowIndex) =>
        state.clues.find(c => c.round === round && c.catIndex === catIndex && c.rowIndex === rowIndex);

    const standardPlays = [
        [1, 0, 0, [1, 0, 0, 0, 0, 0], 'This traffic circle fountain in NW DC is a classic weekend meeting spot.', 'What is Dupont Circle?'],
        [1, 0, 1, [0, 1, 0, 0, 0, 0], 'This 20 mile paved trail runs alongside DC\'s eastern river.', 'What is the Anacostia Riverwalk Trail?'],
        [1, 1, 0, [0, 0, -1, 1, 0, 0], 'Yellow exhibition baseball team from Georgia that turned banana ball into a phenomenon.', 'Who are the Savannah Bananas?'],
        [1, 1, 2, [0, 0, 0, 0, 1, 0], 'Cavendish replaced Gros Michel in the 1950s as the global grocery store standard for this fruit.', 'What is the banana?'],
        [1, 2, 1, [0, 0, 0, 0, 0, 1], 'World War II British radar secrecy helped launch the myth that this root vegetable grants night vision.', 'What are carrots?'],
        [1, 3, 0, [1, 0, 0, 0, 0, 0], 'A standard 12 inch vinyl LP spins at this exact RPM speed.', 'What is 33 and a third RPM?'],
        [1, 3, 2, [0, 1, 0, -1, 0, 0], 'Shaken vodka, coffee liqueur, and fresh pulled espresso make this late night cocktail.', 'What is an Espresso Martini?'],
        [1, 4, 1, [0, 0, 1, 0, 0, 0], 'This lively tree lined street serves as the heart of Chapel Hill, North Carolina.', 'What is Franklin Street?'],
        [1, 5, 0, [0, 0, 0, 1, 0, 0], 'Corporate buzzword phrase meaning "let us stall until next Thursday and hope everyone forgets."', 'What is circle back?'],
        [1, 5, 3, [0, 0, 0, 0, 0, 0], 'Nobody buzzed on the classic mall anchor store trivia clue.', 'What is Sears?', true],
        [2, 0, 0, [0, 0, 0, 0, 1, 0], 'This 30 acre green space with a famous cast iron fountain anchors historic Savannah.', 'What is Forsyth Park?'],
        [2, 1, 1, [0, 1, 0, 0, 0, 0], 'Continuing to spend on a losing bet just because you already paid in is known as this fallacy.', 'What is the sunk cost fallacy?'],
        [2, 2, 2, [1, 0, 0, 0, 0, 0], 'In Yu Gi Oh, this rival duelist shares a name with a beloved first pet.', 'Who is Seto Kaiba?'],
        [2, 3, 1, [0, 0, 0, 0, -1, 1], 'Office shorthand meaning "stop debating this in front of fourteen people on Zoom."', 'What is take this offline?'],
        [2, 4, 3, [0, 0, 1, 0, 0, 0], 'This football analytics stat measures how much a single play shifts a team\'s expected scoring.', 'What is Expected Points Added (EPA)?']
    ];

    standardPlays.forEach(([round, col, row, responses, q, a, stumper]) => {
        const clue = findClue(round, col, row);
        if (!clue) return;
        clue.responses = responses.slice(0, state.players.length);
        clue.question = q;
        clue.answer = a;
        clue.tripleStumper = Boolean(stumper);
        clue.played = true;
    });

    const dd1 = findClue(1, 2, 3);
    if (dd1) {
        dd1.isDailyDouble = true;
        dd1.ddPlayerIndex = Math.min(3, state.players.length - 1);
        dd1.ddWager = 1000;
        dd1.ddCorrect = true;
        dd1.played = true;
        dd1.question = 'Before Dutch growers popularized orange varieties in the 17th century, cultivated carrots were mostly this color.';
        dd1.answer = 'What is purple? (or yellow)';
        dd1.note = 'Keisha went True Daily Double';
    }

    const dd2 = findClue(2, 5, 2);
    if (dd2) {
        dd2.isDailyDouble = true;
        dd2.ddPlayerIndex = Math.min(1, state.players.length - 1);
        dd2.ddWager = 1400;
        dd2.ddCorrect = true;
        dd2.played = true;
        dd2.question = 'FEMA informally tracks storm severity across the South using an index named for this 24 hour diner chain.';
        dd2.answer = 'What is Waffle House?';
        dd2.note = 'Tanya nailed the Waffle House Index';
    }

    const sampleFinals = [
        { wager: 1200, result: 'correct', answer: 'What is a Third Place?' },
        { wager: 1500, result: 'correct', answer: 'What is a Third Place?' },
        { wager: 800, result: 'incorrect', answer: 'What is a Civic Commons?' },
        { wager: 1100, result: 'correct', answer: 'What is a Third Place?' },
        { wager: 900, result: 'correct', answer: 'What is a Third Place?' },
        { wager: 1000, result: 'incorrect', answer: 'What is a Public Square?' }
    ];
    state.finalJeopardy.entries = sampleFinals.slice(0, state.players.length);
}
