export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function getCurrentSeason(date = new Date()) {
    const month = date.getMonth(); // 0 = Jan
    if (month >= 2 && month <= 4) {
        return {
            id: 'spring',
            label: 'Spring',
            cue: 'spring migration and nesting season',
            hashtag: '#SpringWildlife'
        };
    }
    if (month >= 5 && month <= 7) {
        return {
            id: 'summer',
            label: 'Summer',
            cue: 'peak summer foraging and breeding months',
            hashtag: '#SummerNature'
        };
    }
    if (month >= 8 && month <= 10) {
        return {
            id: 'fall',
            label: 'Fall',
            cue: 'autumn migration and winter-prep season',
            hashtag: '#FallWildlife'
        };
    }
    return {
        id: 'winter',
        label: 'Winter',
        cue: 'cold-weather shelter and foraging months',
        hashtag: '#WinterWildlife'
    };
}

export function toCamelHashtag(phrase = '') {
    const cleaned = phrase
        .replace(/[^a-zA-Z0-9\s]/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join('');
    return cleaned ? `#${cleaned}` : '#LocalWildlife';
}

export function formatDateDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

export async function copyToClipboard(text) {
    if (!text) return false;
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}