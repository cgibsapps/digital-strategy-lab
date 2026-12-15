/**
 * TIER 1 ("I KNOW NOTHING") — THE TRAINING CONSTRUCT
 * An interactive, zero-jargon Matrix tutorial powered by today's real cached matchups.
 * Explains how odds, hidden house cuts, parlays, and trap longshots work — and lets
 * beginners run a Play-Money "Sweat Tonight" Simulator to feel real variance risk-free.
 */

import {
    evaluatePick,
    evaluateParlay,
    formatAmerican,
    formatMoney,
    formatPct,
    runSingleNightTrial
} from '../utils/mathEngine.js';
import { extractRankedUpsets, generateBalancedParlays } from '../utils/parlayBuilder.js';
import { escapeHtml } from '../utils/domHelpers.js';

function plainHoldLabel(hold) {
    if (hold <= 0.045) return { text: 'Low House Cut (Fair)', tone: 'is-good' };
    if (hold <= 0.065) return { text: 'Average House Cut', tone: 'is-warn' };
    return { text: 'High House Cut (Expensive)', tone: 'is-danger' };
}

function approxOutOfTen(prob) {
    const out10 = prob * 10;
    if (out10 >= 1) return `roughly ${out10.toFixed(1)} out of 10 times`;
    const oneIn = Math.max(1, Math.round(1 / Math.max(0.0005, prob)));
    return `roughly 1 out of every ${oneIn.toLocaleString('en-US')} times`;
}

export function renderNoviceTutorial(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const fakeStake = Number(state.noviceStake) || 10;
    const allUpsets = extractRankedUpsets(games, { stake: fakeStake, mode: 'cash', sortBy: 'balanced' });
    const cleanUpsets = allUpsets.filter(p => !p.isTrapLongshot && p.hold <= 0.07);
    const nonTrapGames = games.filter(g => {
        const s = g.odds.away >= g.odds.home ? 'away' : 'home';
        return !evaluatePick(g, s, { stake: fakeStake, mode: 'cash' }).isTrapLongshot;
    });

    // Lesson 1: Pick a real game for the live + / - odds translator
    const lesson1Games = (nonTrapGames.length ? nonTrapGames : games).slice(0, 12);
    const selectedL1Game = lesson1Games.find(g => g.id === state.noviceGameId) || lesson1Games[0];
    const l1Away = selectedL1Game ? evaluatePick(selectedL1Game, 'away', { stake: fakeStake, mode: 'cash' }) : null;
    const l1Home = selectedL1Game ? evaluatePick(selectedL1Game, 'home', { stake: fakeStake, mode: 'cash' }) : null;
    const l1Fav = (l1Away && l1Home) ? (l1Away.ml <= l1Home.ml ? l1Away : l1Home) : null;
    const l1Dog = (l1Away && l1Home) ? (l1Away.ml > l1Home.ml ? l1Away : l1Home) : null;

    // Lesson 3: Interactive 1-to-5 leg parlay clicker pool (top 6 distinct games)
    const clickerPool = [];
    const seenClickerGames = new Set();
    for (const p of cleanUpsets) {
        if (clickerPool.length >= 6) break;
        if (seenClickerGames.has(p.gameId)) continue;
        seenClickerGames.add(p.gameId);
        clickerPool.push(p);
    }

    let selectedLegIds = Array.isArray(state.noviceParlayLegIds) ? state.noviceParlayLegIds : [];
    selectedLegIds = selectedLegIds.filter(id => clickerPool.some(p => p.pickId === id));
    if (selectedLegIds.length === 0 && clickerPool.length >= 2) {
        selectedLegIds = clickerPool.slice(0, 2).map(p => p.pickId);
    }
    const chosenClickerLegs = clickerPool.filter(p => selectedLegIds.includes(p.pickId));
    const liveParlayEval = chosenClickerLegs.length > 0
        ? evaluateParlay(chosenClickerLegs, { stake: fakeStake, mode: 'cash' })
        : null;

    // Lesson 4: Clean underdog vs Giant Trap Blowout
    const realCleanExample = cleanUpsets.find(p => p.ml >= 180 && p.ml <= 450) || cleanUpsets[0] || allUpsets[0];
    const realTrapGame = games.find(g => {
        const s = g.odds.away >= g.odds.home ? 'away' : 'home';
        return evaluatePick(g, s, { stake: fakeStake, mode: 'cash' }).isTrapLongshot;
    });
    const trapExample = realTrapGame
        ? evaluatePick(realTrapGame, realTrapGame.odds.away >= realTrapGame.odds.home ? 'away' : 'home', { stake: fakeStake, mode: 'cash' })
        : evaluatePick({
            id: 'novice-trap-demo',
            sport: 'NCAAB',
            subLeague: 'NCAAB',
            isThreeWay: false,
            commenceTime: new Date().toISOString(),
            homeTeam: 'Heavy Favorite',
            awayTeam: '30-Point Underdog',
            odds: { home: -25000, away: 3000, draw: null },
            sharpOdds: null
        }, 'away', { stake: fakeStake, mode: 'cash' });

    // Lesson 5: Play-Money "Sweat Tonight" 10-Ticket Reality Simulator
    const simLegCount = Number(state.noviceSimLegs) || 3;
    const simStakePerTicket = Number(state.noviceSimStake) || 10;
    const simBatchRes = generateBalancedParlays(games, {
        stake: simStakePerTicket,
        mode: 'cash',
        legCount: simLegCount,
        batchSize: 10,
        balanceBeta: 1.0,
        maxSingleHold: 0.08,
        excludeTraps: true,
        crossSportOnly: true,
        includeStabilizers: true,
        maxBigDogs: 1,
        maxExposure: 4
    });
    const simTickets = simBatchRes.parlays;
    const simHistory = state.noviceSimHistory || {
        nights: 0,
        zeroNights: 0,
        profitNights: 0,
        totalStaked: 0,
        totalReturned: 0,
        lastTrial: null
    };

    const topFiveClean = cleanUpsets.slice(0, 5);

    rootEl.innerHTML = `
        <div class="construct-banner">
            <div>
                <p class="terminal-kicker">TRAINING_CONSTRUCT // LEVEL 01: I KNOW NOTHING ABOUT BETTING</p>
                <h2 class="section-title">How Sports Betting Works (and Why Winning Long-Term Is Hard)</h2>
                <p class="section-sub">
                    Zero jargon, zero real money. Every interactive example below runs on <strong>today&rsquo;s actual matchups</strong> so you can see how sportsbook pricing works, why parlays drain bankrolls, and what realistic variance feels like before you ever risk a dollar.
                </p>
            </div>
            <button type="button" class="matrix-btn is-primary" id="noviceGraduateTopBtn">
                [READY FOR MORE? SWITCH TO &ldquo;I KNOW SOME&rdquo; &rarr;]
            </button>
        </div>

        <!-- LESSON 01: DECODING + AND - ODDS -->
        <section class="lesson-card" aria-labelledby="lesson1Title">
            <div class="lesson-head">
                <span class="stage-num">LESSON 01 / 05</span>
                <h3 id="lesson1Title">What Do the &ldquo;+&rdquo; and &ldquo;&minus;&rdquo; Numbers Actually Mean?</h3>
            </div>
            <p class="lesson-intro">
                American odds look cryptic, but they only tell you two things: <strong>who is expected to win</strong> and <strong>how much you profit if you&rsquo;re right</strong>. Pick any game from today&rsquo;s slate and toggle a pretend bet amount:
            </p>

            <div class="control-row-compact" style="margin-bottom:0.9rem;">
                <div class="control-block is-wide">
                    <label class="control-label" for="noviceGameSelect">PICK ONE OF TODAY&rsquo;S REAL GAMES</label>
                    <select id="noviceGameSelect" class="matrix-select">
                        ${lesson1Games.map(g => `
                            <option value="${escapeHtml(g.id)}" ${selectedL1Game && g.id === selectedL1Game.id ? 'selected' : ''}>
                                [${escapeHtml(g.subLeague)}] ${escapeHtml(g.awayTeam)} @ ${escapeHtml(g.homeTeam)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="control-block">
                    <span class="control-label">PRETEND BET AMOUNT</span>
                    <div class="pill-group">
                        ${[1, 10, 100].map(amt => `
                            <button type="button" class="matrix-pill ${fakeStake === amt ? 'is-active' : ''}" data-novice-stake="${amt}">$${amt}</button>
                        `).join('')}
                    </div>
                </div>
            </div>

            ${(l1Fav && l1Dog) ? `
                <div class="lesson-two-col">
                    <div class="plain-odds-box is-fav">
                        <span class="plain-role">THE FAVORITE (MINUS SIGN &ldquo;&minus;&rdquo;)</span>
                        <h4>${escapeHtml(l1Fav.teamName)} <span class="is-cyan">${formatAmerican(l1Fav.ml)}</span></h4>
                        <p>
                            A <strong>minus sign</strong> means this team is expected to win. If you bet <strong>${formatMoney(fakeStake)}</strong> and they win, you profit <strong>${formatMoney(fakeStake * (l1Fav.dec - 1))}</strong> (getting <strong>${formatMoney(fakeStake * l1Fav.dec)}</strong> back total).
                        </p>
                        <p class="plain-odds-meta">
                            Real chance to win: <strong class="is-good">${formatPct(l1Fav.trueProb, 1)}</strong> (${approxOutOfTen(l1Fav.trueProb)}).
                        </p>
                    </div>

                    <div class="plain-odds-box is-dog">
                        <span class="plain-role">THE UNDERDOG (PLUS SIGN &ldquo;+&rdquo;)</span>
                        <h4>${escapeHtml(l1Dog.teamName)} <span class="is-good">${formatAmerican(l1Dog.ml)}</span></h4>
                        <p>
                            A <strong>plus sign</strong> means this team is the underdog. If you bet <strong>${formatMoney(fakeStake)}</strong> and they pull off the upset, you profit <strong>${formatMoney(fakeStake * (l1Dog.dec - 1))}</strong> (getting <strong>${formatMoney(fakeStake * l1Dog.dec)}</strong> back total).
                        </p>
                        <p class="plain-odds-meta">
                            Real chance to win: <strong class="is-warn">${formatPct(l1Dog.trueProb, 1)}</strong> (${approxOutOfTen(l1Dog.trueProb)}).
                        </p>
                    </div>
                </div>
            ` : ''}
        </section>

        <!-- LESSON 02: WHY GOING 50/50 LOSES MONEY -->
        <section class="lesson-card" aria-labelledby="lesson2Title">
            <div class="lesson-head">
                <span class="stage-num">LESSON 02 / 05</span>
                <h3 id="lesson2Title">Why Even Guessing 50% Right Still Loses Money (The Hidden House Cut)</h3>
            </div>
            <p class="lesson-intro">
                If you flip a fair coin with a friend for $10, winning 50 out of 100 flips leaves you dead even ($0). Sportsbooks don&rsquo;t offer fair coin flips—they price a 50/50 matchup at <code>-110</code> on both sides.
            </p>

            <div class="coinflip-demo-grid">
                <div class="coinflip-box">
                    <span class="metric-lbl">IMPLIED PROBABILITIES ADDED TOGETHER</span>
                    <strong class="metric-val is-warn">52.38% + 52.38% = 104.76%</strong>
                    <p>Because both sides add up to <strong>4.76% over 100%</strong>, the sportsbook collects a built-in <strong>4.55% House Cut</strong> (&ldquo;vig&rdquo;) on every dollar wagered—no matter who wins.</p>
                </div>

                <div class="coinflip-box">
                    <span class="metric-lbl">100 COIN-FLIP BETS AT $10 EACH (50 WINS / 50 LOSSES)</span>
                    <strong class="metric-val is-danger">Net Result: &minus;$45.45</strong>
                    <p>Your 50 wins pay <strong>+$454.55</strong> in profit, while your 50 losses cost <strong>&minus;$500.00</strong>. You must win <strong>52.4%</strong> of coin-flip bets just to break even.</p>
                </div>

                <div class="coinflip-box">
                    <span class="metric-lbl">WHY THIS ENGINE MEASURES HOUSE CUT FIRST</span>
                    <strong class="metric-val is-good">Lower Cut = Fighting Chance</strong>
                    <p>On ${selectedL1Game ? `<strong>${escapeHtml(selectedL1Game.awayTeam)} @ ${escapeHtml(selectedL1Game.homeTeam)}</strong>` : 'a live game'}, FanDuel&rsquo;s current house cut is <strong class="${l1Dog ? plainHoldLabel(l1Dog.hold).tone : 'is-good'}">${l1Dog ? formatPct(l1Dog.hold) : '4.0%'}</strong>. Avoiding 7%&ndash;10% high-cut games stops you from spotting the house a massive head start.</p>
                </div>
            </div>
        </section>

        <!-- LESSON 03: WHY PARLAYS ARE THE SPORTSBOOK'S FAVORITE PRODUCT -->
        <section class="lesson-card" aria-labelledby="lesson3Title">
            <div class="lesson-head">
                <span class="stage-num">LESSON 03 / 05</span>
                <h3 id="lesson3Title">Why Parlays Are So Hard to Win (Click 1 to 5 Games Below)</h3>
            </div>
            <p class="lesson-intro">
                A <strong>parlay</strong> bundles multiple games onto one ticket. Every single pick must win—if 4 out of 5 hit and 1 misses, the ticket pays <strong>$0</strong>. Click games below and watch what happens to your <strong>Real Chance to Win</strong> versus the <strong>Sportsbook&rsquo;s House Cut</strong>:
            </p>

            <div class="clicker-games-grid">
                ${clickerPool.map(p => {
                    const isPicked = selectedLegIds.includes(p.pickId);
                    return `
                        <button type="button" class="clicker-leg-btn ${isPicked ? 'is-selected' : ''}" data-novice-leg="${escapeHtml(p.pickId)}">
                            <span class="clicker-check">${isPicked ? '[✓ IN PARLAY]' : '[+ ADD GAME]'}</span>
                            <strong>${escapeHtml(p.teamName)} (${formatAmerican(p.ml)})</strong>
                            <span class="clicker-sub">[${escapeHtml(p.subLeague)}] Real chance: ${formatPct(p.trueProb, 1)} &bull; Cut: ${formatPct(p.hold, 1)}</span>
                        </button>
                    `;
                }).join('')}
            </div>

            ${liveParlayEval ? `
                <div class="parlay-meters-panel">
                    <div class="meter-row">
                        <div class="meter-labels">
                            <span>YOUR REAL CHANCE TO WIN ALL ${liveParlayEval.legCount} GAME${liveParlayEval.legCount === 1 ? '' : 'S'}</span>
                            <strong class="${liveParlayEval.trueProb >= 0.15 ? 'is-good' : (liveParlayEval.trueProb >= 0.03 ? 'is-warn' : 'is-danger')}">
                                ${formatPct(liveParlayEval.trueProb)} (${approxOutOfTen(liveParlayEval.trueProb)})
                            </strong>
                        </div>
                        <div class="meter-track">
                            <div class="meter-fill is-prob" style="width:${Math.max(1.5, Math.min(100, liveParlayEval.trueProb * 100)).toFixed(1)}%"></div>
                        </div>
                    </div>

                    <div class="meter-row">
                        <div class="meter-labels">
                            <span>SPORTSBOOK&rsquo;S COMPOUNDED HOUSE CUT (MULTIPLIES EVERY LEG)</span>
                            <strong class="${liveParlayEval.combinedHold <= 0.10 ? 'is-good' : (liveParlayEval.combinedHold <= 0.16 ? 'is-warn' : 'is-danger')}">
                                ${formatPct(liveParlayEval.combinedHold)} built-in disadvantage
                            </strong>
                        </div>
                        <div class="meter-track">
                            <div class="meter-fill is-vig" style="width:${Math.min(100, liveParlayEval.combinedHold * 300).toFixed(1)}%"></div>
                        </div>
                    </div>

                    <div class="meter-summary-strip">
                        <span>Pretend $${fakeStake} bet pays: <strong class="is-cyan">${formatMoney(liveParlayEval.payout)}</strong> (${formatAmerican(liveParlayEval.americanOdds)})</span>
                        <span>Takeaway: <strong>${liveParlayEval.legCount <= 2
                            ? '2-leg parlays keep the house cut under ~10% and stay genuinely hit-able.'
                            : (liveParlayEval.legCount === 3
                                ? '3-leg parlays hit a sweet spot of bigger payout vs. ~12% house cut—but still miss 90%+ of the time.'
                                : `${liveParlayEval.legCount}-leg parlays stack ~${(liveParlayEval.combinedHold * 100).toFixed(0)}% house cut and miss ${(100 - liveParlayEval.trueProb * 100).toFixed(1)}% of the time. Fun for tiny stakes, brutal for serious bankrolls.`)}</strong></span>
                    </div>
                </div>
            ` : '<p class="intel-muted">&gt; Click 1 to 5 games above to see the math react live.</p>'}
        </section>

        <!-- LESSON 04: THE BIG PAYOUT TRAP -->
        <section class="lesson-card" aria-labelledby="lesson4Title">
            <div class="lesson-head">
                <span class="stage-num">LESSON 04 / 05</span>
                <h3 id="lesson4Title">The &ldquo;Big Payout Trap&rdquo;: Why +3000 Blowouts Are Worse Than They Look</h3>
            </div>
            <p class="lesson-intro">
                Sportsbooks know casual bettors love turning $10 into $300. Because of a documented quirk called <strong>favorite-longshot bias</strong>, books hide far more profit margin inside massive longshots than inside competitive underdogs.
            </p>

            ${realCleanExample ? `
                <div class="lesson-two-col">
                    <div class="plain-odds-box is-good-box">
                        <span class="plain-role is-good">SMART COMPETITIVE UPSET</span>
                        <h4>${escapeHtml(realCleanExample.teamName)} (${formatAmerican(realCleanExample.ml)})</h4>
                        <p><strong>Real chance to win:</strong> ${formatPct(realCleanExample.trueProb)} (${approxOutOfTen(realCleanExample.trueProb)}).</p>
                        <p><strong>Expected value on $100 of Bonus Bets:</strong> <strong class="is-good">${formatMoney(realCleanExample.bonusConversion * 100)}</strong> — genuine value because the price closely matches reality.</p>
                    </div>

                    <div class="plain-odds-box is-trap-box">
                        <span class="plain-role is-danger">FLASHY LONGSHOT TRAP (AUTO-BLOCKED)</span>
                        <h4>${escapeHtml(trapExample.teamName)} (${formatAmerican(trapExample.ml)})</h4>
                        <p><strong>Simple math illusion:</strong> Looks like ${formatPct(trapExample.propProb)} chance to win. <strong>Real Power-Devig chance:</strong> only <strong class="is-danger">${formatPct(trapExample.fdPowerProb)}</strong>!</p>
                        <p><strong>Real expected value on $100 of Bonus Bets:</strong> only <strong class="is-danger">${formatMoney(trapExample.bonusConversion * 100)}</strong> — flashy payout, terrible real odds.</p>
                    </div>
                </div>
            ` : ''}
        </section>

        <!-- LESSON 05: PLAY-MONEY "SWEAT TONIGHT" REALITY SIMULATOR -->
        <section class="lesson-card is-highlight-lesson" aria-labelledby="lesson5Title">
            <div class="lesson-head">
                <span class="stage-num">LESSON 05 / 05</span>
                <h3 id="lesson5Title">Play-Money &ldquo;Sweat Tonight&rdquo; Reality Simulator</h3>
            </div>
            <p class="lesson-intro">
                Here are <strong>10 mathematically optimized ${simLegCount}-leg parlays</strong> built from today&rsquo;s real games using <strong>$${simStakePerTicket * 10} in fake play money</strong> ($${simStakePerTicket} per ticket). Click <strong>[RUN TONIGHT&rsquo;S GAMES]</strong> over and over to feel what real sports variance looks like—even when you pick smartly.
            </p>

            <div class="control-row-compact" style="margin-bottom:0.9rem;">
                <div class="control-block">
                    <span class="control-label">TICKET SIZE TO SIMULATE</span>
                    <div class="pill-group">
                        ${[2, 3, 4].map(k => `
                            <button type="button" class="matrix-pill ${simLegCount === k ? 'is-active' : ''}" data-novice-sim-legs="${k}">${k}-Leg Parlays</button>
                        `).join('')}
                    </div>
                </div>
                <div class="pill-group">
                    <button type="button" class="matrix-btn is-primary" id="runSingleNightBtn" ${simTickets.length ? '' : 'disabled'}>
                        [RUN TONIGHT&rsquo;S GAMES ($${simStakePerTicket * simTickets.length} PLAY MONEY)]
                    </button>
                    <button type="button" class="matrix-btn is-sm" id="runTenNightsBtn" ${simTickets.length ? '' : 'disabled'}>
                        [FAST-FORWARD 10 NIGHTS]
                    </button>
                    ${simHistory.nights > 0 ? '<button type="button" class="matrix-btn is-sm is-ghost" id="resetSimHistoryBtn">[RESET LEDGER]</button>' : ''}
                </div>
            </div>

            ${simHistory.nights > 0 ? `
                <div class="sim-kpi-grid" style="margin-bottom:0.9rem;">
                    <div class="sim-kpi">
                        <span class="sim-lbl">SIMULATED NIGHTS</span>
                        <strong>${simHistory.nights}</strong>
                        <small>${simHistory.zeroNights} nights ended at $0 (${((simHistory.zeroNights / simHistory.nights) * 100).toFixed(0)}%)</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">PROFITABLE NIGHTS</span>
                        <strong class="is-cyan">${simHistory.profitNights} / ${simHistory.nights}</strong>
                        <small>${((simHistory.profitNights / simHistory.nights) * 100).toFixed(0)}% beat stake</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">TOTAL FAKE BET</span>
                        <strong>${formatMoney(simHistory.totalStaked)}</strong>
                        <small>10 tickets / night</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">TOTAL FAKE WON</span>
                        <strong class="is-good">${formatMoney(simHistory.totalReturned)}</strong>
                        <small>Return: ${simHistory.totalStaked > 0 ? formatPct(simHistory.totalReturned / simHistory.totalStaked, 1) : '0%'}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">RUNNING NET P/L</span>
                        <strong class="${(simHistory.totalReturned - simHistory.totalStaked) >= 0 ? 'is-good' : 'is-danger'}">
                            ${(simHistory.totalReturned - simHistory.totalStaked) >= 0 ? '+' : '-'}${formatMoney(Math.abs(simHistory.totalReturned - simHistory.totalStaked))}
                        </strong>
                        <small>Real cash lost: $0.00</small>
                    </div>
                </div>
            ` : ''}

            ${simHistory.lastTrial ? `
                <div class="trial-result-box">
                    <div class="trial-result-head">
                        <span>&gt; LATEST SIMULATED NIGHT RESULT:</span>
                        <strong class="${simHistory.lastTrial.netProfit >= 0 ? 'is-good' : 'is-danger'}">
                            ${simHistory.lastTrial.wins} of ${simHistory.lastTrial.ticketResults.length} tickets cashed &bull; Returned ${formatMoney(simHistory.lastTrial.totalReturned)} on ${formatMoney(simHistory.lastTrial.totalStaked)} (${simHistory.lastTrial.netProfit >= 0 ? '+' : '-'}${formatMoney(Math.abs(simHistory.lastTrial.netProfit))})
                        </strong>
                    </div>
                    <div class="trial-ticket-grid">
                        ${simHistory.lastTrial.ticketResults.map(t => `
                            <div class="trial-ticket-pill ${t.won ? 'is-hit' : 'is-miss'}">
                                <div class="trial-t-top">
                                    <strong>Ticket #${t.index} (${formatAmerican(t.americanOdds)})</strong>
                                    <span class="${t.won ? 'is-good' : 'is-danger'}">${t.won ? `WIN +${formatMoney(t.returned)}` : 'MISS ($0)'}</span>
                                </div>
                                <div class="trial-t-legs">
                                    ${t.legOutcomes.map(lo => `<span class="${lo.won ? 'is-good' : 'is-danger'}">${lo.won ? '✓' : '✗'} ${escapeHtml(lo.teamName)}</span>`).join(' · ')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : `
                <div class="empty-state" style="padding:1.2rem;">
                    <p>&gt; Click <strong>[RUN TONIGHT&rsquo;S GAMES]</strong> above to simulate all 10 tickets using today&rsquo;s actual probabilities (shared games are resolved together so correlation is 100% realistic).</p>
                </div>
            `}
        </section>

        <!-- STARTER STRIP: TODAY'S 5 CLEANEST UPSETS IN PLAIN ENGLISH -->
        <section class="lesson-card" aria-labelledby="starterStripTitle">
            <div class="lesson-head">
                <span class="stage-num">LIVE SLATE PREVIEW</span>
                <h3 id="starterStripTitle">Today&rsquo;s 5 Cleanest Upsets (Translated Into Plain English)</h3>
            </div>

            <div class="novice-starter-grid">
                ${topFiveClean.map((p, idx) => {
                    const hl = plainHoldLabel(p.hold);
                    return `
                        <article class="plain-odds-box">
                            <div class="card-top-bar" style="margin-bottom:0.4rem;">
                                <span class="rank-badge">#${idx + 1}</span>
                                <span class="sport-badge">${escapeHtml(p.subLeague)}</span>
                                <span class="kickoff-time">${escapeHtml(p.kickoffLabel)}</span>
                            </div>
                            <h4 style="margin:0 0 0.25rem;">${escapeHtml(p.teamName)} <span class="is-good">${formatAmerican(p.ml)}</span></h4>
                            <p class="pick-matchup-sub" style="margin-bottom:0.5rem;">${escapeHtml(p.matchup)}</p>
                            <p style="margin:0 0 0.3rem;"><strong>Real chance to win:</strong> ${formatPct(p.trueProb, 1)} (${approxOutOfTen(p.trueProb)})</p>
                            <p style="margin:0 0 0.3rem;"><strong>If you bet $10:</strong> Profit <strong class="is-cyan">${formatMoney(10 * (p.dec - 1))}</strong> if they upset</p>
                            <p style="margin:0;"><strong>Sportsbook Cut:</strong> <span class="${hl.tone}">${formatPct(p.hold)} — ${hl.text}</span></p>
                        </article>
                    `;
                }).join('')}
            </div>

            <div class="construct-footer-cta">
                <p>Comfortable with odds, house cuts, and parlays? Step up to <strong>&ldquo;I Know Some&rdquo;</strong> to scan the full board and build guided tickets with 3 easy presets.</p>
                <button type="button" class="matrix-btn is-primary" id="noviceGraduateBottomBtn">
                    [GRADUATE TO &ldquo;I KNOW SOME&rdquo; VIEW &rarr;]
                </button>
            </div>
        </section>
    `;

    // Wire Lesson 1 controls
    rootEl.querySelector('#noviceGameSelect')?.addEventListener('change', (e) => {
        callbacks.onUpdateNovice({ noviceGameId: e.target.value });
    });
    rootEl.querySelectorAll('[data-novice-stake]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onUpdateNovice({ noviceStake: Number(btn.dataset.noviceStake) });
        });
    });

    // Wire Lesson 3 parlay clicker
    rootEl.querySelectorAll('[data-novice-leg]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.noviceLeg;
            const cur = new Set(selectedLegIds);
            if (cur.has(id)) {
                if (cur.size > 1) cur.delete(id);
            } else if (cur.size < 5) {
                cur.add(id);
            }
            callbacks.onUpdateNovice({ noviceParlayLegIds: Array.from(cur) });
        });
    });

    // Wire Lesson 5 simulator
    rootEl.querySelectorAll('[data-novice-sim-legs]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onUpdateNovice({
                noviceSimLegs: Number(btn.dataset.noviceSimLegs),
                noviceSimHistory: { nights: 0, zeroNights: 0, profitNights: 0, totalStaked: 0, totalReturned: 0, lastTrial: null }
            });
        });
    });

    function runNights(count) {
        if (!simTickets.length) return;
        const h = { ...simHistory };
        let last = h.lastTrial;
        for (let i = 0; i < count; i++) {
            const trial = runSingleNightTrial(simTickets, simStakePerTicket);
            h.nights += 1;
            if (trial.totalReturned <= 0) h.zeroNights += 1;
            if (trial.netProfit > 0) h.profitNights += 1;
            h.totalStaked += trial.totalStaked;
            h.totalReturned += trial.totalReturned;
            last = trial;
        }
        h.lastTrial = last;
        callbacks.onUpdateNovice({ noviceSimHistory: h });
    }

    rootEl.querySelector('#runSingleNightBtn')?.addEventListener('click', () => runNights(1));
    rootEl.querySelector('#runTenNightsBtn')?.addEventListener('click', () => runNights(10));
    rootEl.querySelector('#resetSimHistoryBtn')?.addEventListener('click', () => {
        callbacks.onUpdateNovice({
            noviceSimHistory: { nights: 0, zeroNights: 0, profitNights: 0, totalStaked: 0, totalReturned: 0, lastTrial: null }
        });
    });

    // Wire Graduation buttons
    const graduate = () => callbacks.onGraduateToCasual();
    rootEl.querySelector('#noviceGraduateTopBtn')?.addEventListener('click', graduate);
    rootEl.querySelector('#noviceGraduateBottomBtn')?.addEventListener('click', graduate);
}
