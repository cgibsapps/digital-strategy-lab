import { TIMEZONES } from './data/timezonesData.js';
import {
    buildCircadianPlan,
    generateIcsContent,
    triggerIcsDownload,
    buildTextScheduleExport,
    copyToClipboard
} from './utils/circadianMath.js';
import { renderJetInput } from './components/jetInput.js';
import { renderJetPlan } from './components/jetPlan.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const defaultDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

const state = {
    homeTzId: 'us-et',
    destTzId: 'eu-uk',
    departDate: defaultDate,
    normalBedHr: 23
};

const dom = {
    inputRoot: document.getElementById('jetInputRoot'),
    planRoot: document.getElementById('jetPlanRoot')
};

function getTzs() {
    const homeTz = TIMEZONES.find(t => t.id === state.homeTzId) || TIMEZONES[4];
    const destTz = TIMEZONES.find(t => t.id === state.destTzId) || TIMEZONES[6];
    return { homeTz, destTz };
}

function renderAll() {
    const { homeTz, destTz } = getTzs();
    const plan = buildCircadianPlan({
        homeTz,
        destTz,
        departDate: state.departDate,
        normalBedHr: state.normalBedHr
    });
    renderJetInput(dom.inputRoot, state);
    renderJetPlan(dom.planRoot, { homeTz, destTz, plan });
}

dom.inputRoot.addEventListener('change', (e) => {
    if (e.target.id === 'homeTzSelect') state.homeTzId = e.target.value;
    if (e.target.id === 'destTzSelect') state.destTzId = e.target.value;
    if (e.target.id === 'departDateInput' && e.target.value) state.departDate = e.target.value;
    if (e.target.id === 'bedtimeSelect') state.normalBedHr = Number(e.target.value);
    renderAll();
});

dom.planRoot.addEventListener('click', (e) => {
    const { homeTz, destTz } = getTzs();
    const plan = buildCircadianPlan({
        homeTz,
        destTz,
        departDate: state.departDate,
        normalBedHr: state.normalBedHr
    });

    if (e.target.closest('#downloadIcsBtn')) {
        const ics = generateIcsContent({ homeTz, destTz, plan });
        triggerIcsDownload(ics, `jet-lag-plan-${state.departDate}.ics`);
        return;
    }

    const copyBtn = e.target.closest('#copyJetPlanBtn');
    if (copyBtn) {
        copyToClipboard(buildTextScheduleExport({ homeTz, destTz, plan }), copyBtn, 'Copy Text Schedule');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
