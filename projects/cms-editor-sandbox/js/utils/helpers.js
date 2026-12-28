import { CMS_MISTAKES } from '../data/sandboxData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function resolveApprovalRoute({ changeType, brandTouch, visibility }) {
    if (changeType === 'template' || brandTouch === 'yes') {
        return {
            laneClass: 'lane-amber',
            badge: 'Route: Formal Central Comms (OUC) Sign-Off Required',
            title: 'Pause & Submit to Office of University Communications (OUC)',
            summary: 'Any modification to shared templates, navigation menus, official logos, or brand color palettes requires Central Comms review (and potentially web vendor coordination) before going live.',
            steps: [
                'Draft the page in Drupal staging or wireframe, do NOT publish directly to production.',
                'Submit brand/template rationale to OUC with target launch date (allow 5–10 business days).',
                'Coordinate with DAR Web Lead to manage any external vendor CSS/template tickets.'
            ]
        };
    }

    if (changeType === 'campaign' || visibility === 'flagship') {
        return {
            laneClass: 'lane-blue',
            badge: 'Route: DAR Digital Strategy & QA Review',
            title: 'Build in Drupal Draft -> DAR Web & Communications Review',
            summary: 'High-visibility fundraising campaigns and new landing pages use approved templates, so you can build quickly inside DAR while routing through a 24–48 hour UX, SEO, and WCAG pre-publish QA check.',
            steps: [
                'Save your draft in Drupal using approved page components and compressed images (<200KB).',
                'Verify giving-form URLs, UTM parameters, alt text, and heading hierarchy.',
                'Submit to DAR Digital Lead for final QA sign-off and OUC courtesy heads-up if press is involved.'
            ]
        };
    }

    return {
        laneClass: 'lane-green',
        badge: 'Route: Self-Service Publish Approved',
        title: 'Publish Directly in Drupal (Standard Editor Guardrails)',
        summary: 'Routine copy updates, corrected dates, and staff bio refreshes inside approved page templates are cleared for trained CMS editors to publish directly without waiting on central bottlenecks.',
        steps: [
            'Paste as plain text (Cmd/Ctrl+Shift+V) so hidden Word styling never leaks in.',
            'Double-check descriptive link text, heading order (H2 -> H3), and mobile preview.',
            'Publish live and log a quick note in the DAR team tracker if an event date changed.'
        ]
    };
}

export function buildTrainingCheatSheet(route) {
    return [
        'DRUPAL CMS EDITOR QUICK-START & BRAND GUARDRAIL GUIDE',
        '==================================================',
        '',
        '6 NON-NEGOTIABLE PRE-PUBLISH RULES:',
        ...CMS_MISTAKES.map(m => `  • ${m.title} (${m.category}): ${m.why}`),
        '',
        'CURRENT APPROVAL ROUTING CHECK:',
        `  Decision: ${route.badge}`,
        `  Action: ${route.title}`,
        ...route.steps.map((s, i) => `  ${i + 1}. ${s}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Guide ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
