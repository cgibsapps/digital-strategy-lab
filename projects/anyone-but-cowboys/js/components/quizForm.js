import { QUIZ_FIELDS } from '../data/nfl31Teams.js';
import { escapeHtml } from '../utils/nflMatcher.js';

export function renderQuizForm(container, { state, location }) {
    if (!container) return;

    const makeSelect = (key, fieldKey, label) => `
        <div>
            <label class="field-label" for="q_${key}">${escapeHtml(label)}</label>
            <select id="q_${key}" class="field-select" data-qfield="${key}">
                ${QUIZ_FIELDS[fieldKey].map(opt => `
                    <option value="${escapeHtml(opt.id)}" ${state[key] === opt.id ? 'selected' : ''}>${escapeHtml(opt.label)}</option>
                `).join('')}
            </select>
        </div>
    `;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="quizHead" class="panel-title">1. Your 10-Factor Personality, Proximity &amp; Quirks Profile</h2>
            <button type="button" class="btn-ghost" data-action="randomize-nfl">Randomize My Quirks</button>
        </div>

        <div class="quiz-grid">
            <div class="zip-row">
                <div>
                    <label class="field-label" for="q_zip">1. Your U.S. ZIP</label>
                    <input id="q_zip" class="field-input" maxlength="5" inputmode="numeric" data-qfield="zip" value="${escapeHtml(state.zip)}" placeholder="e.g. 20001">
                </div>
                ${makeSelect('proximity', 'proximity', 'Proximity Rule')}
            </div>

            ${makeSelect('winning', 'winning', '2. Winning Appetite')}
            ${makeSelect('personality', 'personality', '3. Fan Personality Archetype')}
            ${makeSelect('hobby', 'hobby', '4. Free-Time Hobbies')}
            ${makeSelect('color1', 'color', '5A. #1 Favorite Jersey Palette')}
            ${makeSelect('color2', 'color', '5B. #2 Backup Jersey Palette')}
            ${makeSelect('era', 'era', '6. Age / Generational Era Vibe')}
            ${makeSelect('animal', 'animal', '7. Favorite Animal / Mascot Vibe')}
            ${makeSelect('weather', 'weather', '8. Game-Day Weather Tolerance')}
            ${makeSelect('food', 'food', '9. Tailgate Food Loyalty')}
            ${makeSelect('twoMin', 'twoMin', '10. 2-Minute Warning Nerves')}
        </div>

        ${location.isTexas ? `
            <div class="texas-alert" role="alert">
                <strong>Texas Drift Alert (ZIP ${escapeHtml(location.zip)}):</strong> Nice try! Even from Dallas/Texas, this engine permanently blocks the Cowboys&mdash;consider the Houston Texans, New Orleans Saints, or Kansas City Chiefs instead!
            </div>
        ` : ''}
    `;
}
