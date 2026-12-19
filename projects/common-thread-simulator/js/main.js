import { initThemeToggle } from "./utils/themeSync.js";
import { QUESTIONS, DEMO_ANSWERS } from "./data/questions.js";
import { generateDcWaitlist } from "./data/dcWaitlist.js";
import { scoreUserProfile, simulatePools } from "./services/matchingEngine.js";
import { renderQuizRunner } from "./components/quizRunner.js";
import { renderVaultPreview } from "./components/vaultPreview.js";
import { renderPoolSimulator } from "./components/poolSimulator.js";
import { renderNightOfPreview } from "./components/nightOfPreview.js";
import { shuffleArray } from "./utils/helpers.js";

const params = new URLSearchParams(window.location.search);
if (params.get("embed") === "true") {
    document.body.classList.add("embed-mode");
}

const shuffledOptions = {};
QUESTIONS.forEach((q) => {
    shuffledOptions[q.id] = shuffleArray(q.options);
});

const state = {
    answers: { ...DEMO_ANSWERS },
    currentQuestionIdx: 0,
    shuffledOptions,
    vault: {
        smsDone: false,
        photoDone: false,
        livenessDone: false,
        previewUrl: null
    },
    poolSize: Number(params.get("pool")) === 24 ? 24 : 16,
    seedOffset: 0,
    waitlist: generateDcWaitlist(64, 0),
    selectedPartnerId: null,
    peekScore: false,
    votes: {},
    clueGuessId: null,
    showReveal: false
};

function renderAll() {
    const userProfile = scoreUserProfile(state.answers);
    const sim = simulatePools(userProfile, state.waitlist, state.poolSize);
    if (!state.selectedPartnerId || !sim.clusteredPartners.some((p) => p.id === state.selectedPartnerId)) {
        state.selectedPartnerId = sim.clusteredPartners[0].id;
    }

    renderQuizRunner(document.getElementById("quizSection"), state, {
        onAnswer: (qId, optId) => {
            state.answers[qId] = optId;
            if (state.currentQuestionIdx < QUESTIONS.length - 1) {
                state.currentQuestionIdx++;
            }
            state.showReveal = false;
            renderAll();
        },
        onJump: (idx) => {
            state.currentQuestionIdx = idx;
            renderAll();
        },
        onLoadDemo: () => {
            state.answers = { ...DEMO_ANSWERS };
            state.currentQuestionIdx = QUESTIONS.length - 1;
            renderAll();
        },
        onReset: () => {
            state.answers = {};
            state.currentQuestionIdx = 0;
            state.votes = {};
            state.showReveal = false;
            renderAll();
        }
    });

    renderVaultPreview(document.getElementById("vaultSection"), state, {
        onRunDemo: () => {
            state.vault.smsDone = true;
            state.vault.photoDone = true;
            state.vault.livenessDone = true;
            renderAll();
        },
        onLocalPhoto: (dataUrl) => {
            state.vault.previewUrl = dataUrl;
            state.vault.smsDone = true;
            state.vault.photoDone = true;
            state.vault.livenessDone = true;
            renderAll();
        }
    });

    renderPoolSimulator(document.getElementById("poolSection"), state, sim, {
        onPoolSize: (size) => {
            state.poolSize = size;
            state.votes = {};
            state.clueGuessId = null;
            state.showReveal = false;
            renderAll();
        },
        onReroll: () => {
            state.seedOffset += 7;
            state.waitlist = generateDcWaitlist(64, state.seedOffset);
            state.selectedPartnerId = null;
            state.votes = {};
            state.clueGuessId = null;
            state.showReveal = false;
            renderAll();
        }
    });

    renderNightOfPreview(document.getElementById("nightSection"), state, userProfile, sim, {
        onTogglePeek: (checked) => {
            state.peekScore = checked;
            renderAll();
        },
        onSelectPartner: (id) => {
            state.selectedPartnerId = id;
            renderAll();
        },
        onVote: (partnerId, vote) => {
            state.votes[partnerId] = vote;
            state.showReveal = false;
            renderAll();
        },
        onGuessClue: (id) => {
            state.clueGuessId = id;
            renderAll();
        },
        onSimulateReveal: () => {
            if (Object.keys(state.votes).length === 0) {
                // Pre-cast 3 helpful sample votes so one click always shows the reveal nicely
                sim.clusteredPartners.slice(0, 2).forEach((p) => { state.votes[p.id] = "spark"; });
                if (sim.clusteredPartners[2]) state.votes[sim.clusteredPartners[2].id] = "friend";
            }
            state.showReveal = true;
            renderAll();
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    renderAll();
});
