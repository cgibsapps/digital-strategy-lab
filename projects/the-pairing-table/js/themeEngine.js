/**
 * Time-Aware Theme Engine — Gallery Day (06:00–18:59) & Listening Night (19:00–05:59)
 * Matches the inline pre-paint script in index.html so there is zero white flash at night.
 */

const STORAGE_KEY = 'pairing_table_theme_pref_v1';

export function getClockWindow(date = new Date()) {
    const h = date.getHours();
    const isDay = h >= 6 && h < 19;
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    // For hours 00:00–05:59, keep the same "night" window key as the previous evening
    let dayStamp = `${yyyy}-${mm}-${dd}`;
    if (h < 6) {
        const prev = new Date(date.getTime() - 86400000);
        dayStamp = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-${String(prev.getDate()).padStart(2, '0')}`;
    }
    return {
        theme: isDay ? 'day' : 'night',
        windowId: `${dayStamp}:${isDay ? 'day' : 'night'}`,
        hour: h
    };
}

export function resolveThemeState() {
    const clock = getClockWindow();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.windowId === clock.windowId && (parsed.theme === 'day' || parsed.theme === 'night')) {
                return {
                    theme: parsed.theme,
                    mode: 'manual',
                    clockTheme: clock.theme,
                    windowId: clock.windowId
                };
            }
        }
    } catch { /* ignore storage errors */ }

    return {
        theme: clock.theme,
        mode: 'auto',
        clockTheme: clock.theme,
        windowId: clock.windowId
    };
}

export function applyTheme(theme) {
    const clean = theme === 'night' ? 'night' : 'day';
    document.documentElement.setAttribute('data-theme', clean);
    document.documentElement.style.colorScheme = clean === 'night' ? 'dark' : 'light';
    return clean;
}

export function toggleManualTheme() {
    const current = resolveThemeState();
    const next = current.theme === 'day' ? 'night' : 'day';
    const clock = getClockWindow();

    if (next === clock.theme) {
        // Flipping back to what the clock naturally wants restores Auto mode
        try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
        applyTheme(next);
        return { theme: next, mode: 'auto', clockTheme: clock.theme };
    }

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            theme: next,
            windowId: clock.windowId
        }));
    } catch { /* ignore */ }

    applyTheme(next);
    return { theme: next, mode: 'manual', clockTheme: clock.theme };
}

export function resetToAutoTheme() {
    const clock = getClockWindow();
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    applyTheme(clock.theme);
    return { theme: clock.theme, mode: 'auto', clockTheme: clock.theme };
}

export function formatThemeButtonMeta(state) {
    const isNight = state.theme === 'night';
    const nextBoundary = isNight ? '6:00 AM' : '7:00 PM';
    return {
        icon: isNight ? '☾' : '☀',
        label: isNight ? 'Listening Night' : 'Gallery Day',
        subLabel: state.mode === 'auto' ? 'Auto · Local Clock' : `Manual until ${nextBoundary}`,
        isManual: state.mode === 'manual'
    };
}
