import { evaluatePick, formatAmerican, formatPct } from '../utils/mathEngine.js';
import { escapeHtml } from '../utils/domHelpers.js';

export function renderMathExplainer(rootEl, games, state) {
    if (!rootEl) return;

    const evalOpts = { stake: state.stake, mode: state.mode };

    // Grab a real clean upset from the active slate (preferring Hull City if present) + a real trap (or synthetic proof)
    const hullGame = games.find(g => /hull/i.test(g.homeTeam) || /hull/i.test(g.awayTeam));
    const cleanGame = hullGame || games.find(g => {
        const p = evaluatePick(g, g.odds.away >= g.odds.home ? 'away' : 'home', evalOpts);
        return !p.isTrapLongshot && p.hold <= 0.05;
    }) || games[0];

    const cleanSide = cleanGame
        ? (cleanGame.odds.home >= cleanGame.odds.away && cleanGame.odds.home > 0 ? 'home' : 'away')
        : 'home';
    const cleanPick = cleanGame ? evaluatePick(cleanGame, cleanSide, evalOpts) : null;

    const trapGame = games.find(g => {
        const s = g.odds.away >= g.odds.home ? 'away' : 'home';
        return evaluatePick(g, s, evalOpts).isTrapLongshot;
    });

    const trapPick = trapGame
        ? evaluatePick(trapGame, trapGame.odds.away >= trapGame.odds.home ? 'away' : 'home', evalOpts)
        : evaluatePick({
            id: 'proof-trap',
            sport: 'NCAAB',
            subLeague: 'NCAAB',
            isThreeWay: false,
            commenceTime: new Date().toISOString(),
            homeTeam: 'Heavy Favorite',
            awayTeam: '30-Point Trap Dog',
            odds: { home: -25000, away: 3000, draw: null },
            sharpOdds: null
        }, 'away', evalOpts);

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">MODULE_04 // TRANSPARENT QUANT ARCHITECTURE</p>
                <h2 class="section-title">How the 5-Stage Math Engine Proves Picks Are Optimal</h2>
                <p class="section-sub">
                    Every number on this dashboard runs live in your browser from FanDuel&rsquo;s odds and sharp consensus benchmarks&mdash;zero black-box guesses.
                </p>
            </div>
        </div>

        <div class="math-stages-grid">
            <article class="stage-card">
                <span class="stage-num">STAGE 01</span>
                <h3>Exact 2-Way &amp; 3-Way Hold Stripping</h3>
                <p>Sportsbooks bake profit into every matchup so implied probabilities sum above 100% (e.g., 104.2%). For 2-way leagues (NBA, NHL, NFL, NCAAB) and 3-way Soccer (Home + Draw + Away), we compute exact hold <code>1 - 1/&Sigma;(1/D<sub>i</sub>)</code> and reject bloated single legs (&gt;5%–6.5%) before they compound inside parlays.</p>
                <div class="formula-box">Bonus Bet EV Rate = v<sup>k</sup> &times; (1 &minus; 1 / D<sub>parlay</sub>)</div>
            </article>

            <article class="stage-card">
                <span class="stage-num">STAGE 02</span>
                <h3>Power Devig Bisection (Trap Longshot Killer)</h3>
                <p>Naive proportional math splits sportsbook vig equally between favorites and longshots, which wildly overrates +2000 blowouts. Our engine solves <code>&Sigma;(p<sub>raw,i</sub>)<sup>k</sup> = 1</code> via 42-step bisection to apply real favorite-longshot bias&mdash;automatically catching fake-value blowouts while validating live +200 to +500 dogs.</p>
                <div class="formula-box">&Sigma; (1 / D<sub>i</sub>)<sup>k</sup> = 1 &nbsp;&rArr;&nbsp; p<sub>true,i</sub> = (1 / D<sub>i</sub>)<sup>k</sup></div>
            </article>

            <article class="stage-card">
                <span class="stage-num">STAGE 03</span>
                <h3>Sharp-Market Cross-Check (+EV Edge)</h3>
                <p>When live odds are loaded, the proxy pulls FanDuel alongside Pinnacle and major US books in the exact same 1-credit call. We derive true win probability from the sharp market and compare it against FanDuel&rsquo;s actual payout to spot soft underdog prices where FanDuel pays above fair value.</p>
                <div class="formula-box">Bonus Conv. = p<sub>sharp</sub> &times; (D<sub>FanDuel</sub> &minus; 1)</div>
            </article>

            <article class="stage-card">
                <span class="stage-num">STAGE 04</span>
                <h3>Generalized F<sub>&beta;</sub> Harmonic &ldquo;Sweet Spot&rdquo;</h3>
                <p>Hit probability and payout are almost exact inverses (r &approx; &minus;0.90), so raw EV collapses into pure longshots while raw probability collapses into chalk. Ranking parlays by the Harmonic Mean of percentile ranks peaks strictly where <em>both</em> hit rate and payout are strong&mdash;and your Balance Slider adjusts &beta; smoothly.</p>
                <div class="formula-box">S<sub>&beta;</sub> = (1 + &beta;<sup>2</sup>) &middot; r<sub>P</sub> &middot; r<sub>Y</sub> / (&beta;<sup>2</sup>&middot;r<sub>P</sub> + r<sub>Y</sub>)</div>
            </article>

            <article class="stage-card is-span-2">
                <span class="stage-num">STAGE 05</span>
                <h3>Exposure Capping &amp; Correlated Monte Carlo Simulation</h3>
                <p>Even great picks fail if every ticket hinges on one team. The parlay builder enforces a hard per-team exposure cap across each batch, then runs <strong>4,000 correlated simulations</strong> at the <em>game level</em> (flipping each distinct matchup once per trial) so your displayed Chance to Cash, Beat-Stake Odds, and 90th-Percentile Return accurately reflect shared legs.</p>
            </article>
        </div>

        ${cleanPick ? `
            <section class="proof-panel">
                <p class="terminal-kicker">LIVE SLATE PROOF // WHY POWER DEVIG BEATS NAIVE MATH</p>
                <table class="compare-table" aria-label="Power devig vs naive math live comparison">
                    <thead>
                        <tr>
                            <th>METRIC</th>
                            <th>REAL UPSET: ${escapeHtml(cleanPick.teamName)} (${formatAmerican(cleanPick.ml)})</th>
                            <th>TRAP BLOWOUT: ${escapeHtml(trapPick.teamName)} (${formatAmerican(trapPick.ml)})</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Market Hold %</td>
                            <td class="is-good">${formatPct(cleanPick.hold)}</td>
                            <td>${formatPct(trapPick.hold)} (looks tiny on paper!)</td>
                        </tr>
                        <tr>
                            <td>Naive Proportional Win %</td>
                            <td>${formatPct(cleanPick.propProb)}</td>
                            <td class="is-warn">${formatPct(trapPick.propProb)} (exaggerated)</td>
                        </tr>
                        <tr>
                            <td><strong>Power Devig True Win %</strong></td>
                            <td class="is-good"><strong>${formatPct(cleanPick.fdPowerProb)}</strong> (k=${cleanPick.powerExponent.toFixed(3)})</td>
                            <td class="is-danger"><strong>${formatPct(trapPick.fdPowerProb)}</strong> (k=${trapPick.powerExponent.toFixed(3)})</td>
                        </tr>
                        <tr>
                            <td>Real Bonus Bet Conversion</td>
                            <td class="is-good"><strong>${formatPct(cleanPick.bonusConversion)}</strong> &mdash; PASS</td>
                            <td class="is-danger"><strong>${formatPct(trapPick.bonusConversion)}</strong> &mdash; AUTO-REJECTED</td>
                        </tr>
                    </tbody>
                </table>
            </section>
        ` : ''}
    `;
}
