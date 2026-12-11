import { CORPORATE_SAMPLES } from '../data/jargonDictionary.js';
import { escapeHtml } from '../utils/translatorEngine.js';

export function renderJargonInput(container, state) {
    if (!container) return;

    const sampleBtns = CORPORATE_SAMPLES.map(s => `
        <button type="button" class="chip-btn" data-sample="${escapeHtml(s.id)}" aria-pressed="${state.sampleId === s.id ? 'true' : 'false'}">${escapeHtml(s.label)}</button>
    `).join('');

    const dials = [
        { id: 'polite', cls: 'lvl-polite', label: '1. Boardroom Polite' },
        { id: 'real', cls: 'lvl-real', label: '2. What They Actually Mean' },
        { id: 'blunt', cls: 'lvl-blunt', label: '3. Blunt Coworker in Slack' }
    ];

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="jargonInHead" class="panel-title">1. Paste Corporate Speak</h2>
            <button type="button" class="btn-secondary" data-action="peak-corporate">Generate Peak Corporate Speak</button>
        </div>

        <div class="preset-row" role="group" aria-label="Sample corporate messages">
            ${sampleBtns}
        </div>

        <label class="field-label" for="jargonTextarea">Original Message</label>
        <textarea id="jargonTextarea" class="field-textarea" rows="5" placeholder="Paste any buzzword-heavy work email here...">${escapeHtml(state.text)}</textarea>

        <div class="dial-box">
            <span class="field-label" style="margin-bottom:0;">Honesty Dial Setting</span>
            <div class="dial-pills" role="group" aria-label="Honesty dial level">
                ${dials.map(d => `
                    <button type="button" class="dial-btn ${d.cls}" data-dial="${d.id}" aria-pressed="${state.dial === d.id ? 'true' : 'false'}">${d.label}</button>
                `).join('')}
            </div>
        </div>
    `;
}
