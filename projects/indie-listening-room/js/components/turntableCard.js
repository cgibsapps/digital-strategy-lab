import { escapeHtml, buildPlatformLinks } from '../utils/helpers.js';

export function renderTurntableCard(container, { pick, preview, isLoadingPreview, isPlaying, weirdOnly }) {
    if (!container || !pick) return;

    const links = buildPlatformLinks(pick, preview?.appleUrl || '');
    const artworkHtml = preview?.artwork
        ? `<img src="${escapeHtml(preview.artwork)}" alt="${escapeHtml(pick.artist)} album artwork">`
        : `
            <div class="sleeve-fallback-vinyl" aria-hidden="true"></div>
            <div style="font-size:0.86rem;font-weight:800;">${escapeHtml(pick.artist)}</div>
            <div style="font-size:0.74rem;color:#93c5fd;margin-top:0.2rem;">${escapeHtml(pick.album)}</div>
        `;

    let previewBtnHtml = `<button type="button" class="btn-secondary" disabled>Loading 30s Preview...</button>`;
    if (!isLoadingPreview) {
        if (preview?.previewUrl) {
            previewBtnHtml = `
                <button type="button" class="btn-primary" data-action="toggle-audio" aria-pressed="${isPlaying ? 'true' : 'false'}">
                    ${isPlaying ? 'Pause Preview ❚❚' : 'Play 30s Preview ▶'}
                </button>
            `;
        } else {
            previewBtnHtml = `<span class="badge badge-slate">Direct stream links below</span>`;
        }
    }

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="turntableHead" class="panel-title">2. Now Spinning &mdash; Staff Pick Card</h2>
            <span class="badge ${weirdOnly || pick.weird ? 'badge-amber' : 'badge-green'}">
                ${weirdOnly || pick.weird ? 'Left-Field Crate Pick' : 'Independent Staff Pick'}
            </span>
        </div>

        <div class="record-layout">
            <div class="sleeve-box">
                ${artworkHtml}
            </div>

            <div>
                <p class="record-eyebrow">${escapeHtml(pick.genre)} &bull; ${pick.year}</p>
                <h3 class="record-title">${escapeHtml(pick.artist)} &mdash; <em>${escapeHtml(pick.album)}</em></h3>
                <p class="record-meta">Label: ${escapeHtml(pick.label)}</p>

                <div class="liner-notes-card">
                    <div class="liner-notes-tag">Handwritten Liner Notes</div>
                    <p>${escapeHtml(pick.linerNotes)}</p>
                </div>

                <div class="preview-strip">
                    <div>
                        <div class="track-name">Key Track: &ldquo;${escapeHtml(preview?.trackTitle || pick.keyTrack)}&rdquo;</div>
                        <div class="track-status">${isLoadingPreview ? 'Checking /api/music for live audio snippet...' : escapeHtml(preview?.source || 'Ready')}</div>
                    </div>
                    ${previewBtnHtml}
                </div>

                <div class="listen-links" aria-label="External listening platforms">
                    <a class="ext-link bandcamp" href="${links.bandcamp}" target="_blank" rel="noopener">Support on Bandcamp &#8599;</a>
                    <a class="ext-link" href="${links.spotify}" target="_blank" rel="noopener">Spotify &#8599;</a>
                    <a class="ext-link" href="${links.apple}" target="_blank" rel="noopener">Apple Music &#8599;</a>
                    <a class="ext-link" href="${links.youtube}" target="_blank" rel="noopener">YouTube &#8599;</a>
                </div>

                <div class="room-actions">
                    <button type="button" class="btn-primary" id="copyStaffPickBtn">Copy Staff-Pick Card</button>
                    <button type="button" class="btn-secondary" data-action="next-record">Pull Another Record</button>
                </div>
            </div>
        </div>
    `;
}
