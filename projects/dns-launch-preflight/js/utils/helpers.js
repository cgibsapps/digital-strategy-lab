import { HOSTS, EMAIL_SUITES, CUTOVER_STEPS } from '../data/dnsData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildClientLaunchNotice(state) {
    const host = HOSTS[state.hostId] || HOSTS.flywheel;
    const mail = EMAIL_SUITES[state.emailId] || EMAIL_SUITES.m365;
    return [
        `Subject: Launch Day Plan for ${state.domain} (Zero Email Disruption)`,
        '',
        `Hi ${state.clientContact || 'Team'},`,
        '',
        `We are excited to launch the new ${state.domain} website on ${state.launchWindow}! Here is a quick, plain-English rundown of what to expect behind the scenes:`,
        '',
        '• Zero Email Disruption: We are ONLY updating the website address pointers inside your domain registrar — we are not changing nameservers or touching any of your ' + mail.label + ' records.',
        `• Fast Cutover Window: Because we lowered the DNS cache timer (TTL) ahead of time, most visitors will see the new ${host.label} site within 15–60 minutes (occasionally up to a few hours depending on local internet providers).`,
        '• Post-Launch QA: As soon as the switch settles, we will verify your HTTPS security padlock, confirm Google indexing is enabled, and run live test submissions on your contact and donation forms.',
        '',
        'No action is needed from your team during the switch — we will send an "All Clear — We Are Live!" note as soon as every post-launch check is green.',
        '',
        'Best,',
        'Your Agency Web & Account Team'
    ].join('\n');
}

export function buildDevRunbook(state, liveDnsResult = null) {
    const host = HOSTS[state.hostId] || HOSTS.flywheel;
    const mail = EMAIL_SUITES[state.emailId] || EMAIL_SUITES.m365;
    const done = CUTOVER_STEPS.filter(s => state.checks[s.id]).length;
    return [
        `WORDPRESS LAUNCH RUNBOOK — ${state.domain.toUpperCase()}`,
        `Registrar: ${state.registrarId.toUpperCase()} | Host: ${host.label} | Protected Email: ${mail.label}`,
        `Target Window: ${state.launchWindow} | Checklist: ${done}/${CUTOVER_STEPS.length}`,
        '==================================================',
        '',
        'DNS RECORDS TO UPDATE (WEB ONLY):',
        `  - A (@) -> ${host.targetIp}`,
        `  - CNAME (www) -> ${state.domain}`,
        '',
        'PROTECTED RECORDS (DO NOT MODIFY / DO NOT SWAP NAMESERVERS):',
        ...mail.protectedRecords.map(r => `  - [${r.type}] ${r.host} -> ${r.value}`),
        '',
        `HOSTING NOTE: ${host.note}`,
        '',
        ...(liveDnsResult ? [
            `LIVE DNS AUDIT (${liveDnsResult.domain} @ ${liveDnsResult.checkedAt}):`,
            `  - Max Web TTL: ${liveDnsResult.diagnostics.maxWebTtl}s (${liveDnsResult.diagnostics.ttlOk ? 'Fast Cutover Ready' : 'LOWER TO 300s EARLY'})`,
            `  - Mail Provider: ${liveDnsResult.diagnostics.mailProvider.label} | SPF: ${liveDnsResult.diagnostics.hasSpf ? 'YES' : 'MISSING'} | DMARC: ${liveDnsResult.diagnostics.hasDmarc ? 'YES' : 'MISSING'}`,
            ''
        ] : []),
        'STAGING-TO-LIVE CHECKLIST:',
        ...CUTOVER_STEPS.map(s => `  [${state.checks[s.id] ? 'x' : ' '}] (${s.phase}) ${s.label}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel, successLabel = 'Copied ✓') {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = successLabel;
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
