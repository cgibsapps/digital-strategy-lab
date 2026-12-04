import { escapeHtml } from '../utils/helpers.js';

export function renderThemeSelector(container, { filteredThemes, activeThemeId, searchQuery }) {
    if (filteredThemes.length === 0) {
        container.innerHTML = `
            <div class="empty-filter-state">
                <span>No themes matched <strong>"${escapeHtml(searchQuery)}"</strong> in this sector.</span>
                <button type="button" class="btn-ghost" data-action="reset-filters">Show All Themes</button>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredThemes.map(([key, item]) => `
        <button
            type="button"
            class="theme-btn"
            data-theme="${escapeHtml(key)}"
            aria-pressed="${activeThemeId === key ? 'true' : 'false'}"
        >${escapeHtml(item.title)}</button>
    `).join('');
}

export function renderPersonaSelector(container, { personas, activePersonaId }) {
    container.innerHTML = Object.entries(personas).map(([key, p]) => `
        <button
            type="button"
            class="persona-btn"
            data-persona="${escapeHtml(key)}"
            aria-pressed="${activePersonaId === key ? 'true' : 'false'}"
        >
            <span class="persona-btn-title">${escapeHtml(p.name)}</span>
            <span class="persona-btn-sub">${escapeHtml(p.subtitle)}</span>
        </button>
    `).join('');
}

export function renderChannelSelector(container, { channels, activeChannelId }) {
    container.innerHTML = channels.map(ch => `
        <button
            type="button"
            class="channel-btn"
            data-channel="${escapeHtml(ch.id)}"
            aria-pressed="${activeChannelId === ch.id ? 'true' : 'false'}"
        >${escapeHtml(ch.label)}</button>
    `).join('');
}