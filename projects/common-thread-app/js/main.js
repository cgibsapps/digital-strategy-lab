import { SENTENCE_SLOTS, VIBE_QUESTIONS } from "./data/appData.js";
import { loadAppState, saveAppState, createFreshAppState, populateDemoUser } from "./services/appStore.js";
import { scoreProfile, getClusteredPool } from "./services/matchingService.js";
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

const shuffledOptions = {};
VIBE_QUESTIONS.forEach((q) => {
    shuffledOptions[q.id] = shuffleArray(q.options);
});

let state = loadAppState();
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
    state.screen = nextScreen;
    saveAppState(state);
    renderApp();
    const shell = document.getElementById("ctAppShell");
    if (shell) shell.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderChrome() {
    const shell = document.getElementById("ctAppShell");
    const header = document.getElementById("ctAppHeader");
    const dock = document.getElementById("ctAppDock");
    const isEvening = state.screen === "live";

    shell.classList.toggle("is-evening", isEvening);

    const hood = SENTENCE_SLOTS.neighborhood[state.slots.neighborhoodIdx].label;

    header.innerHTML = `
        <button type="button" id="brandHomeBtn" class="ct-brand-btn" aria-label="Common Thread home">
            <span class="ct-brand-mark" aria-hidden="true">ct</span>
            <span>common thread</span>
        </button>
        <div class="ct-header-pills">
            <span class="ct-quiet-pill" style="cursor:default;">dc &bull; ${hood}</span>
            <button type="button" id="openSafetyBtn" class="ct-quiet-pill is-safety">need host?</button>
            <button type="button" id="resetProtoBtn" class="ct-quiet-pill" title="Start prototype fresh">restart</button>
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
        state = createFreshAppState();
        saveAppState(state);
        resetRoundTimer();
        renderApp();
    });

    const dockItems = [
        { id: "welcome", label: "1. pick night" },
        { id: "onboard", label: "2. vibe & vault" },
        { id: "hub", label: "3. my pass" },
        { id: "live", label: "4. live rounds" },
        { id: "clues", label: "5. clues" },
        { id: "reveal", label: "6. fri 9am matches" }
    ];

    dock.innerHTML = dockItems.map((it) => `
        <button type="button" class="ct-dock-btn ${state.screen === it.id ? "is-active" : ""}" data-dock="${it.id}">
            ${state.screen === it.id ? `<span class="ct-dock-dot" aria-hidden="true"></span>` : ""}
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
    const userProfile = scoreProfile(state.user.answers);
    const poolSize = SENTENCE_SLOTS.poolSize[state.slots.poolSizeIdx].value;
    const pool = getClusteredPool(userProfile, poolSize);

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
                    if (!state.user.answers[q.id]) state.user.answers[q.id] = i % 2 === 0 ? "B" : "A";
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

                // Realistic friendly reply from DC match so testing feels alive
                setTimeout(() => {
                    const replyText = isFirstMsg
                        ? partner.chatReply
                        : "Sounds like a plan—see you there!!";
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
    // Wire pure-app share link button in Lab nav
    const shareBtn = document.getElementById("copyPureAppLinkBtn");
    if (shareBtn) {
        shareBtn.addEventListener("click", async () => {
            const url = `${window.location.origin}/projects/common-thread-app/?app=true`;
            await copyToClipboard(url);
            const orig = shareBtn.textContent;
            shareBtn.textContent = "Copied Pure App Link ✓";
            setTimeout(() => { shareBtn.textContent = orig; }, 2200);
        });
    }

    // Wire discreet host safety modal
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
                check: "Sent quietly to your host—they'll swing by your table casually in about 60 seconds.",
                skip: "Got it! Take a breather at the bar for the next round—your host will smooth out the table rotation.",
                flag: "Logged privately for immediate host review. Thank you for speaking up—we take care of our room."
            };
            fb.textContent = messages[btn.dataset.safety] || "Notified your on-site host.";
        });
    });

    renderApp();
});
