import { escapeHtml, getFallbackAvatarSvg } from '../utils/helpers.js';

let activeAudio = null;
let activeButton = null;

export function stopActiveAudio() {
    if (activeAudio) {
        activeAudio.pause();
        activeAudio = null;
    }
    if (activeButton) {
        activeButton.textContent = '▶';
        activeButton.classList.remove('is-playing');
        activeButton = null;
    }
}

export function renderArtistCards(container, { artists, lens, totalSeeds }) {
    stopActiveAudio();

    if (artists.length === 0) {
        container.innerHTML = `
            <div class="panel empty-filter-card">
                <p>No matched artists fit the <strong>Indie &amp; Unsigned Only</strong> filter for this taste profile.</p>
                <p style="margin-top:0.5rem;">Switch back to <strong>All Backing Tiers</strong> above to inspect every recommendation.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = artists.map(artist => {
        const avatarMarkup = artist.artwork
            ? `<img src="${escapeHtml(artist.artwork)}" alt="${escapeHtml(artist.name)}" class="artist-thumb" loading="lazy">`
            : `<div class="artist-thumb-fallback">${getFallbackAvatarSvg()}</div>`;

        const receiptsMarkup = artist.receipts.length > 0
            ? `<ul class="receipt-list">
                ${artist.receipts.map(r => `
                    <li><strong>${escapeHtml(r.title)}</strong> (${escapeHtml(r.date)}) — ${escapeHtml(r.labelText)}</li>
                `).join('')}
               </ul>`
            : `<p style="margin-top:0.4rem;">No official MusicBrainz release labels found.${artist.copyrightBackup ? ` iTunes copyright: ${escapeHtml(artist.copyrightBackup)}` : ''}</p>`;

        const tracksMarkup = artist.topTracks.length > 0
            ? artist.topTracks.map(t => `
                <li class="track-item">
                    <span class="track-name" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</span>
                    <div class="track-actions">
                        ${t.previewUrl ? `<button type="button" class="audio-preview-btn" data-preview-url="${escapeHtml(t.previewUrl)}" aria-label="Play 30-second preview of ${escapeHtml(t.title)}" title="Play 30s preview">&#9658;</button>` : ''}
                        <a href="${escapeHtml(t.bandcampUrl)}" target="_blank" rel="noopener" class="listen-link bandcamp">Bandcamp</a>
                        <a href="${escapeHtml(t.spotifyUrl)}" target="_blank" rel="noopener" class="listen-link">Spotify</a>
                        <a href="${escapeHtml(t.youtubeUrl)}" target="_blank" rel="noopener" class="listen-link">YT</a>
                        <a href="${escapeHtml(t.appleUrl)}" target="_blank" rel="noopener" class="listen-link">Apple</a>
                    </div>
                </li>
            `).join('')
            : `<li class="track-item"><span class="track-name">Top tracks unavailable for this artist.</span></li>`;

        return `
            <article class="artist-card ${lens === 'scout' && artist.scout.isBreakout ? 'breakout-highlight' : ''}">
                <div class="artist-header">
                    ${avatarMarkup}
                    <div class="artist-meta">
                        <h3>${escapeHtml(artist.name)}</h3>
                        <div class="artist-subline">
                            <span>${escapeHtml(artist.genre)}</span>
                            <span class="overlap-pill">Matched ${artist.overlapCount}/${totalSeeds} seed${totalSeeds > 1 ? 's' : ''}</span>
                        </div>
                    </div>
                </div>

                <div class="badges-row">
                    <span class="badge ${artist.badgeClass}">${escapeHtml(artist.backingTier)}</span>
                    <span class="badge badge-nicheness">Nicheness: ${artist.nichenessScore}/100 &bull; ${escapeHtml(artist.nichenessTier)}</span>
                </div>

                <details class="label-receipt-details">
                    <summary>Inspect Label Receipt: ${escapeHtml(artist.summaryLabel)}</summary>
                    ${receiptsMarkup}
                </details>

                <div class="scout-metrics ${artist.scout.isBreakout ? 'is-breakout' : ''}">
                    <p><strong>${escapeHtml(artist.scout.headline)}:</strong> ${escapeHtml(artist.scout.summary)}</p>
                    <div class="scout-stats-row">
                        <span>LB Listeners: ${artist.listenerCount.toLocaleString()}</span>
                        <span>Listens/Fan: ${escapeHtml(artist.scout.listensPerListener)}</span>
                    </div>
                </div>

                <div>
                    <div class="track-list-title">Top 5 Tracks &amp; Direct Listening</div>
                    <ul class="track-list">${tracksMarkup}</ul>
                </div>
            </article>
        `;
    }).join('');
}

export function handleAudioPreviewClick(buttonEl) {
    const url = buttonEl.dataset.previewUrl;
    if (!url) return;

    if (activeButton === buttonEl) {
        stopActiveAudio();
        return;
    }

    stopActiveAudio();
    activeAudio = new Audio(url);
    activeButton = buttonEl;
    buttonEl.textContent = '■';
    buttonEl.classList.add('is-playing');

    activeAudio.play().catch(() => stopActiveAudio());
    activeAudio.onended = () => stopActiveAudio();
}