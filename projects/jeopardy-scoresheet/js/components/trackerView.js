/**
 * Synchronized 60 Clue Spreadsheet Tracker View (2 to 8 Players)
 */

import { escapeHtml } from './scoreboardStrip.js';
import { formatCurrency, getClueImpacts } from '../engine/scoringEngine.js';

const FILTERS = [
    { id: 'all', label: 'All 60 Clues' },
    { id: 'r1', label: 'Round 1' },
    { id: 'r2', label: 'Double Jeopardy' },
    { id: 'dd', label: 'Daily Doubles' },
    { id: 'stumpers', label: 'Triple Stumpers' },
    { id: 'unplayed', label: 'Unplayed' }
];

export function renderTrackerView(container, state) {
    if (!container) return;

    const filter = state.trackerFilter || 'all';
    const filtered = state.clues.filter(c => {
        if (filter === 'r1') return c.round === 1;
        if (filter === 'r2') return c.round === 2;
        if (filter === 'dd') return c.isDailyDouble;
        if (filter === 'stumpers') return c.tripleStumper;
        if (filter === 'unplayed') return !c.played;
        return true;
    });

    const pills = FILTERS.map(f => `
        <button type="button" class="filter-pill ${filter === f.id ? 'is-active' : ''}" data-action="set-tracker-filter" data-filter="${f.id}">
            ${f.label}
        </button>
    `).join('');

    const playerHeaders = state.players.map(p => `<th class="num">${escapeHtml(p.name)}</th>`).join('');
    const colCount = 6 + state.players.length;

    const rows = filtered.map(c => {
        const cat = (state.categories[c.round] && state.categories[c.round][c.catIndex]) || `Cat ${c.catIndex + 1}`;
        const impacts = getClueImpacts(c, state.rules, state.players.length);

        const cells = state.players.map((_, pIdx) => {
            if (c.isDailyDouble) {
                if (c.ddPlayerIndex === pIdx && c.played) {
                    const delta = impacts[pIdx];
                    const cls = delta > 0 ? 'is-correct' : (delta < 0 ? 'is-wrong' : 'is-neutral');
                    return `<td class="num"><button type="button" class="cell-chip ${cls}" data-action="open-clue" data-clue-id="${c.id}">DD ${formatCurrency(delta, { showPlus: true })}</button></td>`;
                }
                return `<td class="num"><span class="cell-muted">DD slot</span></td>`;
            }

            const resp = (c.responses && c.responses[pIdx]) || 0;
            const delta = impacts[pIdx];
            const cls = resp === 1 ? 'is-correct' : (resp === -1 ? 'is-wrong' : 'is-empty');
            const label = resp === 1
                ? formatCurrency(delta, { showPlus: true })
                : (resp === -1 ? (state.rules.deductIncorrect ? formatCurrency(delta) : 'Wrong ($0)') : '+ / -');

            return `
                <td class="num">
                    <button
                        type="button"
                        class="cell-chip ${cls}"
                        data-action="cycle-tracker-cell"
                        data-clue-id="${c.id}"
                        data-player-idx="${pIdx}"
                        title="Click to cycle: None, Correct, Incorrect"
                    >${label}</button>
                </td>
            `;
        }).join('');

        return `
            <tr class="${c.played ? 'is-played-row' : ''}">
                <td class="mono">${c.num}</td>
                <td><span class="round-tag is-r${c.round}">${c.round === 1 ? 'R1' : 'R2'}</span></td>
                <td>
                    <div>${escapeHtml(cat)}</div>
                    ${c.answer ? `<div class="tracker-answer-peek" title="Hover to reveal answer"><span>Hover for answer</span><em>${escapeHtml(c.answer)}</em></div>` : ''}
                </td>
                <td class="num mono">${formatCurrency(c.value)}</td>
                <td>
                    <button type="button" class="table-edit-btn" data-action="open-clue" data-clue-id="${c.id}">
                        ${c.isDailyDouble ? 'Daily Double' : (c.tripleStumper ? 'Stumper' : (c.played ? 'Edit' : 'Score'))}
                    </button>
                </td>
                ${cells}
                <td>
                    <input
                        type="text"
                        class="table-note-input"
                        value="${escapeHtml(c.note || '')}"
                        data-action="edit-clue-note"
                        data-clue-id="${c.id}"
                        placeholder="Add note..."
                        aria-label="Note for clue ${c.num}"
                    >
                </td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <div class="tracker-bar">
            <div class="filter-row" role="group" aria-label="Filter clues">${pills}</div>
            <span class="tracker-count">Showing ${filtered.length} of 60 clues. Click any player cell to cycle None, Correct, or Wrong.</span>
        </div>

        <div class="table-scroll">
            <table class="data-table tracker-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Rd</th>
                        <th>Category</th>
                        <th class="num">Value</th>
                        <th>Mode</th>
                        ${playerHeaders}
                        <th>Clue Note</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows || `<tr><td colspan="${colCount}" class="empty-cell">No clues match this filter yet.</td></tr>`}
                </tbody>
            </table>
        </div>
    `;
}
