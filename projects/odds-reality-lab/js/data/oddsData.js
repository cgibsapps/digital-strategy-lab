export const LOTTERY_BENCHMARKS = [
    { id: 'coin', name: 'Flipping a Fair Coin (Heads)', prob: 0.50, oneIn: 2, note: 'True 50/50 — no sportsbook house cut.' },
    { id: 'scratch', name: 'Winning Any Prize on a $2 Scratch-Off', prob: 0.24, oneIn: 4.17, note: 'Usually wins your $2 back; big prizes are far rarer.' },
    { id: 'die', name: 'Rolling a Specific Number on a 6-Sided Die', prob: 1 / 6, oneIn: 6, note: 'About equivalent to a +500 underdog.' },
    { id: 'pbAny', name: 'Winning Any Powerball Prize (Starts at $4)', prob: 1 / 24.87, oneIn: 24.87, note: 'Roughly a 4% hit rate—similar to a 5-leg coin-flip parlay.' },
    { id: 'pb3', name: 'Powerball: Match 3 White Balls ($7)', prob: 1 / 579.76, oneIn: 579.76, note: 'Comparable to hitting a 9-to-10 leg -110 parlay.' },
    { id: 'pb4', name: 'Powerball: Match 4 White Balls ($100)', prob: 1 / 36525.17, oneIn: 36525.17, note: 'Comparable to a 15-leg coin-flip parlay.' },
    { id: 'pb5', name: 'Powerball: Match 5 White Balls ($1M)', prob: 1 / 11688054, oneIn: 11688054, note: 'Roughly 1 in 11.7 million — like a 23-leg coin-flip parlay.' },
    { id: 'pbJackpot', name: 'Powerball Grand Jackpot', prob: 1 / 292201338, oneIn: 292201338, note: '1 in 292.2 million (0.00000034%).' },
    { id: 'mmJackpot', name: 'Mega Millions Grand Jackpot', prob: 1 / 290472336, oneIn: 290472336, note: '1 in 290.5 million (updated 2025/2026 matrix).' }
];

export const SAMPLE_SLATES = {
    nfl: [
        { id: 'nfl1', matchup: 'Washington Commanders @ Philadelphia Eagles', homeTeam: 'Eagles', awayTeam: 'Commanders', homeOdds: -190, awayOdds: 160, spreadLabel: 'Eagles -3.5' },
        { id: 'nfl2', matchup: 'Buffalo Bills @ Detroit Lions', homeTeam: 'Lions', awayTeam: 'Bills', homeOdds: -135, awayOdds: 115, spreadLabel: 'Lions -2.5' },
        { id: 'nfl3', matchup: 'Baltimore Ravens @ New York Giants', homeTeam: 'Giants', awayTeam: 'Ravens', homeOdds: 680, awayOdds: -1000, spreadLabel: 'Ravens -14.5' },
        { id: 'nfl4', matchup: 'Green Bay Packers @ Seattle Seahawks', homeTeam: 'Seahawks', awayTeam: 'Packers', homeOdds: 130, awayOdds: -155, spreadLabel: 'Packers -3.0' },
        { id: 'nfl5', matchup: 'Kansas City Chiefs @ Cleveland Browns', homeTeam: 'Browns', awayTeam: 'Chiefs', homeOdds: 205, awayOdds: -250, spreadLabel: 'Chiefs -4.5' }
    ],
    nba: [
        { id: 'nba1', matchup: 'Boston Celtics @ Washington Wizards', homeTeam: 'Wizards', awayTeam: 'Celtics', homeOdds: 850, awayOdds: -1000, spreadLabel: 'Celtics -15.5' },
        { id: 'nba2', matchup: 'Oklahoma City Thunder @ Dallas Mavericks', homeTeam: 'Mavericks', awayTeam: 'Thunder', homeOdds: 145, awayOdds: -172, spreadLabel: 'Thunder -4.0' },
        { id: 'nba3', matchup: 'New York Knicks @ Milwaukee Bucks', homeTeam: 'Bucks', awayTeam: 'Knicks', homeOdds: -115, awayOdds: -105, spreadLabel: 'Bucks -1.0' },
        { id: 'nba4', matchup: 'Denver Nuggets @ Golden State Warriors', homeTeam: 'Warriors', awayTeam: 'Nuggets', homeOdds: 120, awayOdds: -142, spreadLabel: 'Nuggets -2.5' }
    ],
    nhl: [
        { id: 'nhl1', matchup: 'Washington Capitals @ Carolina Hurricanes', homeTeam: 'Hurricanes', awayTeam: 'Capitals', homeOdds: -145, awayOdds: 122, spreadLabel: 'Hurricanes -1.5' },
        { id: 'nhl2', matchup: 'Edmonton Oilers @ Vegas Golden Knights', homeTeam: 'Golden Knights', awayTeam: 'Oilers', homeOdds: -110, awayOdds: -110, spreadLabel: 'Pick \'Em' },
        { id: 'nhl3', matchup: 'Winnipeg Jets @ Chicago Blackhawks', homeTeam: 'Blackhawks', awayTeam: 'Jets', homeOdds: 260, awayOdds: -325, spreadLabel: 'Jets -1.5' }
    ]
};
