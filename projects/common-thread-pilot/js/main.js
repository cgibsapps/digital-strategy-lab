import { initThemeToggle } from "./utils/themeSync.js";
import { loadPilotState, savePilotState, createFreshState } from "./services/pilotStore.js";
import { buildRoundRobinSchedule, simulateRealisticVotes } from "./services/roundRobinEngine.js";
import { renderIntakePanel } from "./components/intakePanel.js";
import { renderHostControl } from "./components/hostControl.js";
import { renderLiveNightDeck } from "./components/liveNightDeck.js";
import { renderMatchEnginePanel } from "./components/matchEnginePanel.js";
import { formatClock, playSoftChime } from "./utils/helpers.js";

const params = new URLSearchParams(window.location.search);
if (params.get("embed") === "true") {
    document.body.classList.add("embed-mode");
}

const TABS = [
    { id: "intake", kicker: "Step 1", title: "Attendee Intake & Vault" },
    { id: "host", kicker: "Step 2", title: "Host Control Room" },
    { id: "live", kicker: "Step 3", title: "Live Night & Timer" },
    { id: "matches", kicker: "Step 4", title: "Morning Match Engine" }
];

let pilot = loadPilotState();
let timerInterval = null;

const ui = {
    activeTab: TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "host",
    activeRoundIdx: 0,
    secondsLeft: pilot.event.roundMinutes * 60,
    timerRunning: false,
    viewerId: pilot.roster[0]?.id || "a1",
    voterId: pilot.roster[0]?.id || "a1",
    revealClueAnswers: false,
    intakeMessage: "",
    intakeDraft: {
        name: "",
        neighborhood: "Adams Morgan",
        track: "A",
        intent: "Romance + Open to Friends",
        quirk: "",
        ageVerified: true,
        photoReady: false,
        vaultVerified: false,
        profile: { pace: 60, depth: 72, battery: 50, planning: 50, play: 70 }
    }
};

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    ui.timerRunning = false;
}

function startTimer() {
    if (timerInterval) return;
    ui.timerRunning = true;
    timerInterval = setInterval(() => {
        if (ui.secondsLeft > 0) {
            ui.secondsLeft--;
            const clockEl = document.getElementById("liveClockReadout");
            if (clockEl) clockEl.textContent = formatClock(ui.secondsLeft);
        } else {
            stopTimer();
            playSoftChime();
            renderWorkspace();
        }
    }, 1000);
}

function renderTabs() {
    const nav = document.getElementById("pilotTabsNav");
    nav.innerHTML = TABS.map((t) => `
        <button type="button" role="tab" class="pilot-tab-btn ${ui.activeTab === t.id ? "is-active" : ""}" data-tab="${t.id}" aria-selected="${ui.activeTab === t.id}">
            <span class="tab-kicker">${t.kicker}</span>
            <span class="tab-title">${t.title}</span>
        </button>
    `).join("");

    nav.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
            ui.activeTab = btn.dataset.tab;
            renderTabs();
            renderWorkspace();
        });
    });
}

function renderWorkspace() {
    const ws = document.getElementById("pilotWorkspace");

    if (ui.activeTab === "intake") {
        renderIntakePanel(ws, ui, {
            onRefresh: () => renderWorkspace(),
            onAddGuest: (guest) => {
                pilot.roster.push(guest);
                pilot.schedule = buildRoundRobinSchedule(pilot.roster, Math.max(pilot.event.poolSize, pilot.roster.length));
                savePilotState(pilot);
                ui.intakeMessage = `Added ${guest.name} (${guest.neighborhood}) to Track ${guest.track}! Switch to Host Control Room to check them in.`;
                ui.intakeDraft = {
                    ...ui.intakeDraft,
                    name: "",
                    quirk: "",
                    photoReady: false,
                    vaultVerified: false
                };
                renderWorkspace();
            }
        });
    } else if (ui.activeTab === "host") {
        renderHostControl(ws, pilot, {
            onToggleCheckIn: (id) => {
                const g = pilot.roster.find((x) => x.id === id);
                if (g) g.checkedIn = !g.checkedIn;
                savePilotState(pilot);
                renderWorkspace();
            },
            onCheckInAll: () => {
                pilot.roster.forEach((g) => { g.checkedIn = true; });
                savePilotState(pilot);
                renderWorkspace();
            },
            onRebuildSchedule: () => {
                pilot.schedule = buildRoundRobinSchedule(pilot.roster, Math.max(pilot.event.poolSize, pilot.roster.length));
                savePilotState(pilot);
                renderWorkspace();
            }
        });
    } else if (ui.activeTab === "live") {
        renderLiveNightDeck(ws, pilot, ui, {
            onToggleTimer: () => {
                if (ui.timerRunning) stopTimer();
                else startTimer();
                renderWorkspace();
            },
            onPlusMinute: () => {
                ui.secondsLeft += 60;
                renderWorkspace();
            },
            onResetTimer: () => {
                stopTimer();
                ui.secondsLeft = pilot.event.roundMinutes * 60;
                renderWorkspace();
            },
            onNextRound: () => {
                stopTimer();
                const maxIdx = pilot.schedule.rounds.length;
                ui.activeRoundIdx = ui.activeRoundIdx >= maxIdx ? 0 : ui.activeRoundIdx + 1;
                ui.secondsLeft = pilot.event.roundMinutes * 60;
                renderWorkspace();
            },
            onSelectRound: (idx) => {
                stopTimer();
                ui.activeRoundIdx = idx;
                ui.secondsLeft = pilot.event.roundMinutes * 60;
                renderWorkspace();
            },
            onSelectViewer: (id) => {
                ui.viewerId = id;
                renderWorkspace();
            },
            onToggleClueKey: () => {
                ui.revealClueAnswers = !ui.revealClueAnswers;
                renderWorkspace();
            }
        });
    } else {
        renderMatchEnginePanel(ws, pilot, ui, {
            onSelectVoter: (id) => {
                ui.voterId = id;
                renderWorkspace();
            },
            onCastVote: (voterId, targetId, sig) => {
                if (!pilot.votes[voterId]) pilot.votes[voterId] = {};
                pilot.votes[voterId][targetId] = sig;
                savePilotState(pilot);
                renderWorkspace();
            },
            onAutoVote: () => {
                pilot.votes = simulateRealisticVotes(pilot.roster, pilot.schedule);
                savePilotState(pilot);
                renderWorkspace();
            },
            onResetSandbox: () => {
                stopTimer();
                pilot = createFreshState();
                savePilotState(pilot);
                ui.viewerId = pilot.roster[0]?.id || "a1";
                ui.voterId = pilot.roster[0]?.id || "a1";
                ui.activeRoundIdx = 0;
                ui.secondsLeft = pilot.event.roundMinutes * 60;
                renderWorkspace();
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    renderTabs();
    renderWorkspace();
});
