import { initThemeToggle } from "./utils/themeSync.js";
import { DC_VENUE_PRESETS } from "./data/blueprintData.js";
import { renderLandscapeCompare } from "./components/landscapeCompare.js";
import { renderJourneyWireframe } from "./components/journeyWireframe.js";
import { renderTrustLadder } from "./components/trustLadder.js";
import { renderEconomicsCalc } from "./components/economicsCalc.js";

const params = new URLSearchParams(window.location.search);
if (params.get("embed") === "true") {
    document.body.classList.add("embed-mode");
}

const initialPreset = DC_VENUE_PRESETS.find((p) => p.id === params.get("preset")) || DC_VENUE_PRESETS[0];

const state = {
    selectedCompetitor: params.get("comp") || "mystery",
    selectedStage: params.get("stage") || "live",
    selectedTrust: params.get("trust") || "vault",
    activePreset: initialPreset.id,
    econ: {
        poolSize: initialPreset.poolSize,
        ticketPrice: initialPreset.ticketPrice,
        venueFee: initialPreset.venueFee,
        activityPerPerson: initialPreset.activityPerPerson,
        verificationPerPerson: initialPreset.verificationPerPerson,
        hostStipend: initialPreset.hostStipend,
        noShowPct: initialPreset.noShowPct
    }
};

function renderLandscape() {
    renderLandscapeCompare(document.getElementById("landscapeSection"), state, (compId) => {
        state.selectedCompetitor = compId;
        renderLandscape();
    });
}

function renderWireframe() {
    renderJourneyWireframe(document.getElementById("wireframeSection"), state, (stageId) => {
        state.selectedStage = stageId;
        renderWireframe();
    });
}

function renderTrust() {
    renderTrustLadder(document.getElementById("trustSection"), state, (trustId) => {
        state.selectedTrust = trustId;
        renderTrust();
    });
}

function renderEcon() {
    renderEconomicsCalc(document.getElementById("economicsSection"), state, {
        onPreset: (presetId) => {
            const p = DC_VENUE_PRESETS.find((x) => x.id === presetId);
            if (!p) return;
            state.activePreset = p.id;
            state.econ = {
                poolSize: p.poolSize,
                ticketPrice: p.ticketPrice,
                venueFee: p.venueFee,
                activityPerPerson: p.activityPerPerson,
                verificationPerPerson: p.verificationPerPerson,
                hostStipend: p.hostStipend,
                noShowPct: p.noShowPct
            };
            renderEcon();
        },
        onUpdate: (key, val) => {
            state.activePreset = "custom";
            state.econ[key] = val;
            renderEcon();
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    renderLandscape();
    renderWireframe();
    renderTrust();
    renderEcon();
});
