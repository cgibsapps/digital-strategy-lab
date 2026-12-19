import { DEFAULT_EVENT, DEFAULT_ROSTER } from "../data/pilotSeedData.js";
import { buildRoundRobinSchedule } from "./roundRobinEngine.js";

const STORAGE_KEY = "common_thread_dc_pilot_v1";

export function loadPilotState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.event && Array.isArray(parsed.roster)) {
                return parsed;
            }
        }
    } catch {
        // Fallback to clean seed
    }
    return createFreshState();
}

export function createFreshState() {
    const roster = DEFAULT_ROSTER.map((p) => ({ ...p, profile: { ...p.profile } }));
    const event = { ...DEFAULT_EVENT };
    const schedule = buildRoundRobinSchedule(roster, event.poolSize);
    return {
        event,
        roster,
        schedule,
        votes: {}
    };
}

export function savePilotState(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Ignore storage quota errors in restricted embeds
    }
}
