import { RR_PRESETS } from '../data/presetsData.js';
import { escapeHtml, auditNonpartisanTone, generateAllChannels } from '../utils/kitGenerator.js';

export function renderKitInputs(container, state) {
    if (!container) return;
    const tone = auditNonpartisanTone(state);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="rrInHead" class="panel-title">1. Enter One Verified Finding &amp; Primary Receipt</h2>
            <span class="badge badge-blue">Updates All 4 Team Drafts Live</span>
        </div>

        <div class="preset-row" role="group" aria-label="Sample watchdog presets">
            ${RR_PRESETS.map(p => `
                <button type="button" class="chip-btn" data-preset="${escapeHtml(p.id)}" aria-pressed="${state.presetId === p.id ? 'true' : 'false'}">${escapeHtml(p.label)}</button>
            `).join('')}
        </div>

        <div class="rr-form-grid">
            <div>
                <label class="field-label" for="rrHeadline">Plain-English Headline</label>
                <input id="rrHeadline" class="field-input" value="${escapeHtml(state.headline)}">
            </div>
            <div>
                <label class="field-label" for="rrStatus">Current Legal / Research Status</label>
                <input id="rrStatus" class="field-input" value="${escapeHtml(state.status)}">
            </div>
            <div>
                <label class="field-label" for="rrFinding">Core Verified Finding (1–2 Sentences)</label>
                <textarea id="rrFinding" rows="3" class="field-textarea">${escapeHtml(state.finding)}</textarea>
            </div>
            <div>
                <label class="field-label" for="rrWhy">Why It Matters to Everyday Citizens</label>
                <textarea id="rrWhy" rows="3" class="field-textarea">${escapeHtml(state.whyItMatters)}</textarea>
            </div>
            <div style="grid-column: 1 / -1;">
                <label class="field-label" for="rrReceipt">Primary Source Receipt (Exact Document, Filing, Date, or Page)</label>
                <input id="rrReceipt" class="field-input" value="${escapeHtml(state.receipt)}">
            </div>
        </div>

        <div id="toneBannerBox" class="tone-banner ${tone.isClean ? 'clean' : 'warn'}" role="status">
            ${renderToneInner(tone)}
        </div>
    `;
}

export function renderToneInner(tone) {
    if (tone.isClean) {
        return `<strong>✓ Fact-First Tone Check Passed:</strong> Copy stays factual, nonpartisan, and anchored to a named primary-source receipt.`;
    }
    const parts = [];
    if (tone.hits.length) {
        parts.push(`Charged term(s) flagged: ${tone.hits.map(h => `"${escapeHtml(h.word)}" → try ${escapeHtml(h.suggestion)}`).join('; ')}.`);
    }
    if (tone.missingReceipt) {
        parts.push('Missing primary source receipt — add the exact document or filing date before publishing.');
    }
    return `<strong>⚠ Fact-First Tone Check:</strong> ${parts.join(' ')}`;
}

export function renderKitOutputs(container, state) {
    if (!container) return;
    const channels = generateAllChannels(state);
    const tabs = [
        { id: 'web', label: 'Web Explainer' },
        { id: 'video', label: '60-Sec Video Script' },
        { id: 'social', label: 'Social Thread' },
        { id: 'email', label: 'Rapid-Response Email' }
    ];

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="rrOutHead" class="panel-title">2. Synchronized 4-Channel Team Launch Pack</h2>
            <button type="button" class="btn-primary" id="copyFullPackBtn">Copy Full 4-Channel Launch Pack</button>
        </div>

        <div class="channel-tabs" role="tablist" aria-label="Channel drafts">
            ${tabs.map(t => `
                <button type="button" class="chip-btn" role="tab" data-tab="${t.id}" aria-pressed="${state.activeTab === t.id ? 'true' : 'false'}">${t.label}</button>
            `).join('')}
        </div>

        <div class="draft-box">
            <pre class="draft-pre">${escapeHtml(channels[state.activeTab] || channels.web)}</pre>
        </div>
    `;
}
