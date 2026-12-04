import { escapeHtml } from '../utils/helpers.js';

export function initFilterBar(container, { categories, categoryCounts, onCategoryChange, onSearchChange, onReset }) {
    container.innerHTML = `
        <div class="filter-top-row">
            <div class="search-wrap">
                <label for="themeSearchInput" class="sr-only">Search themes, personas, or keywords</label>
                <input
                    type="search"
                    id="themeSearchInput"
                    class="search-input"
                    placeholder="Search themes, personas, or topics (e.g., AI, donors, farmers, Hill)..."
                    autocomplete="off"
                >
                <button
                    type="button"
                    id="clearSearchBtn"
                    class="search-clear-btn hidden"
                    aria-label="Clear search query"
                >&times;</button>
            </div>
            <div class="filter-meta" aria-live="polite">
                <span id="filterCount"></span>
                <button type="button" id="resetFiltersBtn" class="reset-link-btn hidden">Reset filters</button>
            </div>
        </div>
        <div class="category-pills" role="group" aria-label="Filter themes by sector">
            ${categories.map(cat => `
                <button
                    type="button"
                    class="cat-pill"
                    data-category="${escapeHtml(cat.id)}"
                    aria-pressed="false"
                >
                    ${escapeHtml(cat.label)}<span class="cat-count">(${categoryCounts[cat.id] || 0})</span>
                </button>
            `).join('')}
        </div>
    `;

    const searchInput = container.querySelector('#themeSearchInput');
    const clearSearchBtn = container.querySelector('#clearSearchBtn');
    const resetBtn = container.querySelector('#resetFiltersBtn');
    const pillsWrap = container.querySelector('.category-pills');

    searchInput.addEventListener('input', (e) => {
        onSearchChange(e.target.value);
    });

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        onSearchChange('');
        searchInput.focus();
    });

    resetBtn.addEventListener('click', () => {
        onReset();
        searchInput.focus();
    });

    pillsWrap.addEventListener('click', (e) => {
        const pill = e.target.closest('[data-category]');
        if (!pill) return;
        onCategoryChange(pill.dataset.category);
    });
}

export function updateFilterBar(container, { category, searchQuery, visibleCount, totalCount }) {
    const searchInput = container.querySelector('#themeSearchInput');
    const clearSearchBtn = container.querySelector('#clearSearchBtn');
    const resetBtn = container.querySelector('#resetFiltersBtn');
    const countEl = container.querySelector('#filterCount');

    if (searchInput.value !== searchQuery) {
        searchInput.value = searchQuery;
    }

    clearSearchBtn.classList.toggle('hidden', searchQuery.trim().length === 0);

    const hasActiveFilter = category !== 'all' || searchQuery.trim().length > 0;
    resetBtn.classList.toggle('hidden', !hasActiveFilter);

    countEl.innerHTML = `Showing <strong>${visibleCount}</strong> of ${totalCount} themes`;

    container.querySelectorAll('.cat-pill').forEach(pill => {
        pill.setAttribute('aria-pressed', pill.dataset.category === category ? 'true' : 'false');
    });
}