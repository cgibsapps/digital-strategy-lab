import { ASK_TYPES } from '../data/scopeData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getEmpathyOpener(mood, poc) {
    if (mood === 'stressed') {
        return `Totally hear the urgency on this, ${poc}. The thing is, I know leadership is watching closely and I want to make sure whatever we build actually gets used cleanly and safely.`;
    }
    if (mood === 'renewal') {
        return `Love the energy behind this idea, ${poc}. I want to make sure you feel fully supported and that we keep the goal crystal clear before building.`;
    }
    return `Happy to help think through this, ${poc}!`;
}

export function generateThreeScripts(state) {
    const askObj = ASK_TYPES[state.askType] || ASK_TYPES.landingPage;
    const poc = state.pocName.trim() || 'LaTrell';
    const customAsk = state.askText.trim() || askObj.defaultAsk;
    const swapTarget = state.swapDeliverable.trim() || 'our 2 planned comparison pages';
    const opener = getEmpathyOpener(state.mood, poc);

    const recId = state.bandwidth === 'maxed'
        ? 'upsell'
        : state.mood === 'stressed'
            ? 'swap'
            : 'queue';

    return [
        {
            id: 'swap',
            title: 'Option A: The Sprint Swap',
            badge: recId === 'swap' ? 'Recommended Fit' : 'Protects Capacity',
            recommended: recId === 'swap',
            when: 'Best when the surprise request truly cannot wait, and you want the client to own the priority trade-off.',
            marginNote: 'Zero extra hours • Keeps CSAT high',
            text: `${opener}\n\nTo ${customAsk} with the quality it deserves (${askObj.estHours} of strategy + copy), our pod is currently fully booked on this month's Asana sprint.\n\nWe can definitely prioritize this right away if we slide ${swapTarget} into Week 1 of next month. Want me to make that swap in Asana so we can kick off today?`
        },
        {
            id: 'queue',
            title: 'Option B: Next-Month Queue',
            badge: recId === 'queue' ? 'Recommended Fit' : 'Protects Current NSM',
            recommended: recId === 'queue',
            when: 'Best when the current sprint directly drives the quarterly North Star goal and the new request can wait 2–3 weeks.',
            marginNote: 'Protects current NSM pacing',
            text: `${opener}\n\nRight now our team is heads-down finishing ${swapTarget}, which are our biggest drivers toward this quarter's pipeline goal. Rather than rushing either piece, I'd love to slot the work to ${customAsk} right at the top of next month's sprint.\n\nI can drop a placeholder card in Asana right now so it's locked in — does next month's timeline work on your end?`
        },
        {
            id: 'upsell',
            title: 'Option C: The Soft Upsell',
            badge: recId === 'upsell' ? 'Recommended Fit' : 'Account Growth Play',
            recommended: recId === 'upsell',
            when: 'Best when the client needs BOTH the planned deliverables AND the urgent request without delaying quarterly goals.',
            marginNote: `Expansion opportunity (~${askObj.addonEstimate})`,
            text: `${opener}\n\nI don't want to slow down ${swapTarget} since they are driving strong momentum toward our quarterly goal. If you want us to keep that sprint untouched AND ${customAsk} on your timeline, I can spin up a quick standalone add-on sprint (roughly ${askObj.addonEstimate}) with dedicated bandwidth.\n\nWant me to send a quick 1-paragraph scope summary so you can decide between adding a sprint or swapping next month's slot?`
        }
    ];
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Script ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
