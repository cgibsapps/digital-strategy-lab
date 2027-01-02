/**
 * Export & Share Hub Modal (PDF, Print, Email, Gmail, Excel, CSV, PNG, Markdown, JSON, Share Link)
 */

import { escapeHtml } from './scoreboardStrip.js';
import {
    buildEmailPlainBody,
    buildGroupChatRecap,
    buildMarkdownRecap
} from '../engine/exportEngine.js';

export function renderExportModal(container, state, uiState) {
    if (!container) return;

    const activePreview = uiState.exportPreviewTab || 'email';
    let previewText = '';
    if (activePreview === 'email') previewText = buildEmailPlainBody(state);
    else if (activePreview === 'chat') previewText = buildGroupChatRecap(state);
    else previewText = buildMarkdownRecap(state);

    container.innerHTML = `
        <div class="export-modal-head">
            <div>
                <h2>Export &amp; Share Scoresheet</h2>
                <p class="panel-sub">Send tonight's recap by email, download a PDF or Excel workbook, grab a scoreboard image for the group chat, or share a live snapshot link.</p>
            </div>
            <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Export Hub">&times;</button>
        </div>

        <div class="export-grid">
            <section class="export-group">
                <h3>Email Recap</h3>
                <label class="field-group">
                    <span>Recipients (optional, comma separated)</span>
                    <input
                        type="text"
                        id="exportRecipientsInput"
                        class="field-input"
                        value="${escapeHtml(uiState.emailRecipients || '')}"
                        placeholder="friend1@example.com, friend2@example.com"
                    >
                </label>
                <div class="export-btn-row">
                    <button type="button" class="btn-primary btn-sm" data-action="export-mailto">Open in Mail App</button>
                    <button type="button" class="btn-outline btn-sm" data-action="export-gmail">Open in Gmail</button>
                    <button type="button" class="btn-outline btn-sm" data-action="copy-email-rich">Copy Formatted Table</button>
                    <button type="button" class="btn-outline btn-sm" data-action="copy-email-plain">Copy Plain Email</button>
                </div>
            </section>

            <section class="export-group">
                <h3>PDF &amp; Print</h3>
                <p class="export-desc">Download an instant 2 page PDF scorecard with standings, Final Jeopardy, Daily Doubles, and played clues, or launch the visual print layout.</p>
                <div class="export-btn-row">
                    <button type="button" class="btn-primary btn-sm" data-action="export-pdf-download">Download PDF (.pdf)</button>
                    <button type="button" class="btn-outline btn-sm" data-action="export-print-pdf">Print Visual Scorecard</button>
                </div>
            </section>

            <section class="export-group">
                <h3>Spreadsheets &amp; Data</h3>
                <p class="export-desc">Multi tab Excel workbook with live SUM formulas, spreadsheet CSV for Google Sheets, Markdown notes, or a full JSON backup to resume later.</p>
                <div class="export-btn-row">
                    <button type="button" class="btn-outline btn-sm" data-action="export-excel">Excel Workbook (.xls)</button>
                    <button type="button" class="btn-outline btn-sm" data-action="export-csv">Spreadsheet CSV (.csv)</button>
                    <button type="button" class="btn-outline btn-sm" data-action="export-markdown">Markdown (.md)</button>
                    <button type="button" class="btn-outline btn-sm" data-action="export-json">JSON Backup (.json)</button>
                </div>
            </section>

            <section class="export-group">
                <h3>Group Chat &amp; Shareable Link</h3>
                <p class="export-desc">Drop a podium card image straight into iMessage, copy a compact text block, or copy a link that opens this exact scoreboard on any phone.</p>
                <div class="export-btn-row">
                    <button type="button" class="btn-primary btn-sm" data-action="export-png">Download Podium Card (.png)</button>
                    <button type="button" class="btn-outline btn-sm" data-action="copy-chat-recap">Copy Group Text Recap</button>
                    <button type="button" class="btn-outline btn-sm" data-action="copy-share-link">Copy Snapshot Link</button>
                </div>
            </section>
        </div>

        <div class="export-preview-box">
            <div class="preview-tabs" role="tablist">
                <button type="button" class="preview-tab ${activePreview === 'email' ? 'is-active' : ''}" data-action="set-export-preview" data-tab="email">Email Preview</button>
                <button type="button" class="preview-tab ${activePreview === 'chat' ? 'is-active' : ''}" data-action="set-export-preview" data-tab="chat">Group Text Preview</button>
                <button type="button" class="preview-tab ${activePreview === 'md' ? 'is-active' : ''}" data-action="set-export-preview" data-tab="md">Markdown Preview</button>
            </div>
            <pre class="preview-code">${escapeHtml(previewText)}</pre>
        </div>
    `;
}
