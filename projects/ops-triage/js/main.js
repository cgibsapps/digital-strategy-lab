import { SCENARIOS } from './data/scenarios.js';
import { renderResourceControls } from './components/resourceControls.js';
import { renderIntakeQueue } from './components/intakeQueue.js';
import { renderWarRoomDashboard } from './components/warRoomDashboard.js';
import { buildTriageBrief, copyToClipboard } from './utils/helpers.js';

// Support clean iframe embedding via ?embed=true
const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const dom = {
    resourceControls: document.getElementById('resourceControls'),
    intakeQueue: document.getElementById('intakeQueue'),
    queueSummaryText: document.getElementById('queueSummaryText'),
    warRoomDashboard: document.getElementById('warRoomDashboard'),
    copyBriefBtn: document.getElementById('copyBriefBtn')
};

const state = {
    scenarioId: 'waterFountainCrunch',
    internalHours: SCENARIOS.waterFountainCrunch.defaultInternalHours,
    freelanceHours: SCENARIOS.waterFountainCrunch.defaultFreelanceHours,
    legalBuffer: true,
    qaBuffer: true,
    routes: {}
};

let latestBriefText = '';

function loadScenario(scenarioId) {
    const scenario = SCENARIOS[scenarioId];
    if (!scenario) return;
    state.scenarioId = scenarioId;
    state.internalHours = scenario.defaultInternalHours;
    state.freelanceHours = scenario.defaultFreelanceHours;
    state.legalBuffer = true;
    state.qaBuffer = true;
    state.routes = {};
    for (const req of scenario.requests) {
        state.routes[req.id] = req.defaultRoute;
    }
}

function autoBalanceScenario() {
    const scenario = SCENARIOS[state.scenarioId];
    state.legalBuffer = true;
    state.qaBuffer = true;

    let remainingInternal = Math.floor(state.internalHours * 0.85);
    let remainingFreelance = state.freelanceHours;

    // Sort priority: Tier 1 first, then Tier 2, then Tier 3
    const tierOrder = { tier1: 1, tier2: 2, tier3: 3 };
    const sorted = [...scenario.requests].sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier]);

    for (const req of sorted) {
        const reviewOverhead = req.legalHours + req.qaHours;
        const totalInHouseCost = req.baseHours + reviewOverhead;

        if (req.tier === 'tier1') {
            state.routes[req.id] = 'inhouse';
            remainingInternal -= totalInHouseCost;
        } else if (req.canOutsource && remainingFreelance >= req.baseHours && remainingInternal >= reviewOverhead) {
            state.routes[req.id] = 'freelance';
            remainingFreelance -= req.baseHours;
            remainingInternal -= reviewOverhead;
        } else if (remainingInternal >= totalInHouseCost) {
            state.routes[req.id] = 'inhouse';
            remainingInternal -= totalInHouseCost;
        } else {
            state.routes[req.id] = 'defer';
        }
    }
}

function computeSprintMetrics(scenario) {
    let inHouseProd = 0;
    let freelanceProd = 0;
    let legalReviewHours = 0;
    let qaReviewHours = 0;
    let unreviewedLegalItems = 0;
    let unreviewedQaItems = 0;
    let deferredTier1Count = 0;

    for (const req of scenario.requests) {
        const route = state.routes[req.id] || 'inhouse';
        if (route === 'defer') {
            if (req.tier === 'tier1') deferredTier1Count += 1;
            continue;
        }

        if (route === 'inhouse') {
            inHouseProd += req.baseHours;
        } else if (route === 'freelance') {
            freelanceProd += req.baseHours;
        }

        if (req.legalHours > 0) {
            if (state.legalBuffer) {
                legalReviewHours += req.legalHours;
            } else {
                unreviewedLegalItems += 1;
            }
        }

        if (req.qaHours > 0) {
            if (state.qaBuffer) {
                qaReviewHours += req.qaHours;
            } else {
                unreviewedQaItems += 1;
            }
        }
    }

    // Core team owns internal production + internal Legal/QA review coordination
    const inHouseLoad = inHouseProd + legalReviewHours + qaReviewHours;
    const freelanceLoad = freelanceProd;

    const inHouseUtilization = Math.round((inHouseLoad / state.internalHours) * 100);
    const freelanceUtilization = state.freelanceHours > 0
        ? Math.round((freelanceLoad / state.freelanceHours) * 100)
        : (freelanceLoad > 0 ? 150 : 0);

    const inHouseTone = inHouseUtilization > 100 ? 'fail' : (inHouseUtilization > 85 ? 'warn' : 'pass');
    const freelanceTone = freelanceUtilization > 100 ? 'fail' : (freelanceUtilization > 85 ? 'warn' : 'pass');

    // Operational Risk Score (0-100)
    let riskScore = 10;
    if (inHouseUtilization > 85) riskScore += Math.min(40, Math.round((inHouseUtilization - 85) * 1.1));
    if (freelanceUtilization > 100) riskScore += 20;
    riskScore += unreviewedLegalItems * 14;
    riskScore += unreviewedQaItems * 9;
    riskScore += deferredTier1Count * 22;
    riskScore = Math.min(100, riskScore);

    const riskTone = riskScore >= 55 ? 'fail' : (riskScore >= 30 ? 'warn' : 'pass');
    const riskLabel = riskScore >= 55 ? 'High Risk' : (riskScore >= 30 ? 'Moderate Risk' : 'Low / Controlled');

    // Overall Sprint Verdict
    let statusTone = 'pass';
    let statusTitle = 'Sustainable Sprint & Protected Quality';
    let statusSummary = 'Core team capacity stays within healthy limits, Legal/QA review gates are funded, and Tier-1 priorities are covered.';

    if (inHouseUtilization > 100 || freelanceUtilization > 100 || riskScore >= 55) {
        statusTone = 'fail';
        statusTitle = 'Burnout & Bottleneck Alert, Rebalance Required';
        statusSummary = 'Incoming commitments exceed available bandwidth or bypass critical review gates. Route Tier-2 work to freelancers or defer Tier-3 items.';
    } else if (inHouseUtilization > 85 || riskScore >= 30) {
        statusTone = 'warn';
        statusTitle = 'Tight Sprint Buffer, Monitor Closely';
        statusSummary = 'Deliverables fit on paper, but minimal buffer remains if another rapid-response request drops mid-week.';
    }

    const diagnostics = [];

    if (inHouseUtilization > 100) {
        diagnostics.push({
            tone: 'fail',
            title: 'Core Team Overload',
            detail: `Internal load (${inHouseLoad}h) exceeds team capacity (${state.internalHours}h) by ${inHouseLoad - state.internalHours}h, high risk of weekend burnout and slipped deadlines.`
        });
    } else if (inHouseUtilization > 85) {
        diagnostics.push({
            tone: 'warn',
            title: 'Thin Rapid-Response Cushion',
            detail: `At ${inHouseUtilization}% utilization, only ${state.internalHours - inHouseLoad}h remain unallocated for late-breaking leadership edits.`
        });
    } else {
        diagnostics.push({
            tone: 'pass',
            title: 'Healthy Core Bandwidth',
            detail: `Core team is at ${inHouseUtilization}% utilization, preserving ${state.internalHours - inHouseLoad}h for unexpected rapid-response turns.`
        });
    }

    if (!state.legalBuffer && unreviewedLegalItems > 0) {
        diagnostics.push({
            tone: 'fail',
            title: 'Legal / Compliance Gate Bypassed',
            detail: `${unreviewedLegalItems} active deliverable(s) lack General Counsel or policy review time, exposing the institution to public corrections.`
        });
    } else {
        diagnostics.push({
            tone: 'pass',
            title: 'Legal & Compliance Buffer Funded',
            detail: `${legalReviewHours}h reserved for attorney and executive sign-off across active deliverables.`
        });
    }

    if (!state.qaBuffer && unreviewedQaItems > 0) {
        diagnostics.push({
            tone: 'warn',
            title: 'Editorial & WCAG QA Bypassed',
            detail: `${unreviewedQaItems} active deliverable(s) skip accessibility, broken-link, and brand-voice checks.`
        });
    } else {
        diagnostics.push({
            tone: 'pass',
            title: 'Editorial & WCAG QA Protected',
            detail: `${qaReviewHours}h reserved to enforce brand standards and Section 508 / WCAG accessibility compliance.`
        });
    }

    if (deferredTier1Count > 0) {
        diagnostics.push({
            tone: 'fail',
            title: 'Tier-1 Rapid Response Deferred',
            detail: `${deferredTier1Count} urgent Tier-1 institutional request is currently deferred, re-activate it before pausing Tier-3 work.`
        });
    }

    return {
        inHouseLoad,
        freelanceLoad,
        inHouseUtilization,
        freelanceUtilization,
        inHouseTone,
        freelanceTone,
        riskScore,
        riskLabel,
        riskTone,
        statusTone,
        statusTitle,
        statusSummary,
        diagnostics
    };
}

function renderApp() {
    const scenario = SCENARIOS[state.scenarioId];
    const metrics = computeSprintMetrics(scenario);

    renderResourceControls(dom.resourceControls, {
        scenarios: SCENARIOS,
        activeScenario: scenario,
        state
    });

    renderIntakeQueue(dom.intakeQueue, dom.queueSummaryText, {
        requests: scenario.requests,
        routes: state.routes,
        legalBuffer: state.legalBuffer,
        qaBuffer: state.qaBuffer
    });

    latestBriefText = buildTriageBrief({ scenario, state, metrics });

    renderWarRoomDashboard(dom.warRoomDashboard, {
        state,
        metrics,
        briefText: latestBriefText
    });
}

// Event Delegation: Resource Controls
dom.resourceControls.addEventListener('click', (e) => {
    const scenarioBtn = e.target.closest('[data-scenario]');
    if (scenarioBtn) {
        loadScenario(scenarioBtn.dataset.scenario);
        renderApp();
        return;
    }

    const toggleBtn = e.target.closest('[data-toggle]');
    if (toggleBtn) {
        const key = toggleBtn.dataset.toggle;
        state[key] = !state[key];
        renderApp();
        return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
        if (actionBtn.dataset.action === 'auto-balance') {
            autoBalanceScenario();
            renderApp();
        } else if (actionBtn.dataset.action === 'reset-scenario') {
            loadScenario(state.scenarioId);
            renderApp();
        }
    }
});

dom.resourceControls.addEventListener('input', (e) => {
    if (e.target.id === 'internalHoursSlider') {
        state.internalHours = Number(e.target.value);
        renderApp();
    } else if (e.target.id === 'freelanceHoursSlider') {
        state.freelanceHours = Number(e.target.value);
        renderApp();
    }
});

// Event Delegation: Intake Queue Routing
dom.intakeQueue.addEventListener('click', (e) => {
    const routeBtn = e.target.closest('[data-route]');
    if (!routeBtn || routeBtn.disabled) return;
    const { reqId, route } = routeBtn.dataset;
    state.routes[reqId] = route;
    renderApp();
});

// Copy Brief Button
dom.copyBriefBtn.addEventListener('click', () => {
    copyToClipboard(latestBriefText, dom.copyBriefBtn, 'Copy Triage Brief');
});

// Initialize
loadScenario('givingDayCrunch');
renderApp();