/**
 * The 168 Lab — Shared Client-Side Week Store
 * Persists your 168-hour week across all modules via localStorage + cross-tab storage events.
 */
export const STORAGE_KEY = 'the_168_lab_week_v1';
export const SUITE_CTX_KEY = 'cgibsonlab_suite_ctx_the-168-lab_v1';

export const DAYS = [
    { id: 0, short: 'Mon', full: 'Monday', ics: 'MO', jsDay: 1 },
    { id: 1, short: 'Tue', full: 'Tuesday', ics: 'TU', jsDay: 2 },
    { id: 2, short: 'Wed', full: 'Wednesday', ics: 'WE', jsDay: 3 },
    { id: 3, short: 'Thu', full: 'Thursday', ics: 'TH', jsDay: 4 },
    { id: 4, short: 'Fri', full: 'Friday', ics: 'FR', jsDay: 5 },
    { id: 5, short: 'Sat', full: 'Saturday', ics: 'SA', jsDay: 6 },
    { id: 6, short: 'Sun', full: 'Sunday', ics: 'SU', jsDay: 0 }
];

export const CATEGORIES = {
    work:       { label: 'Work & Focus',          color: '#334E68', bg: '#E8EEF4', short: 'Work' },
    admin:      { label: 'Commute & Life Admin',  color: '#78716C', bg: '#F1EFEA', short: 'Admin' },
    commitment: { label: 'Commitments & Social',  color: '#B84A39', bg: '#FBEAE7', short: 'Commitments' },
    screen:     { label: 'Passive Screen Time',   color: '#C27D28', bg: '#FBF1E3', short: 'Screen Time' },
    analog:     { label: 'Intentional Analog',    color: '#2F6F5E', bg: '#E7F2EE', short: 'Analog' }
};

function mkId(prefix = 'blk') {
    return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function buildPreset(presetId = 'screen-leaking') {
    if (presetId === 'over-packed') {
        return {
            presetId: 'over-packed',
            sleepHoursPerNight: 6.5,
            blocks: [
                // 52h work
                ...[0, 1, 2, 3, 4].map(d => ({
                    id: `op_w_${d}`, title: 'Core Workday + Overflow', category: 'work',
                    day: d, startHour: 8.5, duration: 9.5, joy: 3, consequence: 5, coreWork: true
                })),
                { id: 'op_w_sat', title: 'Saturday Catch-Up Inbox & Deck', category: 'work', day: 5, startHour: 9, duration: 4.5, joy: 1, consequence: 3, coreWork: false },
                // Commute & Admin (10h)
                ...[0, 1, 2, 3, 4].map(d => ({
                    id: `op_adm_${d}`, title: 'Commute + Errands', category: 'admin',
                    day: d, startHour: 7.5, duration: 1, joy: 2, consequence: 4, coreWork: false
                })),
                { id: 'op_adm_sun', title: 'Groceries, Laundry & House Reset', category: 'admin', day: 6, startHour: 10, duration: 4, joy: 2, consequence: 5, coreWork: false },
                // Commitments (24h — mix of high joy & zombies!)
                { id: 'op_c1', title: 'Volunteer Committee Zoom', category: 'commitment', day: 0, startHour: 19, duration: 2, joy: 1, consequence: 2, coreWork: false },
                { id: 'op_c2', title: 'Networking Coffee & Slack Group', category: 'commitment', day: 1, startHour: 18.5, duration: 2.5, joy: 2, consequence: 2, coreWork: false },
                { id: 'op_c3', title: 'Rec League Game Night', category: 'commitment', day: 2, startHour: 18.5, duration: 2.5, joy: 5, consequence: 2, coreWork: false },
                { id: 'op_c4', title: 'Optional Industry Panel & Mixer', category: 'commitment', day: 3, startHour: 18.5, duration: 3, joy: 2, consequence: 1, coreWork: false },
                { id: 'op_c5', title: 'Dinner Out With Close Friends', category: 'commitment', day: 4, startHour: 19, duration: 3, joy: 5, consequence: 3, coreWork: false },
                { id: 'op_c6', title: 'Obligation Brunch Across Town', category: 'commitment', day: 5, startHour: 14, duration: 3.5, joy: 2, consequence: 2, coreWork: false },
                { id: 'op_c7', title: 'Side Consulting Check-In', category: 'commitment', day: 6, startHour: 15, duration: 3, joy: 2, consequence: 3, coreWork: false },
                { id: 'op_c8', title: 'HOA / Neighborhood Board Threads', category: 'commitment', day: 6, startHour: 18.5, duration: 2, joy: 1, consequence: 1, coreWork: false },
                // Late night stress scroll (9h)
                ...[0, 1, 2, 3, 4, 5].map(d => ({
                    id: `op_scr_${d}`, title: 'Revenge Bedtime Scrolling', category: 'screen',
                    day: d, startHour: 22, duration: 1.5, joy: 1, consequence: 1, trigger: 'late-night'
                })),
                // Small analog
                { id: 'op_an1', title: 'Morning Coffee Walk', category: 'analog', day: 6, startHour: 8.5, duration: 1, joy: 5, consequence: 1 }
            ]
        };
    }

    if (presetId === 'under-scheduled') {
        return {
            presetId: 'under-scheduled',
            sleepHoursPerNight: 8.0,
            blocks: [
                ...[0, 1, 2, 3].map(d => ({
                    id: `us_w_${d}`, title: 'Work Shift / Remote Hours', category: 'work',
                    day: d, startHour: 9, duration: 7.5, joy: 3, consequence: 5, coreWork: true
                })),
                { id: 'us_w_4', title: 'Light Friday Wrap-Up', category: 'work', day: 4, startHour: 9, duration: 4, joy: 3, consequence: 5, coreWork: true },
                { id: 'us_adm1', title: 'Grocery Run & Tidying', category: 'admin', day: 5, startHour: 11, duration: 2.5, joy: 2, consequence: 4 },
                { id: 'us_adm2', title: 'Bills & Laundry', category: 'admin', day: 6, startHour: 14, duration: 2, joy: 2, consequence: 4 },
                { id: 'us_c1', title: 'Family Call', category: 'commitment', day: 6, startHour: 17, duration: 1.5, joy: 4, consequence: 4 },
                { id: 'us_c2', title: 'Catch-Up Coffee', category: 'commitment', day: 2, startHour: 18, duration: 1.5, joy: 4, consequence: 2 },
                { id: 'us_s1', title: 'Evening YouTube & Phone Drift', category: 'screen', day: 0, startHour: 20, duration: 2, joy: 2, consequence: 1, trigger: 'post-work' },
                { id: 'us_s2', title: 'Evening Streaming Drift', category: 'screen', day: 2, startHour: 20.5, duration: 2, joy: 2, consequence: 1, trigger: 'couch' },
                { id: 'us_s3', title: 'Weekend Morning Phone Scroll', category: 'screen', day: 5, startHour: 9, duration: 1.5, joy: 1, consequence: 1, trigger: 'morning-bed' },
                { id: 'us_s4', title: 'Sunday Afternoon Feeds', category: 'screen', day: 6, startHour: 11, duration: 2, joy: 1, consequence: 1, trigger: 'couch' },
                { id: 'us_a1', title: 'Long Neighborhood Walk', category: 'analog', day: 4, startHour: 16.5, duration: 1.5, joy: 5, consequence: 1 }
            ]
        };
    }

    if (presetId === 'goldilocks') {
        return {
            presetId: 'goldilocks',
            sleepHoursPerNight: 8.0,
            blocks: [
                ...[0, 1, 2, 3, 4].map(d => ({
                    id: `gl_w_${d}`, title: 'Focused Workday', category: 'work',
                    day: d, startHour: 9, duration: 8, joy: 4, consequence: 5, coreWork: true
                })),
                { id: 'gl_adm1', title: 'Batched Wednesday Errands', category: 'admin', day: 2, startHour: 17.5, duration: 1.5, joy: 3, consequence: 4 },
                { id: 'gl_adm2', title: 'Sunday House & Meal Reset', category: 'admin', day: 6, startHour: 16, duration: 2.5, joy: 3, consequence: 5 },
                { id: 'gl_c1', title: 'Pickup Sports / Run Club', category: 'commitment', day: 1, startHour: 18, duration: 2, joy: 5, consequence: 2 },
                { id: 'gl_c2', title: 'Dinner With Friends', category: 'commitment', day: 4, startHour: 19, duration: 3, joy: 5, consequence: 3 },
                { id: 'gl_c3', title: 'Family / Partner Check-In', category: 'commitment', day: 6, startHour: 19, duration: 2, joy: 5, consequence: 4 },
                { id: 'gl_a1', title: 'Morning Coffee + Paperback', category: 'analog', day: 0, startHour: 7.5, duration: 1, joy: 5, consequence: 1 },
                { id: 'gl_a2', title: 'Cook New Recipe From Scratch', category: 'analog', day: 3, startHour: 18.5, duration: 2, joy: 5, consequence: 1 },
                { id: 'gl_a3', title: 'Saturday Market + Park Walk', category: 'analog', day: 5, startHour: 9.5, duration: 3, joy: 5, consequence: 1 },
                { id: 'gl_a4', title: 'Museum / Sketchbook Afternoon', category: 'analog', day: 5, startHour: 14, duration: 2.5, joy: 5, consequence: 1 },
                { id: 'gl_a5', title: 'Sunday Long Walk + Music', category: 'analog', day: 6, startHour: 10, duration: 2.5, joy: 5, consequence: 1 },
                { id: 'gl_s1', title: 'Intentional Movie Night', category: 'screen', day: 0, startHour: 20, duration: 2.5, joy: 4, consequence: 1, trigger: 'couch' },
                { id: 'gl_s2', title: 'Favorite Show Episode', category: 'screen', day: 3, startHour: 20.5, duration: 1.5, joy: 4, consequence: 1, trigger: 'couch' },
                { id: 'gl_s3', title: 'Weekend Sports Watch', category: 'screen', day: 6, startHour: 13, duration: 2.5, joy: 4, consequence: 1, trigger: 'couch' }
            ]
        };
    }

    // Default: Screen-Leaking Weekday Drift
    return {
        presetId: 'screen-leaking',
        sleepHoursPerNight: 7.5,
        blocks: [
            ...[0, 1, 2, 3, 4].map(d => ({
                id: `sl_w_${d}`, title: 'Workday', category: 'work',
                day: d, startHour: 9, duration: 8.5, joy: 3, consequence: 5, coreWork: true
            })),
            { id: 'sl_adm1', title: 'Weekday Groceries & Pickups', category: 'admin', day: 1, startHour: 17.5, duration: 1.5, joy: 2, consequence: 4 },
            { id: 'sl_adm2', title: 'Laundry & Life Admin', category: 'admin', day: 6, startHour: 11, duration: 3, joy: 2, consequence: 5 },
            { id: 'sl_c1', title: 'Trivia Night / Friend Hang', category: 'commitment', day: 2, startHour: 19, duration: 2.5, joy: 5, consequence: 2 },
            { id: 'sl_c2', title: 'Obligation Committee Call', category: 'commitment', day: 3, startHour: 18, duration: 1.5, joy: 1, consequence: 2 },
            { id: 'sl_c3', title: 'Friday Happy Hour / Dinner', category: 'commitment', day: 4, startHour: 18.5, duration: 2.5, joy: 4, consequence: 2 },
            { id: 'sl_c4', title: 'Saturday Errand + Visit', category: 'commitment', day: 5, startHour: 14, duration: 3, joy: 3, consequence: 3 },
            // Heavy Screen Drift (21 hrs across recognizable windows!)
            { id: 'sl_s1', title: 'Post-Work Decompression Scroll', category: 'screen', day: 0, startHour: 18, duration: 2.5, joy: 2, consequence: 1, trigger: 'post-work' },
            { id: 'sl_s2', title: 'Late-Night Shorts & Rabbit Hole', category: 'screen', day: 0, startHour: 21, duration: 1.5, joy: 1, consequence: 1, trigger: 'late-night' },
            { id: 'sl_s3', title: 'Couch Second-Screen TV + Phone', category: 'screen', day: 1, startHour: 19.5, duration: 3, joy: 2, consequence: 1, trigger: 'couch' },
            { id: 'sl_s4', title: 'Late-Night Phone Scroll', category: 'screen', day: 2, startHour: 21.5, duration: 1.5, joy: 1, consequence: 1, trigger: 'late-night' },
            { id: 'sl_s5', title: 'Post-Work Feeds + YouTube', category: 'screen', day: 3, startHour: 19.5, duration: 3, joy: 2, consequence: 1, trigger: 'post-work' },
            { id: 'sl_s6', title: 'Late Friday Phone Drift', category: 'screen', day: 4, startHour: 21.5, duration: 1.5, joy: 1, consequence: 1, trigger: 'late-night' },
            { id: 'sl_s7', title: 'Saturday Morning Bed-Scroll', category: 'screen', day: 5, startHour: 8.5, duration: 2.5, joy: 1, consequence: 1, trigger: 'morning-bed' },
            { id: 'sl_s8', title: 'Saturday Night Streaming + Phone', category: 'screen', day: 5, startHour: 20, duration: 2.5, joy: 2, consequence: 1, trigger: 'couch' },
            { id: 'sl_s9', title: 'Sunday Afternoon Doomscroll', category: 'screen', day: 6, startHour: 15, duration: 3, joy: 1, consequence: 1, trigger: 'couch' },
            // Light analog
            { id: 'sl_a1', title: 'Saturday Coffee Walk', category: 'analog', day: 5, startHour: 11.5, duration: 1.5, joy: 5, consequence: 1 },
            { id: 'sl_a2', title: 'Cook Sunday Dinner', category: 'analog', day: 6, startHour: 18.5, duration: 1.5, joy: 4, consequence: 1 }
        ]
    };
}

export function loadWeek() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.blocks) && typeof parsed.sleepHoursPerNight === 'number') {
                return parsed;
            }
        }
    } catch { /* ignore */ }
    const def = buildPreset('screen-leaking');
    saveWeek(def);
    return def;
}

export function saveWeek(state) {
    const clean = {
        ...state,
        updatedAt: Date.now()
    };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch { /* ignore */ }
    return clean;
}

export function addBlock(block) {
    const state = loadWeek();
    const newBlock = {
        id: mkId(),
        title: block.title || 'New Activity',
        category: block.category || 'analog',
        day: Number(block.day ?? 0),
        startHour: Number(block.startHour ?? 18),
        duration: Math.max(0.5, Number(block.duration ?? 1)),
        joy: Number(block.joy ?? 4),
        consequence: Number(block.consequence ?? 2),
        trigger: block.trigger || '',
        coreWork: Boolean(block.coreWork),
        notes: block.notes || ''
    };
    state.blocks.push(newBlock);
    saveWeek(state);
    return { state, block: newBlock };
}

export function updateBlock(id, patch) {
    const state = loadWeek();
    state.blocks = state.blocks.map(b => b.id === id ? { ...b, ...patch } : b);
    saveWeek(state);
    return state;
}

export function deleteBlock(id) {
    const state = loadWeek();
    state.blocks = state.blocks.filter(b => b.id !== id);
    saveWeek(state);
    return state;
}

export function computeMetrics(state) {
    const sleepHrs = Number((state.sleepHoursPerNight * 7).toFixed(1));
    const wakingHrs = Number((168 - sleepHrs).toFixed(1));

    const totals = { work: 0, admin: 0, commitment: 0, screen: 0, analog: 0 };
    for (const b of state.blocks) {
        if (totals[b.category] !== undefined) {
            totals[b.category] += Number(b.duration) || 0;
        }
    }
    Object.keys(totals).forEach(k => { totals[k] = Number(totals[k].toFixed(1)); });

    const committedHrs = Number((totals.work + totals.admin + totals.commitment).toFixed(1));
    const scheduledTotal = Number((sleepHrs + committedHrs + totals.screen + totals.analog).toFixed(1));
    const openMarginHrs = Number(Math.max(0, 168 - scheduledTotal).toFixed(1));
    const overbookedHrs = Number(Math.max(0, scheduledTotal - 168).toFixed(1));

    const committedPct = wakingHrs > 0 ? Math.round((committedHrs / wakingHrs) * 100) : 0;
    const freeWakingHrs = Math.max(1, wakingHrs - committedHrs);
    const screenShareOfFreePct = Math.round((totals.screen / freeWakingHrs) * 100);
    const screenAnnualWakingDays = Number(((totals.screen * 52) / 16).toFixed(1));

    // Honest 4-state diagnosis
    let zone = 'goldilocks';
    let zoneLabel = 'Goldilocks Rhythm';
    let zoneHeadline = 'Your week has healthy structure, contained screen drift, and real breathing room.';
    let nextModule = 'yes-tradeoff-sim';
    let nextCta = 'Stress-Test Any New "Yes" →';

    if (overbookedHrs > 0 || committedPct >= 72 || (openMarginHrs < 12 && totals.screen < 14)) {
        zone = 'over-packed';
        zoneLabel = 'Over-Packed';
        zoneHeadline = overbookedHrs > 0
            ? `You have ${overbookedHrs} more hours scheduled than exist in a 168-hour week. Something is silently paying the bill (usually sleep).`
            : `${committedPct}% of your waking week is locked into work, admin, and obligations, leaving only ${openMarginHrs} hrs of true open margin.`;
        nextModule = 'priority-joy-pruner';
        nextCta = 'Rank Priorities & Prune Low-Joy Clutter →';
    } else if (totals.screen >= 14 || screenShareOfFreePct >= 34) {
        zone = 'screen-leaking';
        zoneLabel = 'Screen-Leaking';
        zoneHeadline = `You have ${freeWakingHrs.toFixed(1)} hrs outside work and obligations, but ${totals.screen} hrs/wk (${screenAnnualWakingDays} full waking days/yr) are leaking into passive screens.`;
        nextModule = 'screen-swap-prober';
        nextCta = 'Probe Interests & Swap Screen Blocks →';
    } else if (committedPct < 48 && totals.analog < 8 && openMarginHrs >= 28) {
        zone = 'under-scheduled';
        zoneLabel = 'Under-Scheduled';
        zoneHeadline = `You have ${openMarginHrs} hrs/wk of wide-open unstructured margin and only ${totals.analog} hrs of intentional analog anchors—prime territory to add real-world rhythm.`;
        nextModule = 'analog-button';
        nextCta = 'Add Analog Blocks or Spin The Analog Button →';
    }

    return {
        sleepHrs,
        wakingHrs,
        totals,
        committedHrs,
        scheduledTotal,
        openMarginHrs,
        overbookedHrs,
        committedPct,
        freeWakingHrs: Number(freeWakingHrs.toFixed(1)),
        screenShareOfFreePct,
        screenAnnualWakingDays,
        zone,
        zoneLabel,
        zoneHeadline,
        nextModule,
        nextCta
    };
}

export function formatHour(h) {
    const totalMin = Math.round(h * 60);
    const hr24 = Math.floor(totalMin / 60) % 24;
    const min = totalMin % 60;
    const ampm = hr24 >= 12 ? 'PM' : 'AM';
    const hr12 = hr24 % 12 === 0 ? 12 : hr24 % 12;
    return `${hr12}:${String(min).padStart(2, '0')} ${ampm}`;
}

export function jumpToWorkbenchModule(slug) {
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'lab168:switchModule', slug }, window.location.origin);
    } else {
        window.location.href = `/projects/the-168-lab/?module=${encodeURIComponent(slug)}`;
    }
}

export function showToast(msg) {
    let el = document.getElementById('lab168Toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'lab168Toast';
        el.className = 'lab-toast';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    window.clearTimeout(el._timer);
    el._timer = window.setTimeout(() => el.classList.remove('show'), 2400);
}

export function initEmbedMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === 'true') {
        document.body.classList.add('embed-mode');
    }
}

export function subscribeWeekSync(callback) {
    window.addEventListener('storage', (ev) => {
        if (ev.key === STORAGE_KEY) {
            callback(loadWeek());
        }
    });
}
