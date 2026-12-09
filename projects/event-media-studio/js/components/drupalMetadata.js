import { escapeHtml, buildDrupalMediaBlock } from '../utils/helpers.js';

export function renderDrupalMetadata(container, state, heroContrast) {
    if (!container) return;

    const altLen = state.altText.trim().length;
    const altGood = altLen >= 25 && altLen <= 140;
    const blockText = buildDrupalMediaBlock(state, heroContrast);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="drupalMetaHeading" class="panel-title">3. Drupal Media Library Metadata &amp; Release Gate</h2>
            <button type="button" class="btn-primary" id="copyMediaMetaBtn">Copy Drupal Media Block</button>
        </div>

        <div class="meta-layout">
            <div>
                <div class="meta-two-col">
                    <div>
                        <label class="field-label" for="mFile">SEO-Safe Base Filename</label>
                        <input id="mFile" class="field-input" data-meta="filename" value="${escapeHtml(state.filename)}">
                    </div>
                    <div>
                        <label class="field-label" for="mCredit">Photo Credit / Source</label>
                        <input id="mCredit" class="field-input" data-meta="credit" value="${escapeHtml(state.credit)}">
                    </div>
                </div>

                <div class="meta-block">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <label class="field-label" for="mAlt">Descriptive WCAG Alt Text (Ideal: 25&ndash;140 chars)</label>
                        <span class="badge ${altGood ? 'badge-green' : 'badge-amber'}">${altLen} chars</span>
                    </div>
                    <textarea id="mAlt" class="field-textarea" rows="2" data-meta="altText">${escapeHtml(state.altText)}</textarea>
                </div>

                <div class="meta-block">
                    <label class="field-label" for="mCap">Public Caption</label>
                    <textarea id="mCap" class="field-textarea" rows="2" data-meta="caption">${escapeHtml(state.caption)}</textarea>
                </div>

                <label class="consent-box">
                    <input type="checkbox" id="consentCheck" ${state.consentVerified ? 'checked' : ''}>
                    <span><strong>Event Photo Release Verified:</strong> Featured students/speakers have approved campus media release on file.</span>
                </label>
            </div>

            <div>
                <span class="field-label">Copyable Drupal Media Upload Summary</span>
                <pre class="output-pre">${escapeHtml(blockText)}</pre>
            </div>
        </div>
    `;
}
