export const LEAGUE_IMPACTS = {
    college: {
        id: 'college',
        label: 'College Heartbreaks (CFB & March Madness)',
        sampleNote: 'Single elimination brackets and 12 game seasons turn one brutal non call, one concussion, or one buzzer beater into lifelong sports trauma.',
        factors: [
            {
                key: 'refs',
                name: 'Referee Calls & Non Calls',
                fanPerception: 58,
                realityPct: 16,
                headline: 'One Reversed Targeting Call Can Haunt a Fanbase Forever (OSU vs. Georgia)',
                reality: 'In a single elimination playoff game like the Peach Bowl, one high leverage call changes history. When a Georgia defender blasted Marvin Harrison Jr. in the end zone and officials picked up the flag, CJ Stroud still nearly willed Ohio State to victory, yet plenty of fans will never be convinced Kirby Smart did not slip the refs a check.',
                howAffected: 'Single elimination games give zero margin for a blown fourth quarter call to average out over a season.'
            },
            {
                key: 'injuries',
                name: 'Key Player Injuries & Knockout Hits',
                fanPerception: 52,
                realityPct: 34,
                headline: 'Losing Your Best Receiver Mid Playoff Game Flips Everything',
                reality: 'When an All American receiver like Marvin Harrison Jr. gets knocked out of a national semifinal on a brutal end zone hit, every coverage bracket shifts instantly and red zone touchdowns turn into field goals.',
                howAffected: 'College rosters have sharper drop offs behind superstar playmakers than NFL depth charts.'
            },
            {
                key: 'weather',
                name: 'Chaos, Floor Debris & Buzzer Beaters',
                fanPerception: 30,
                realityPct: 14,
                headline: 'Houston to Chapel Hill in Complete Silence (2016 UNC vs. Villanova)',
                reality: 'Indoors means zero wind, yet March Madness single possession chaos hits like a hurricane. Sitting four rows off the floor watching Marcus Paige hit an impossible double clutch tie, begging people to stop throwing stuff onto the court so nobody loses focus, and then driving straight through the night from Houston back to Chapel Hill without speaking of the game again is pure variance.',
                howAffected: 'Single game tournament formats turn tiny five second momentum swings into permanent memory scars.'
            }
        ]
    },
    nfl: {
        id: 'nfl',
        label: 'NFL (Football)',
        sampleNote: '17-game season amplifies every single swing; small sample magnifies narratives.',
        factors: [
            {
                key: 'refs',
                name: 'Referee Calls',
                fanPerception: 34,
                realityPct: 9,
                headline: 'Accuracy Is High — Yet Late Pass Interference Carries Massive Leverage',
                reality: 'Roughly 90%+ of NFL plays are officiated cleanly, and most penalties wash out across 130+ plays. However, in one-score games (~50% of NFL contests), a single late Pass Interference or Holding flag can swing win probability by 20–35% in ~9% of games.',
                howAffected: 'Extends stalled 3rd-down drives, awards 30+ yard spot fouls, and shows mild (~2–3%) historical home-field bias.'
            },
            {
                key: 'injuries',
                name: 'Key Player Injuries',
                fanPerception: 46,
                realityPct: 28,
                headline: 'Biggest True Game-Changer in Pro Sports (Especially QB1)',
                reality: 'Unlike officiating myths, injuries genuinely reshape NFL outcomes. Losing a starting quarterback swings Vegas point spreads by 4 to 7+ points immediately—representing the single largest external shock in North American sports (~28% of games see meaningful starter-tier line impact).',
                howAffected: 'Drops passing EPA sharply, shrinks playbooks, and cascades onto tired defenses forced to stay on the field.'
            },
            {
                key: 'weather',
                name: 'Severe Weather',
                fanPerception: 26,
                realityPct: 11,
                headline: 'Wind > 15 MPH Matters Far More Than Cold or Light Snow',
                reality: 'Fans love dramatic snow games, yet historical totals show cold air alone barely dents scoring. Sustained winds above 15–20 mph and heavy rain are the true culprits—affecting ~11% of outdoor NFL games significantly (remember ~35% of games are played indoors).',
                howAffected: 'Cuts deep-pass completion rate, shortens field-goal range by 8–10 yards, and pushes scoring totals down 3–5 points.'
            }
        ]
    },
    nba: {
        id: 'nba',
        label: 'NBA (Basketball)',
        sampleNote: '82 games + 5-on-5 format makes star health huge and outdoor weather 0%.',
        factors: [
            {
                key: 'refs',
                name: 'Referee Calls',
                fanPerception: 38,
                realityPct: 6,
                headline: 'NBA L2M Audits Show ~89–92% Correct Calls Even Under Peak Pressure',
                reality: 'Public NBA Last Two Minute (L2M) reports show referees get roughly 9 out of 10 close-game calls right. Because basketball averages 100+ possessions per team, only ~6% of total games turn directly on a late uncorrectable missed whistle.',
                howAffected: 'Foul trouble on a rim protector or superstar shifts lineup rotations and free-throw differential in tight 4th quarters.'
            },
            {
                key: 'injuries',
                name: 'Key Player Injuries',
                fanPerception: 48,
                realityPct: 36,
                headline: '1 Superstar = 20% of Your Floor — Massive Win-Rate Swing',
                reality: 'Because only 5 players play at once (and stars log 36+ minutes), losing an All-NBA starter or load-management rest night swings game odds dramatically in ~36% of regular-season matchups.',
                howAffected: 'Collapses offensive spacing and defensive switchability; spreads routinely move 5 to 9 points on late injury scratches.'
            },
            {
                key: 'weather',
                name: 'Severe Weather',
                fanPerception: 3,
                realityPct: 0,
                headline: '0% Direct On-Court Impact (Climate-Controlled Arenas)',
                reality: 'Outside of rare blizzard travel delays postponing tip-off, indoor arenas keep temperature, wind, and lighting 100% uniform year-round.',
                howAffected: 'Zero direct impact on shooting or pace (occasional travel fatigue from winter flight delays).'
            }
        ]
    },
    mlb: {
        id: 'mlb',
        label: 'MLB (Baseball)',
        sampleNote: '162-game grind smooths individual injuries while umpire zones & summer wind add up.',
        factors: [
            {
                key: 'refs',
                name: 'Umpire Calls',
                fanPerception: 32,
                realityPct: 8,
                headline: 'Plate Umpires Average ~94% Accuracy — Yet Blown 3-2 Calls Swing Runs',
                reality: 'Umpire Scorecards data across 2,430 games shows plate umpires call ~94% of pitches accurately. In 1-run games (~28% of MLB), a +1.0 run net umpire favorability flips outcomes roughly ~8% of the time—driving MLB\'s ABS challenge system.',
                howAffected: 'Alters 2-strike counts, cuts walks short, or extends innings ahead of high-leverage home runs.'
            },
            {
                key: 'injuries',
                name: 'Key Player Injuries',
                fanPerception: 35,
                realityPct: 16,
                headline: 'Pitching Staff Attrition Hits Hardest Across 162 Games',
                reality: 'Any single hitter bats only 4 times a night (~11% of plate appearances), so one position-player injury rarely flips a single game. Losing an ace starting pitcher or closer swings win odds far more across ~16% of games.',
                howAffected: 'Forces bullpen games, exposes replacement-level 5th starters, and compounds fatigue across August/September.'
            },
            {
                key: 'weather',
                name: 'Severe Weather',
                fanPerception: 22,
                realityPct: 14,
                headline: 'Warm Air + Outbound Wind Quietly Turns Flyouts Into Home Runs',
                reality: 'Physics loves baseball: every +10°F temperature jump carries fly balls ~3–4 feet farther, and 15 mph wind blowing out at parks like Wrigley swings scoring dramatically (~14% of outdoor games show measurable weather scoring shifts).',
                howAffected: 'Boosts or suppresses home run carry, delays starting pitchers via rain delays (ending their outing early), and dampens grip.'
            }
        ]
    },
    nhl: {
        id: 'nhl',
        label: 'NHL (Hockey)',
        sampleNote: 'Low-scoring 3-2 games + goalie variance make power plays and goalie health decisive.',
        factors: [
            {
                key: 'refs',
                name: 'Referee Calls',
                fanPerception: 33,
                realityPct: 10,
                headline: '"Game Management" Penalties Create Real Power-Play Leverage',
                reality: 'Because hockey averages only ~6 total goals per game, a single 2-minute power play (~21% conversion rate) carries outsized weight—and studies confirm NHL refs subtly call fewer penalties on teams already trailing, influencing ~10% of tight finishes.',
                howAffected: 'Creates 5-on-4 scoring chances and momentum swings; playoff overtime whistles tighten dramatically.'
            },
            {
                key: 'injuries',
                name: 'Key Player Injuries',
                fanPerception: 37,
                realityPct: 21,
                headline: 'Starting Goalie & #1 Defenseman Injuries Swing Odds Fastest',
                reality: 'Skaters rotate in 45-second shifts (~18–22 mins/game), diluting single-forward absences—except when a starting goaltender or top-pair defenseman goes down (~21% measurable line impact).',
                howAffected: 'Backup goalies average noticeably lower save percentages, and losing top PK defenders weakens special teams.'
            },
            {
                key: 'weather',
                name: 'Severe Weather',
                fanPerception: 4,
                realityPct: 1,
                headline: '1% — Almost Entirely Indoor (Except Humidity & Outdoor Classics)',
                reality: 'Regular NHL games are played indoors, though humid spring arenas create "soft/slushy" ice that slows puck bounce, and the rare Stadium Series / Winter Classic games introduce sun glare and snow (~1% overall).',
                howAffected: 'Warm humid arenas create choppy late-period ice; outdoor showcase games alter visibility and puck glide.'
            }
        ]
    }
};
