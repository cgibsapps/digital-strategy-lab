/**
 * MODULE 05: PREDICTION SCORECARD & PERSONAL CALIBRATION LOG
 * Pre-seeded with your 4 falsifiable 2027 baseline predictions from your
 * Macro Watchlist & Catalyst Log. Lets you log new macro calls, grade outcomes,
 * record lessons learned, sync to Cloudflare MACRO_KV + localStorage, and export JSON.
 */

import { escapeHtml, triggerDownload } from '../utils/domHelpers.js';
import { autoJargon } from '../utils/jargonTooltips.js';

export function renderScorecardView(rootEl, state, callbacks) {
    if (!rootEl) return;

    const items = state.predictions || [];
    const total = items.length;
    const hitCount = items.filter(p => p.status === 'hit').length;
    const missCount = items.filter(p => p.status === 'miss').length;
    const pendingCount = items.filter(p => p.status === 'pending').length;
    const graded = hitCount + missCount;
    const hitRate = graded > 0 ? Math.round((hitCount / graded) * 100) : null;

    rootEl.innerHTML = `
        <div class="module-hero-card">
            <div>
                <p class="terminal-kicker">MODULE_05 // PREDICTION SCORECARD &amp; JUDGMENT CALIBRATION</p>
                <h2 class="section-title">Keep Honest Score on Your Macro Calls</h2>
                <p class="section-sub">
                    Hedge funds improve by logging specific, testable calls BEFORE they happen and grading them honestly 6–12 months later. Pre-loaded with your 4 late-2026 baseline calls, saved to ${state.scorecardKvConfigured ? '<strong>Cloudflare MACRO_KV + Local Storage</strong>' : '<strong>Browser Local Storage</strong> (bind MACRO_KV for cross-device sync)'}.
                </p>
            </div>
            <div class="hero-quick-actions">
                <button type="button" class="matrix-btn is-sm is-ghost" id="exportScorecardBtn">[EXPORT JSON BACKUP]</button>
            </div>
        </div>

        <div class="scorecard-kpi-strip">
            <div class="skpi"><span>TOTAL LOGGED CALLS</span><strong>${total}</strong></div>
            <div class="skpi"><span>OPEN / PENDING</span><strong class="is-cyan">${pendingCount}</strong></div>
            <div class="skpi"><span>CORRECT CALLS</span><strong class="is-good">${hitCount}</strong></div>
            <div class="skpi"><span>MISSED CALLS</span><strong class="is-danger">${missCount}</strong></div>
            <div class="skpi"><span>CALIBRATION HIT RATE</span><strong>${hitRate !== null ? hitRate + '%' : 'Awaiting 2027 Grading'}</strong></div>
        </div>

        <!-- ADD NEW PREDICTION FORM -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; LOG A NEW TESTABLE MACRO OR TICKER PREDICTION</h3>
            <form id="newPredictionForm" class="pred-form-grid">
                <div>
                    <label class="control-label" for="predSectorInput">SECTOR / THEME</label>
                    <input type="text" id="predSectorInput" class="matrix-input" placeholder="e.g., Grid Hardware, Nuclear Fuel" required>
                </div>
                <div>
                    <label class="control-label" for="predTickerInput">KEY TICKER(S)</label>
                    <input type="text" id="predTickerInput" class="matrix-input" placeholder="e.g., GEV / POWL" required>
                </div>
                <div>
                    <label class="control-label" for="predCheckDate">CHECK-IN DATE</label>
                    <input type="date" id="predCheckDate" class="matrix-input" value="2027-06-30" required>
                </div>
                <div class="pred-wide">
                    <label class="control-label" for="predCallInput">SPECIFIC, TESTABLE PREDICTION (WHAT HAS TO HAPPEN?)</label>
                    <input type="text" id="predCallInput" class="matrix-input" placeholder="e.g., Centrus Energy announces DOE centrifuge expansion award above $500M by Q2 2027." required>
                </div>
                <div class="pred-wide">
                    <label class="control-label" for="predLogicInput">WHY YOU BELIEVE IT + YOUR KILL SWITCH</label>
                    <input type="text" id="predLogicInput" class="matrix-input" placeholder="e.g., Russian uranium ban deadline forces U.S. domestic HALEU funding. Kill switch: DOE delays funding past 2027." required>
                </div>
                <div>
                    <button type="submit" class="matrix-btn is-primary">[+ LOG PREDICTION]</button>
                </div>
            </form>
        </section>

        <!-- PREDICTION CARDS -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; ACTIVE &amp; GRADED PREDICTIONS</h3>
            <div class="pred-list">
                ${items.map(p => `
                    <article class="pred-card is-status-${escapeHtml(p.status)}">
                        <div class="card-top-bar">
                            <span class="step-pill">${escapeHtml(p.sector)}</span>
                            <span class="meta-chip">${escapeHtml(p.ticker)}</span>
                            <span class="meta-chip">Logged: ${escapeHtml(p.dateLogged)} &bull; Check-In: ${escapeHtml(p.checkInDate)}</span>
                            <span class="status-chip ${p.status === 'hit' ? 'is-good' : (p.status === 'miss' ? 'is-danger' : 'is-cyan')}">
                                ${p.status === 'hit' ? 'CALLED IT ✓' : (p.status === 'miss' ? 'MISSED ✗' : 'PENDING')}
                            </span>
                        </div>

                        <h4>${autoJargon(p.call)}</h4>
                        <p class="pred-logic"><strong>Reasoning / Catalyst:</strong> ${autoJargon(p.logic)}</p>

                        ${p.lesson ? `<p class="pred-lesson"><strong>Lesson Recorded:</strong> ${escapeHtml(p.lesson)}</p>` : ''}

                        <div class="pred-actions">
                            <button type="button" class="matrix-btn is-xs ${p.status === 'hit' ? 'is-primary' : ''}" data-grade-id="${escapeHtml(p.id)}" data-grade-val="hit">[MARK HIT ✓]</button>
                            <button type="button" class="matrix-btn is-xs ${p.status === 'miss' ? 'is-danger' : ''}" data-grade-id="${escapeHtml(p.id)}" data-grade-val="miss">[MARK MISS ✗]</button>
                            <button type="button" class="matrix-btn is-xs is-ghost" data-grade-id="${escapeHtml(p.id)}" data-grade-val="pending">[RESET PENDING]</button>
                            <button type="button" class="matrix-btn is-xs is-ghost" data-note-id="${escapeHtml(p.id)}">[ADD LESSON]</button>
                            <button type="button" class="matrix-btn is-xs is-danger-ghost" data-del-id="${escapeHtml(p.id)}">[DELETE]</button>
                        </div>
                    </article>
                `).join('')}
            </div>
        </section>
    `;

    rootEl.querySelector('#newPredictionForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const sector = rootEl.querySelector('#predSectorInput')?.value.trim();
        const ticker = rootEl.querySelector('#predTickerInput')?.value.trim().toUpperCase();
        const checkInDate = rootEl.querySelector('#predCheckDate')?.value;
        const call = rootEl.querySelector('#predCallInput')?.value.trim();
        const logic = rootEl.querySelector('#predLogicInput')?.value.trim();
        if (!sector || !call) return;

        callbacks.onAddPrediction({
            id: `pred-${Date.now()}`,
            dateLogged: new Date().toISOString().slice(0, 10),
            sector,
            ticker: ticker || 'MACRO',
            call,
            logic: logic || '',
            checkInDate: checkInDate || '2027-12-15',
            status: 'pending',
            outcome: '',
            lesson: ''
        });
    });

    rootEl.querySelectorAll('[data-grade-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onUpdatePrediction(btn.dataset.gradeId, { status: btn.dataset.gradeVal });
        });
    });

    rootEl.querySelectorAll('[data-note-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.noteId;
            const cur = items.find(x => x.id === id);
            const txt = window.prompt('What did this prediction teach you? (Saved to your scorecard)', cur?.lesson || '');
            if (txt !== null) {
                callbacks.onUpdatePrediction(id, { lesson: txt.trim() });
            }
        });
    });

    rootEl.querySelectorAll('[data-del-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onDeletePrediction(btn.dataset.delId);
        });
    });

    rootEl.querySelector('#exportScorecardBtn')?.addEventListener('click', () => {
        const day = new Date().toISOString().slice(0, 10);
        triggerDownload(`macro-prediction-scorecard-${day}.json`, JSON.stringify(items, null, 2));
    });
}
