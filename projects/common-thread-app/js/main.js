import { SENTENCE_SLOTS, VIBE_QUESTIONS } from "./data/appData.js";
import { THEMES } from "./data/themes.js";
import { loadAppState, saveAppState, createFreshAppState, populateDemoUser } from "./services/appStore.js";
import { scoreProfile, getClusteredPool } from "./services/matchingService.js";
import { renderThemeBar, renderCompareAllView } from "./components/themeSwitcher.js";
import { renderWelcomeView } from "./components/welcomeView.js";
import { renderOnboardingView, stopCameraStream } from "./components/onboardingView.js";
import { renderHubView } from "./components/hubView.js";
import { renderLiveNightView } from "./components/liveNightView.js";
import { renderCluesView } from "./components/activityCluesView.js";
import { renderMorningRevealView } from "./components/morningRevealView.js";
import { shuffleArray, formatClock, playSoftChime, copyToClipboard } from "./utils/helpers.js";

const params = new URLSearchParams(window.location.search);
if (params.get("embed") === "true") {
    document.body.classList.add("embed-mode");
}
if (params.get("app") === "true") {
    document.body.classList.add("pure-app-mode");
}
if (params.get("preview") === "true") {
    document.body.classList.add("show-theme-studio");
}

const VALID_THEME_IDS = THEMES.map((t) => t.id);

const shuffledOptions = {};
VIBE_QUESTIONS.forEach((q) => {
    shuffledOptions[q.id] = shuffleArray(q.options);
});

let state = loadAppState();

const urlTheme = (params.get("theme") || "").trim().toLowerCase();
if (VALID_THEME_IDS.includes(urlTheme)) {
    state.theme = urlTheme;
} else if (!VALID_THEME_IDS.includes(state.theme)) {
    state.theme = "loom";
}

if (params.get("compare") === "true") {
    state.compareMode = true;
}

if (params.get("screen") && ["welcome", "onboard", "hub", "live", "clues", "reveal"].includes(params.get("screen"))) {
    if (params.get("screen") !== "welcome" && params.get("screen") !== "onboard") {
        populateDemoUser(state);
    }
    state.screen = params.get("screen");
}

let timerInterval = null;
const timerState = {
    secondsLeft: SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx].mins * 60,
    running: false
};

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    timerState.running = false;
}

function startTimer() {
    if (timerInterval) return;
    timerState.running = true;
    timerInterval = setInterval(() => {
        if (timerState.secondsLeft > 0) {
            timerState.secondsLeft--;
            const el = document.getElementById("liveTimerText");
            if (el) el.textContent = formatClock(timerState.secondsLeft);
        } else {
            stopTimer();
            playSoftChime();
            renderApp();
        }
    }, 1000);
}

function resetRoundTimer() {
    stopTimer();
    timerState.secondsLeft = SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx].mins * 60;
}

function syncThemeUrl() {
    if (window.history && typeof window.history.replaceState === "function") {
        const url = new URL(window.location.href);
        url.searchParams.set("theme", state.theme);
        if (state.compareMode) url.searchParams.set("compare", "true");
        else url.searchParams.delete("compare");
        window.history.replaceState({}, "", url.toString());
    }
    const pureLink = document.getElementById("openPureAppLink");
    if (pureLink) {
        pureLink.href = `/projects/common-thread-app/?app=true&theme=${encodeURIComponent(state.theme)}`;
    }
    document.querySelectorAll(".series-pill[href]").forEach((link) => {
        const base = link.getAttribute("href").split("?")[0];
        link.setAttribute("href", `${base}?theme=${encodeURIComponent(state.theme)}`);
    });
}

function applyTheme(themeId, { exitCompare = true } = {}) {
    if (!VALID_THEME_IDS.includes(themeId)) return;
    state.theme = themeId;
    if (exitCompare) state.compareMode = false;
    document.body.dataset.ctTheme = state.theme;
    saveAppState(state);
    syncThemeUrl();
    renderApp();
}

function goScreen(nextScreen) {
    if (state.screen === "onboard" && nextScreen !== "onboard") {
        stopCameraStream();
    }
    if (state.screen === "live" && nextScreen !== "live") {
        stopTimer();
    }
    if (["hub", "live", "clues", "reveal"].includes(nextScreen) && !state.user.vaultVerified) {
        populateDemoUser(state);
    }
    state.compareMode = false;
    state.screen = nextScreen;
    saveAppState(state);
    syncThemeUrl();
    renderApp();
    const shell = document.getElementById("ctAppShell");
    if (shell) shell.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderChrome() {
    document.body.dataset.ctTheme = state.theme;
    const shell = document.getElementById("ctAppShell");
    const header = document.getElementById("ctAppHeader");
    const dock = document.getElementById("ctAppDock");
    const themeBar = document.getElementById("ctThemeStudioBar");
    const isEvening = state.screen === "live" && !state.compareMode;

    shell.dataset.ctTheme = state.theme;
    shell.classList.toggle("is-evening", isEvening);

    if (themeBar) {
        renderThemeBar(themeBar, state, {
            onSelectTheme: (id) => applyTheme(id, { exitCompare: true }),
            onToggleCompare: () => {
                stopTimer();
                stopCameraStream();
                state.compareMode = !state.compareMode;
                syncThemeUrl();
                renderApp();
            }
        });
    }

    const hood = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx].label;
    const brandText = "Common Thread";

    header.innerHTML = `
        <button type="button" id="brandHomeBtn" class="ct-brand-btn" aria-label="Common Thread home">
            <span class="ct-brand-mark" aria-hidden="true">CT</span>
            <span>${brandText}</span>
        </button>
        <div class="ct-header-pills">
            <span class="ct-quiet-pill" style="cursor:default;">DC &bull; ${hood}</span>
            <button type="button" id="openSafetyBtn" class="ct-quiet-pill is-safety">Need Host?</button>
            <button type="button" id="resetProtoBtn" class="ct-quiet-pill" title="Start prototype fresh">Restart</button>
        </div>
    `;

    header.querySelector("#brandHomeBtn").addEventListener("click", () => goScreen("welcome"));
    header.querySelector("#openSafetyBtn").addEventListener("click", () => {
        document.getElementById("safetyFeedback").textContent = "";
        document.getElementById("ctSafetyModal").hidden = false;
    });
    header.querySelector("#resetProtoBtn").addEventListener("click", () => {
        stopTimer();
        stopCameraStream();
        state = createFreshAppState(state.theme);
        saveAppState(state);
        resetRoundTimer();
        renderApp();
    });

    const dockItems = [
        { id: "welcome", label: "1. Pick Night" },
        { id: "onboard", label: "2. Vibe & Vault" },
        { id: "hub", label: "3. My Pass" },
        { id: "live", label: "4. Live Rounds" },
        { id: "clues", label: "5. Clues" },
        { id: "reveal", label: "6. Fri 9AM Matches" }
    ];

    dock.innerHTML = dockItems.map((it) => `
        <button type="button" class="ct-dock-btn ${!state.compareMode && state.screen === it.id ? "is-active" : ""}" data-dock="${it.id}">
            ${!state.compareMode && state.screen === it.id ? `<span class="ct-dock-dot" aria-hidden="true"></span>` : ""}
            ${it.label}
        </button>
    `).join("");

    dock.querySelectorAll("[data-dock]").forEach((btn) => {
        btn.addEventListener("click", () => goScreen(btn.dataset.dock));
    });
}

function renderApp() {
    renderChrome();
    const stage = document.getElementById("ctAppStage");

    if (state.compareMode) {
        renderCompareAllView(stage, state, {
            onLaunchTheme: (id) => applyTheme(id, { exitCompare: true }),
            onCopyThemeLink: async (id) => {
                const url = `${window.location.origin}/projects/common-thread-app/?app=true&theme=${encodeURIComponent(id)}`;
                await copyToClipboard(url);
            }
        });
        return;
    }

    const userProfile = scoreProfile(state.user.answers);
    const poolSize = SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx].value;
    const pool = getClusteredPool(userProfile, poolSize, state.user.answers);

    if (state.screen === "welcome") {
        renderWelcomeView(stage, state, {
            onCycleSlot: (slotKey) => {
                const mapKey = slotKey.replace("Idx", "");
                const list = SENTENCE_SLOTS[mapKey];
                state.slots[slotKey] = (state.slots[slotKey] + 1) % list.length;
                if (slotKey === "poolSizeIdx") resetRoundTimer();
                saveAppState(state);
                renderApp();
            },
            onStartOnboard: () => {
                state.onboardStep = "hello";
                goScreen("onboard");
            },
            onJumpDemo: () => {
                populateDemoUser(state);
                state.user.checkedIn = true;
                goScreen("hub");
            }
        });
    } else if (state.screen === "onboard") {
        renderOnboardingView(stage, state, shuffledOptions, {
            onFinishHello: (vals) => {
                state.user = { ...state.user, ...vals };
                state.onboardStep = "vibe";
                state.vibeIdx = 0;
                saveAppState(state);
                renderApp();
            },
            onAnswerVibe: (qId, optId) => {
                state.user.answers[qId] = optId;
                if (state.vibeIdx < VIBE_QUESTIONS.length - 1) {
                    state.vibeIdx++;
                } else {
                    state.onboardStep = "vault";
                }
                saveAppState(state);
                renderApp();
            },
            onVibeBack: () => {
                if (state.vibeIdx > 0) state.vibeIdx--;
                else state.onboardStep = "hello";
                renderApp();
            },
            onVibeFastForward: () => {
                VIBE_QUESTIONS.forEach((q, i) => {
                    if (!state.user.answers[q.id]) state.user.answers[q.id] = q.options[i % q.options.length].id;
                });
                state.onboardStep = "vault";
                saveAppState(state);
                renderApp();
            },
            onVaultVerified: (photoDataUrl) => {
                state.user.vaultVerified = true;
                if (photoDataUrl) state.user.vaultPhotoDataUrl = photoDataUrl;
                saveAppState(state);
                renderApp();
            },
            onVaultBack: () => {
                stopCameraStream();
                state.onboardStep = "vibe";
                state.vibeIdx = VIBE_QUESTIONS.length - 1;
                renderApp();
            },
            onFinishOnboarding: () => {
                goScreen("hub");
            }
        });
    } else if (state.screen === "hub") {
        renderHubView(stage, state, pool, {
            onToggleCheckIn: () => {
                state.user.checkedIn = !state.user.checkedIn;
                saveAppState(state);
                renderApp();
            },
            onEnterLive: () => {
                state.user.checkedIn = true;
                resetRoundTimer();
                goScreen("live");
            },
            onEditProfile: () => {
                state.onboardStep = "hello";
                goScreen("onboard");
            }
        });
    } else if (state.screen === "live") {
        renderLiveNightView(stage, state, userProfile, pool, timerState, {
            onToggleClock: () => {
                if (timerState.running) stopTimer();
                else startTimer();
                renderApp();
            },
            onAddMinute: () => {
                timerState.secondsLeft += 60;
                renderApp();
            },
            onSaveNote: (partnerId, val) => {
                state.live.notes[partnerId] = val;
                saveAppState(state);
            },
            onGoRound: (nextIdx) => {
                state.live.roundIdx = Math.max(0, Math.min(pool.length - 1, nextIdx));
                resetRoundTimer();
                saveAppState(state);
                renderApp();
            },
            onGoToClues: () => goScreen("clues")
        });
    } else if (state.screen === "clues") {
        renderCluesView(stage, state, pool, {
            onGuess: (targetId, guessedId) => {
                const alreadySolved = state.clues.guesses[targetId] === targetId;
                state.clues.guesses[targetId] = guessedId;
                if (guessedId === targetId && !alreadySolved) {
                    state.clues.score += 1;
                    playSoftChime();
                }
                saveAppState(state);
                renderApp();
            },
            onNextClue: (nextIdx) => {
                state.clues.cardIdx = nextIdx;
                saveAppState(state);
                renderApp();
            },
            onGoReveal: () => goScreen("reveal")
        });
    } else {
        renderMorningRevealView(stage, state, userProfile, pool, {
            onVote: (pid, sig) => {
                state.reveal.votes[pid] = sig;
                saveAppState(state);
                renderApp();
            },
            onQuickFillVotes: () => {
                pool.forEach((p, idx) => {
                    if (idx < 2) state.reveal.votes[p.id] = "spark";
                    else if (idx === 2) state.reveal.votes[p.id] = "friend";
                    else state.reveal.votes[p.id] = "pass";
                });
                saveAppState(state);
                renderApp();
            },
            onUnlockReveal: () => {
                if (Object.keys(state.reveal.votes).length === 0) {
                    pool.slice(0, 2).forEach((p) => { state.reveal.votes[p.id] = "spark"; });
                    if (pool[2]) state.reveal.votes[pool[2].id] = "friend";
                }
                state.reveal.revealed = true;
                saveAppState(state);
                renderApp();
            },
            onEditVotes: () => {
                state.reveal.revealed = false;
                saveAppState(state);
                renderApp();
            },
            onOpenChat: (pid) => {
                state.reveal.activeChatPartnerId = pid;
                saveAppState(state);
                renderApp();
            },
            onToggleFriendPod: () => {
                state.reveal.friendPodJoined = !state.reveal.friendPodJoined;
                saveAppState(state);
                renderApp();
            },
            onSendChat: (partner, text) => {
                if (!state.reveal.chats[partner.id]) state.reveal.chats[partner.id] = [];
                const isFirstMsg = state.reveal.chats[partner.id].length === 0;
                state.reveal.chats[partner.id].push({ from: "me", text });
                state.reveal.activeChatPartnerId = partner.id;
                saveAppState(state);
                renderApp();

                setTimeout(() => {
                    const replyText = isFirstMsg
                        ? partner.chatReply
                        : "Sounds like a plan, see you there!!";
                    state.reveal.chats[partner.id].push({ from: "them", text: replyText });
                    saveAppState(state);
                    if (state.screen === "reveal" && state.reveal.revealed) {
                        renderApp();
                    }
                }, 950);
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const shareBtn = document.getElementById("copyPureAppLinkBtn");
    if (shareBtn) {
        shareBtn.addEventListener("click", async () => {
            const url = `${window.location.origin}/projects/common-thread-app/?app=true&theme=${encodeURIComponent(state.theme)}`;
            await copyToClipboard(url);
            const orig = shareBtn.textContent;
            shareBtn.textContent = `Copied (${state.theme}) Link ✓`;
            setTimeout(() => { shareBtn.textContent = orig; }, 2200);
        });
    }

    const modal = document.getElementById("ctSafetyModal");
    const closeBtn = document.getElementById("closeSafetyModalBtn");
    const fb = document.getElementById("safetyFeedback");
    closeBtn.addEventListener("click", () => { modal.hidden = true; });
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.hidden = true;
    });
    modal.querySelectorAll("[data-safety]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const messages = {
                check: "Sent silently to your host. They'll swing by your table casually in about a minute.",
                skip: "Got it! Take a breather at the bar for the next round, and your host will handle the rotation.",
                flag: "Logged privately for immediate host review. Thank you for speaking up. We take care of our room."
            };
            fb.textContent = messages[btn.dataset.safety] || "Notified your on-site host.";
        });
    });

    syncThemeUrl();
    renderApp();
});
