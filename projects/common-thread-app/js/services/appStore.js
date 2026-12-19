import { VIBE_QUESTIONS } from "../data/appData.js";

const STORAGE_KEY = "common_thread_real_app_v2";

export function createFreshAppState(theme = "loom") {
    return {
        theme,
        compareMode: false,
        screen: "welcome", // welcome | onboard | hub | live | clues | reveal
        onboardStep: "hello", // hello | vibe | vault
        vibeIdx: 0,
        slots: {
            poolSizeIdx: 0,
            neighborhoodIdx: 0,
            vibeIdx: 0,
            activityIdx: 0
        },
        user: {
            name: "",
            age: "29",
            phone: "",
            smsVerified: false,
            neighborhood: "Adams Morgan",
            intent: "romance + open to friends",
            quirk: "",
            answers: {},
            vaultVerified: false,
            vaultPhotoDataUrl: null,
            checkedIn: false
        },
        live: {
            roundIdx: 0,
            notes: {}
        },
        clues: {
            cardIdx: 0,
            guesses: {},
            score: 0
        },
        reveal: {
            votes: {},
            revealed: false,
            friendPodJoined: false,
            activeChatPartnerId: null,
            chats: {}
        }
    };
}

export function loadAppState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.slots && parsed.user) {
                if (!parsed.theme) parsed.theme = "loom";
                parsed.compareMode = false;
                return parsed;
            }
        }
    } catch {
        // Ignore storage errors
    }
    return createFreshAppState("loom");
}

export function saveAppState(state) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        try {
            const slim = { ...state, user: { ...state.user, vaultPhotoDataUrl: null } };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
        } catch {
            // Ignore
        }
    }
}

export function populateDemoUser(state) {
    const demoAnswers = {};
    VIBE_QUESTIONS.forEach((q, idx) => {
        demoAnswers[q.id] = idx % 2 === 0 ? "B" : "A";
    });
    state.user = {
        ...state.user,
        name: state.user.name || "Alex",
        age: state.user.age || "29",
        phone: state.user.phone || "(202) 555-0194",
        smsVerified: true,
        neighborhood: state.user.neighborhood || "Adams Morgan",
        intent: state.user.intent || "romance + open to friends",
        quirk: state.user.quirk || "keeps a ranked map of DC breakfast tacos",
        answers: Object.keys(state.user.answers).length === VIBE_QUESTIONS.length ? state.user.answers : demoAnswers,
        vaultVerified: true
    };
    return state;
}
