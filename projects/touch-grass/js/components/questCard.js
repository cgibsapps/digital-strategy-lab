import { escapeHtml, formatSeconds } from '../utils/helpers.js';

export function renderQuestCard(container, { quest, remainingSeconds, isRunning }) {
    if (!container || !quest) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="questHead" class="panel-title">2. Your Offline Side Quest</h2>
            <span class="badge badge-green">${quest.minutes} Minutes &bull; Screen-Free</span>
        </div>

        <div class="quest-layout">
            <div>
                <div class="quest-hero">
                    <p class="quest-eyebrow">Micro-Adventure &bull; ${escapeHtml(quest.weather.toUpperCase())} &bull; ${escapeHtml(quest.energy.toUpperCase())}</p>
                    <h3 class="quest-title">${escapeHtml(quest.title)}</h3>
                    <p class="quest-mission">${escapeHtml(quest.mission)}</p>
                    <p style="font-size:0.8rem;color:#86efac;margin:0.65rem 0 0;font-weight:600;">Offline Rule: ${escapeHtml(quest.bonusRule)}</p>
                </div>

                <div class="trivia-card">
                    <strong>Field Note / Trivia</strong>
                    <p>${escapeHtml(quest.trivia)}</p>
                </div>

                <div class="quest-actions">
                    <button type="button" class="btn-primary" id="copyQuestBtn">Copy Side-Quest Card</button>
                    <button type="button" class="btn-secondary" data-action="reroll-quest">Spin Another Quest</button>
                </div>
            </div>

            <div class="timer-box">
                <span class="field-label" style="margin-bottom:0;">Optional Break Timer</span>
                <div id="timerReadout" class="timer-readout">${formatSeconds(remainingSeconds)}</div>
                <div class="timer-btns">
                    <button type="button" class="btn-primary" data-action="toggle-timer">
                        ${isRunning ? 'Pause Timer' : 'Start Break Timer'}
                    </button>
                    <button type="button" class="btn-ghost" data-action="reset-timer">Reset</button>
                </div>
                <p style="font-size:0.74rem;color:var(--text-muted);margin:0.65rem 0 0;">
                    ${remainingSeconds === 0 ? 'Welcome back! Hope your brain feels fresher.' : 'Close your other tabs and step away.'}
                </p>
            </div>
        </div>
    `;
}
