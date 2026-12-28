/**
 * Rich, verified multi-sport snapshot fallback (anchored on real FanDuel + sharp odds
 * from the Hull City +340 slate across Soccer, NBA, NHL, NCAAB, and NFL).
 * Automatically shifts kickoff timestamps relative to the visitor's current day
 * so the interactive demo stays fully operational whenever live API credits are paused.
 */

function relativeIso(dayOffset, easternHour, minute = 0) {
    const now = new Date();
    const d = new Date(now.getTime() + dayOffset * 86400_000);
    // Construct EST (-05:00) timestamp cleanly
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(easternHour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    return `${y}-${m}-${day}T${hh}:${mm}:00-05:00`;
}

export function buildFallbackSlate() {
    return {
        source: 'demo-snapshot',
        servedFromCache: 'local-fallback',
        fetchedAt: new Date().toISOString(),
        keyConfigured: false,
        remainingCredits: null,
        creditsPerRefresh: 5,
        games: [
            {
                id: 'snap-epl-hull-tot',
                sport: 'Soccer',
                subLeague: 'EPL',
                isThreeWay: true,
                commenceTime: relativeIso(0, 15, 0),
                homeTeam: 'Hull City',
                awayTeam: 'Tottenham Hotspur',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 340, away: -115, draw: 255 },
                sharpOdds: { home: 325, away: -118, draw: 260, source: 'Pinnacle' },
                homeStats: { name: 'Hull City', record: '6-4-6', homeRecord: '4-2-2', lastTen: '4-3-3', streak: 'W1', diff: -2 },
                awayStats: { name: 'Tottenham Hotspur', record: '8-3-5', awayRecord: '3-2-3', lastTen: '5-2-3', streak: 'L1', diff: 7 },
                scouting: {
                    tendency: 'Hull City packs the midfield at MKM Stadium and strikes cleanly on set pieces and counters while Tottenham pushes high fullbacks.',
                    upsetAngle: 'Tottenham dominates possession away from home but concedes high-leverage transition chances, giving a +340 home dog real 90-minute upset teeth.'
                }
            },
            {
                id: 'snap-seriea-monza-juv',
                sport: 'Soccer',
                subLeague: 'Serie A',
                isThreeWay: true,
                commenceTime: relativeIso(0, 14, 45),
                homeTeam: 'Juventus',
                awayTeam: 'AC Monza',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -250, away: 675, draw: 380 },
                sharpOdds: { home: -265, away: 650, draw: 385, source: 'Pinnacle' },
                homeStats: { name: 'Juventus', record: '9-5-1', homeRecord: '5-3-0', lastTen: '5-4-1', streak: 'D1', diff: 14 },
                awayStats: { name: 'AC Monza', record: '4-5-6', awayRecord: '2-3-2', lastTen: '3-3-4', streak: 'W1', diff: -5 },
                scouting: {
                    tendency: 'Juventus plays measured, low-event football that keeps underdogs alive deep into the second half.',
                    upsetAngle: 'In a tight 4.9% 3-way market, Monza +675 (and Draw +380) carry strong Bonus Bet conversion without extreme favorite-longshot collapse.'
                }
            },
            {
                id: 'snap-laliga-esp-cel',
                sport: 'Soccer',
                subLeague: 'La Liga',
                isThreeWay: true,
                commenceTime: relativeIso(2, 15, 0),
                homeTeam: 'Espanyol',
                awayTeam: 'Celta Vigo',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 165, away: 185, draw: 215 },
                sharpOdds: { home: 168, away: 182, draw: 212, source: 'Pinnacle' },
                homeStats: { name: 'Espanyol', record: '6-3-7', homeRecord: '5-1-2', lastTen: '4-2-4', streak: 'W1', diff: -3 },
                awayStats: { name: 'Celta Vigo', record: '6-4-6', awayRecord: '2-2-4', lastTen: '4-3-3', streak: 'D1', diff: 1 },
                scouting: {
                    tendency: 'Nearly coin-flip La Liga matchup where both clubs trade compact spells and struggle to separate late.',
                    upsetAngle: 'Tight 4.37% 3-way hold makes both Celta Vigo (+185) and Draw (+215) clean low-vig connectors for 2- and 3-leg tickets.'
                }
            },
            {
                id: 'snap-nba-was-bos',
                sport: 'NBA',
                subLeague: 'NBA',
                isThreeWay: false,
                commenceTime: relativeIso(0, 19, 30),
                homeTeam: 'Boston Celtics',
                awayTeam: 'Washington Wizards',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -461, away: 360, draw: null },
                sharpOdds: { home: -440, away: 345, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Boston Celtics', record: '18-7', homeRecord: '10-3', lastTen: '7-3', streak: 'W2', diff: 7.4 },
                awayStats: { name: 'Washington Wizards', record: '9-16', awayRecord: '4-9', lastTen: '4-6', streak: 'W1', diff: -4.8 },
                scouting: {
                    tendency: 'Boston fires high-volume threes that create wide scoring variance; Washington plays fast and attacks the rim in transition.',
                    upsetAngle: 'Ultra-tight 3.77% FanDuel hold at +360 gives this NBA anchor elite mathematical conversion when paired with other sports.'
                }
            },
            {
                id: 'snap-nba-bkn-det',
                sport: 'NBA',
                subLeague: 'NBA',
                isThreeWay: false,
                commenceTime: relativeIso(0, 19, 0),
                homeTeam: 'Detroit Pistons',
                awayTeam: 'Brooklyn Nets',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -300, away: 245, draw: null },
                sharpOdds: { home: -292, away: 238, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Detroit Pistons', record: '16-9', homeRecord: '9-4', lastTen: '6-4', streak: 'L1', diff: 3.9 },
                awayStats: { name: 'Brooklyn Nets', record: '11-14', awayRecord: '5-7', lastTen: '5-5', streak: 'W2', diff: -1.6 },
                scouting: {
                    tendency: 'Brooklyn plays methodical half-court sets and shoots efficiently from the corners, keeping games within two possessions late.',
                    upsetAngle: 'Pistons are priced like a heavyweight at -300 despite a modest +3.9 point differential, making Brooklyn +245 a live road dog.'
                }
            },
            {
                id: 'snap-nba-mia-chi',
                sport: 'NBA',
                subLeague: 'NBA',
                isThreeWay: false,
                commenceTime: relativeIso(0, 20, 0),
                homeTeam: 'Chicago Bulls',
                awayTeam: 'Miami Heat',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 235, away: -290, draw: null },
                sharpOdds: { home: 228, away: -282, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Chicago Bulls', record: '11-15', homeRecord: '7-6', lastTen: '5-5', streak: 'W1', diff: -1.9 },
                awayStats: { name: 'Miami Heat', record: '16-9', awayRecord: '7-6', lastTen: '6-4', streak: 'W1', diff: 3.1 },
                scouting: {
                    tendency: 'Chicago pushes top-5 pace at the United Center while Miami plays slow, physical half-court possessions.',
                    upsetAngle: 'Home underdog at +235 facing a Heat squad that is just 7-6 on the road, one hot shooting quarter flips this script.'
                }
            },
            {
                id: 'snap-nba-nop-lal',
                sport: 'NBA',
                subLeague: 'NBA',
                isThreeWay: false,
                commenceTime: relativeIso(0, 22, 0),
                homeTeam: 'Los Angeles Lakers',
                awayTeam: 'New Orleans Pelicans',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -275, away: 225, draw: null },
                sharpOdds: { home: -268, away: 218, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Los Angeles Lakers', record: '15-10', homeRecord: '9-4', lastTen: '5-5', streak: 'L1', diff: 2.2 },
                awayStats: { name: 'New Orleans Pelicans', record: '11-14', awayRecord: '5-8', lastTen: '6-4', streak: 'W2', diff: -0.9 },
                scouting: {
                    tendency: 'New Orleans brings length on the wing and offensive rebounding that disrupts LA in late-night Western Conference matchups.',
                    upsetAngle: 'Lakers carry a thin +2.2 net margin yet draw heavy public action, pushing Pelicans ML up to a playable +225.'
                }
            },
            {
                id: 'snap-nba-mil-dal',
                sport: 'NBA',
                subLeague: 'NBA',
                isThreeWay: false,
                commenceTime: relativeIso(1, 20, 0),
                homeTeam: 'Dallas Mavericks',
                awayTeam: 'Milwaukee Bucks',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -270, away: 220, draw: null },
                sharpOdds: { home: -265, away: 215, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Dallas Mavericks', record: '16-9', homeRecord: '10-3', lastTen: '7-3', streak: 'W3', diff: 4.5 },
                awayStats: { name: 'Milwaukee Bucks', record: '13-12', awayRecord: '6-7', lastTen: '6-4', streak: 'W1', diff: 1.4 },
                scouting: {
                    tendency: 'Milwaukee still generates elite paint pressure and free-throw volume, carrying a positive point differential (+1.4) even as a +220 dog.',
                    upsetAngle: 'Rare +220 NBA underdog with a positive season point differential and star-level ceiling.'
                }
            },
            {
                id: 'snap-nba-min-uta',
                sport: 'NBA',
                subLeague: 'NBA',
                isThreeWay: false,
                commenceTime: relativeIso(1, 21, 0),
                homeTeam: 'Utah Jazz',
                awayTeam: 'Minnesota Timberwolves',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 164, away: -196, draw: null },
                sharpOdds: { home: 160, away: -190, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Utah Jazz', record: '12-13', homeRecord: '8-5', lastTen: '5-5', streak: 'W1', diff: -0.6 },
                awayStats: { name: 'Minnesota Timberwolves', record: '15-10', awayRecord: '6-6', lastTen: '6-4', streak: 'L1', diff: 3.3 },
                scouting: {
                    tendency: 'Utah thrives at altitude (8-5 at home) with heavy ball movement and strong defensive glass control.',
                    upsetAngle: 'Home underdog with a winning home record against a .500 road Timberwolves squad at sub-4% hold.'
                }
            },
            {
                id: 'snap-nba-nyk-hou',
                sport: 'NBA',
                subLeague: 'NBA',
                isThreeWay: false,
                commenceTime: relativeIso(2, 20, 30),
                homeTeam: 'Houston Rockets',
                awayTeam: 'New York Knicks',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -178, away: 150, draw: null },
                sharpOdds: { home: -174, away: 147, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Houston Rockets', record: '16-8', homeRecord: '10-2', lastTen: '7-3', streak: 'W2', diff: 5.1 },
                awayStats: { name: 'New York Knicks', record: '15-10', awayRecord: '7-6', lastTen: '6-4', streak: 'W1', diff: 4.2 },
                scouting: {
                    tendency: 'Clash of top-10 efficiency squads, New York limits turnovers and executes late-clock half-court offense cleanly.',
                    upsetAngle: 'High-probability +150 underdog (+4.2 net diff) that lifts parlay hit rates without bloating vig (3.87% hold).'
                }
            },
            {
                id: 'snap-nhl-van-sjs',
                sport: 'NHL',
                subLeague: 'NHL',
                isThreeWay: false,
                commenceTime: relativeIso(0, 22, 0),
                homeTeam: 'San Jose Sharks',
                awayTeam: 'Vancouver Canucks',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -225, away: 184, draw: null },
                sharpOdds: { home: -218, away: 180, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'San Jose Sharks', record: '18-9-3', homeRecord: '10-4-1', lastTen: '7-2-1', streak: 'W2', diff: 12 },
                awayStats: { name: 'Vancouver Canucks', record: '13-14-4', awayRecord: '7-7-2', lastTen: '5-4-1', streak: 'W1', diff: -4 },
                scouting: {
                    tendency: 'Vancouver plays structured neutral-zone hockey on the road (7-7-2) and draws penalties at an above-average rate.',
                    upsetAngle: 'In a coin-flip sport like hockey, grabbing a .500 road club at +184 (~34% true win rate) anchors cross-sport parlays nicely.'
                }
            },
            {
                id: 'snap-nhl-uta-col',
                sport: 'NHL',
                subLeague: 'NHL',
                isThreeWay: false,
                commenceTime: relativeIso(1, 21, 0),
                homeTeam: 'Colorado Avalanche',
                awayTeam: 'Utah Mammoth',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -152, away: 126, draw: null },
                sharpOdds: { home: -148, away: 124, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Colorado Avalanche', record: '17-12-2', homeRecord: '9-5-1', lastTen: '6-4-0', streak: 'L1', diff: 6 },
                awayStats: { name: 'Utah Mammoth', record: '15-12-4', awayRecord: '8-6-2', lastTen: '6-3-1', streak: 'W2', diff: 4 },
                scouting: {
                    tendency: 'Utah skates with top-10 rush speed and enters on a 6-3-1 L10 surge with a +4 goal differential.',
                    upsetAngle: 'High-probability NHL dog (~42.3% true win rate) with genuine positive goal differential.'
                }
            },
            {
                id: 'snap-nhl-fla-phi',
                sport: 'NHL',
                subLeague: 'NHL',
                isThreeWay: false,
                commenceTime: relativeIso(0, 19, 0),
                homeTeam: 'Philadelphia Flyers',
                awayTeam: 'Florida Panthers',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 116, away: -140, draw: null },
                sharpOdds: { home: 114, away: -136, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Philadelphia Flyers', record: '15-13-3', homeRecord: '9-5-2', lastTen: '5-4-1', streak: 'W1', diff: 1 },
                awayStats: { name: 'Florida Panthers', record: '17-11-2', awayRecord: '8-6-1', lastTen: '6-4-0', streak: 'W1', diff: 9 },
                scouting: {
                    tendency: 'Philly grinds out low-event home games (9-5-2 at Wells Fargo) with disciplined shot blocking.',
                    upsetAngle: 'Home underdog winning ~44% of the time, strong balance leg for higher-probability 3- and 4-leg parlays.'
                }
            },
            {
                id: 'snap-ncaab-nwst-utm',
                sport: 'NCAAB',
                subLeague: 'NCAAB',
                isThreeWay: false,
                commenceTime: relativeIso(0, 19, 0),
                homeTeam: 'UT Martin',
                awayTeam: 'Northwestern State',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -465, away: 348, draw: null },
                sharpOdds: { home: -450, away: 335, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'UT Martin', record: '7-3', homeRecord: '5-0', lastTen: '7-3', streak: 'W2', diff: 6.4 },
                awayStats: { name: 'Northwestern State', record: '4-6', awayRecord: '2-4', lastTen: '4-6', streak: 'W1', diff: -2.8 },
                scouting: {
                    tendency: 'Northwestern State forces turnovers at a high rate and slows non-conference road games into half-court possessions.',
                    upsetAngle: 'Competitive mid-major +348 underdog with a clean 4.42% hold, avoids the trap-blowout zone while paying +348.'
                }
            },
            {
                id: 'snap-ncaab-mcn-scu',
                sport: 'NCAAB',
                subLeague: 'NCAAB',
                isThreeWay: false,
                commenceTime: relativeIso(0, 21, 0),
                homeTeam: 'Santa Clara',
                awayTeam: 'McNeese',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -188, away: 158, draw: null },
                sharpOdds: { home: -182, away: 154, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Santa Clara', record: '8-3', homeRecord: '5-1', lastTen: '7-3', streak: 'W2', diff: 7.2 },
                awayStats: { name: 'McNeese', record: '7-3', awayRecord: '3-2', lastTen: '7-3', streak: 'W3', diff: 8.5 },
                scouting: {
                    tendency: 'McNeese is one of the sharpest mid-major squads in the country, entering 7-3 with a +8.5 scoring margin and W3 streak.',
                    upsetAngle: '3.88% hold on a battle-tested +158 underdog that actually outpaces the favorite in season point differential.'
                }
            },
            {
                id: 'snap-ncaab-cbu-ucd',
                sport: 'NCAAB',
                subLeague: 'NCAAB',
                isThreeWay: false,
                commenceTime: relativeIso(1, 21, 0),
                homeTeam: 'UC Davis',
                awayTeam: 'Cal Baptist',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -152, away: 128, draw: null },
                sharpOdds: { home: -148, away: 125, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'UC Davis', record: '6-4', homeRecord: '4-1', lastTen: '6-4', streak: 'W1', diff: 2.1 },
                awayStats: { name: 'Cal Baptist', record: '6-4', awayRecord: '2-3', lastTen: '6-4', streak: 'W2', diff: 3.4 },
                scouting: {
                    tendency: 'Cal Baptist controls the defensive glass and brings a +3.4 scoring margin into a near coin-flip West Coast clash.',
                    upsetAngle: '4.01% hold with 42% true win probability, ideal glue leg when balancing probability and payout.'
                }
            },
            {
                id: 'snap-ncaab-stet-cin-trap',
                sport: 'NCAAB',
                subLeague: 'NCAAB',
                isThreeWay: false,
                commenceTime: relativeIso(0, 19, 0),
                homeTeam: 'Cincinnati',
                awayTeam: 'Stetson',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -25000, away: 3000, draw: null },
                sharpOdds: { home: -20000, away: 3500, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Cincinnati', record: '9-1', homeRecord: '6-0', lastTen: '9-1', streak: 'W5', diff: 21.4 },
                awayStats: { name: 'Stetson', record: '2-8', awayRecord: '0-6', lastTen: '2-8', streak: 'L4', diff: -14.8 },
                scouting: {
                    tendency: 'Classic Power-5 vs. low-major 28-point mismatch included to demonstrate why the Power Devig Trap Filter exists.',
                    upsetAngle: 'TRAP DEMO: Naive proportional math claims 3.14% hit prob (94% conv), but Power Devig exposes the true ~0.6% win rate (18% real conv) and rejects it automatically.'
                }
            },
            {
                id: 'snap-nfl-pit-jax',
                sport: 'NFL',
                subLeague: 'NFL',
                isThreeWay: false,
                commenceTime: relativeIso(0, 20, 15),
                homeTeam: 'Jacksonville Jaguars',
                awayTeam: 'Pittsburgh Steelers',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -290, away: 235, draw: null },
                sharpOdds: { home: -282, away: 230, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Jacksonville Jaguars', record: '9-4', homeRecord: '5-2', lastTen: '7-3', streak: 'W2', diff: 4.8 },
                awayStats: { name: 'Pittsburgh Steelers', record: '7-6', awayRecord: '4-3', lastTen: '5-5', streak: 'W1', diff: 0.9 },
                scouting: {
                    tendency: 'Pittsburgh thrives in ugly, turnover-driven primetime games and owns a winning 4-3 road mark.',
                    upsetAngle: '4.04% mainline NFL hold at +235 makes this MNF underdog a strong evening anchor for multi-sport parlays.'
                }
            },
            {
                id: 'snap-nfl-sea-phi',
                sport: 'NFL',
                subLeague: 'NFL',
                isThreeWay: false,
                commenceTime: relativeIso(5, 17, 1),
                homeTeam: 'Philadelphia Eagles',
                awayTeam: 'Seattle Seahawks',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 385, away: -500, draw: null },
                sharpOdds: { home: 372, away: -480, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Philadelphia Eagles', record: '6-8', homeRecord: '4-3', lastTen: '4-6', streak: 'L1', diff: -1.8 },
                awayStats: { name: 'Seattle Seahawks', record: '11-3', awayRecord: '5-2', lastTen: '8-2', streak: 'W3', diff: 7.1 },
                scouting: {
                    tendency: 'Philadelphia stays physical in the trenches at home (4-3) against cross-country West-to-East travelers.',
                    upsetAngle: 'Strong +385 home dog with FanDuel pricing ahead of sharp consensus (+372), generating ~77%+ Bonus Bet conversion.'
                }
            },
            {
                id: 'snap-nfl-no-tb',
                sport: 'NFL',
                subLeague: 'NFL',
                isThreeWay: false,
                commenceTime: relativeIso(6, 13, 1),
                homeTeam: 'Tampa Bay Buccaneers',
                awayTeam: 'New Orleans Saints',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -290, away: 235, draw: null },
                sharpOdds: { home: -280, away: 228, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Tampa Bay Buccaneers', record: '9-5', homeRecord: '5-2', lastTen: '6-4', streak: 'W1', diff: 3.4 },
                awayStats: { name: 'New Orleans Saints', record: '6-8', awayRecord: '3-4', lastTen: '4-6', streak: 'W1', diff: -2.1 },
                scouting: {
                    tendency: 'NFC South divisional rivalries consistently play tighter than market spreads, New Orleans excels at creating short fields.',
                    upsetAngle: 'Sunday 1:01 PM EST divisional underdog at +235 with clean ~4% hold and slight FanDuel price edge over sharp consensus.'
                }
            }
            ,
            {
                id: 'snap-epl-ars-mun',
                sport: 'Soccer',
                subLeague: 'EPL',
                isThreeWay: true,
                commenceTime: relativeIso(1, 11, 30),
                homeTeam: 'Arsenal',
                awayTeam: 'Manchester United',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -230, away: 550, draw: 360 },
                sharpOdds: { home: -225, away: 530, draw: 350, source: 'Pinnacle' },
                homeStats: { name: 'Arsenal', record: '11-3-2', homeRecord: '6-1-0', lastTen: '7-2-1', streak: 'W2', diff: 18 },
                awayStats: { name: 'Manchester United', record: '7-4-5', awayRecord: '3-2-3', lastTen: '4-3-3', streak: 'W1', diff: 2 }
            },
            {
                id: 'snap-epl-liv-ful',
                sport: 'Soccer',
                subLeague: 'EPL',
                isThreeWay: true,
                commenceTime: relativeIso(1, 10, 0),
                homeTeam: 'Liverpool',
                awayTeam: 'Fulham',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -310, away: 750, draw: 430 },
                sharpOdds: { home: -305, away: 720, draw: 420, source: 'Pinnacle' },
                homeStats: { name: 'Liverpool', record: '12-2-2', homeRecord: '7-0-1', lastTen: '8-1-1', streak: 'W3', diff: 21 },
                awayStats: { name: 'Fulham', record: '6-5-5', awayRecord: '2-3-3', lastTen: '4-4-2', streak: 'D1', diff: 1 }
            },
            {
                id: 'snap-nhl-edm-mtl',
                sport: 'NHL',
                subLeague: 'NHL',
                isThreeWay: false,
                commenceTime: relativeIso(0, 19, 30),
                homeTeam: 'Montreal Canadiens',
                awayTeam: 'Edmonton Oilers',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 146, away: -176, draw: null },
                sharpOdds: { home: 142, away: -172, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Montreal Canadiens', record: '13-15-3', homeRecord: '8-6-2', lastTen: '5-4-1', streak: 'L1', diff: -9 },
                awayStats: { name: 'Edmonton Oilers', record: '19-10-2', awayRecord: '9-5-1', lastTen: '7-2-1', streak: 'W3', diff: 16 }
            },
            {
                id: 'snap-nhl-car-cbj',
                sport: 'NHL',
                subLeague: 'NHL',
                isThreeWay: false,
                commenceTime: relativeIso(2, 19, 0),
                homeTeam: 'Carolina Hurricanes',
                awayTeam: 'Columbus Blue Jackets',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -250, away: 205, draw: null },
                sharpOdds: { home: -242, away: 198, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Carolina Hurricanes', record: '20-9-2', homeRecord: '12-3-0', lastTen: '7-3-0', streak: 'W2', diff: 22 },
                awayStats: { name: 'Columbus Blue Jackets', record: '12-15-4', awayRecord: '4-9-2', lastTen: '4-5-1', streak: 'L2', diff: -11 }
            },
            {
                id: 'snap-ncaab-asu-osu',
                sport: 'NCAAB',
                subLeague: 'NCAAB',
                isThreeWay: false,
                commenceTime: relativeIso(0, 22, 0),
                homeTeam: 'Oregon State',
                awayTeam: 'Arizona State',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -120, away: 100, draw: null },
                sharpOdds: { home: -118, away: -102, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Oregon State', record: '7-3', homeRecord: '5-0', lastTen: '7-3', streak: 'W2', diff: 5.4 },
                awayStats: { name: 'Arizona State', record: '6-4', awayRecord: '2-2', lastTen: '6-4', streak: 'W1', diff: 4.1 }
            },
            {
                id: 'snap-ncaab-bel-cofc',
                sport: 'NCAAB',
                subLeague: 'NCAAB',
                isThreeWay: false,
                commenceTime: relativeIso(2, 19, 30),
                homeTeam: 'Belmont',
                awayTeam: 'Charleston',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -162, away: 136, draw: null },
                sharpOdds: { home: -158, away: 132, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Belmont', record: '8-2', homeRecord: '5-0', lastTen: '8-2', streak: 'W4', diff: 7.9 },
                awayStats: { name: 'Charleston', record: '7-3', awayRecord: '3-2', lastTen: '7-3', streak: 'W1', diff: 5.2 }
            },
            {
                id: 'snap-nfl-den-lv',
                sport: 'NFL',
                subLeague: 'NFL',
                isThreeWay: false,
                commenceTime: relativeIso(6, 16, 26),
                homeTeam: 'Las Vegas Raiders',
                awayTeam: 'Denver Broncos',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: 215, away: -260, draw: null },
                sharpOdds: { home: 208, away: -252, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Las Vegas Raiders', record: '4-10', homeRecord: '2-5', lastTen: '3-7', streak: 'L2', diff: -6.1 },
                awayStats: { name: 'Denver Broncos', record: '9-5', awayRecord: '4-3', lastTen: '7-3', streak: 'W2', diff: 5.3 }
            },
            {
                id: 'snap-nfl-dal-lar',
                sport: 'NFL',
                subLeague: 'NFL',
                isThreeWay: false,
                commenceTime: relativeIso(6, 16, 26),
                homeTeam: 'Los Angeles Rams',
                awayTeam: 'Dallas Cowboys',
                bookmaker: 'FanDuel Snapshot',
                odds: { home: -230, away: 190, draw: null },
                sharpOdds: { home: -222, away: 185, draw: null, source: 'Pinnacle' },
                homeStats: { name: 'Los Angeles Rams', record: '9-5', homeRecord: '5-2', lastTen: '7-3', streak: 'W2', diff: 3.8 },
                awayStats: { name: 'Dallas Cowboys', record: '6-8', awayRecord: '3-4', lastTen: '4-6', streak: 'L1', diff: -2.9 }
            }
        ]
    };
}
