(function () {
    'use strict';
    const { mountContextStrip, onContextChange, escapeHtml, renderHabitDrawer } = window.WPOS;

    const TRIGGERS = [
        { id: 'music', title: '01 · Joy Policing (The Music Check)', bad: 'Leader marches out to kill quiet morale-boosting music instead of closing their office door.', good: 'Leader closes door or agrees on shared quiet hours, managing noise without policing joy.' },
        { id: 'tryharder', title: '02 · The “Try Harder” Deflection', bad: 'Underpaid staff raise legitimate workload concerns and are scolded to “do your part.”', good: 'Leadership answers real constraints honestly without guilt-tripping staff.' },
        { id: 'hypocrisy', title: '03 · Mission Hypocrisy', bad: 'Insecure leaders mock degrees or caring about education inside a university.', good: 'Credentials, curiosity, and expertise are treated as institutional assets.' },
        { id: 'cliques', title: '04 · Survival Siloing', bad: 'Coworkers huddle into tight protective pods just to survive neglect and mean-girls politics.', good: 'Impartial standards & visible appreciation turn defensive pods into genuine teamwork.' }
    ];

    const STANDARDS = [
        { id: 'door', title: 'Manage Noise, Not Morale', desc: 'Close the office door or set fair shared norms instead of punishing harmless morale boosters.' },
        { id: 'honest', title: 'Ban “Try Harder” Guilt Deflections', desc: 'Answer pay, staffing, and capacity concerns like an adult, never with condescension.' },
        { id: 'respect', title: 'Respect Craft & Credentials', desc: 'Never belittle staff expertise or education because of leadership insecurity.' },
        { id: 'impartial', title: 'Unbiased Day-1 Peer Standards', desc: 'Address genuine peer gossip or turf wars early and impartially, without playing favorites.' }
    ];

    let doorClosed = false;
    let cliquesConnected = false;
    let activeTrig = 'music';
    let stds = { door: false, honest: false, respect: false, impartial: false };

    function renderAll() {
        const onCount = Object.values(stds).filter(Boolean).length;
        const healthy = onCount >= 3;
        const effectiveDoorClosed = doorClosed || stds.door;

        const doorBtn = document.getElementById('cdDoorBtn');
        doorBtn.textContent = effectiveDoorClosed ? 'Exec Door: Closed ✓' : 'Exec Door: Wide Open';

        const connBtn = document.getElementById('cdConnectBtn');
        connBtn.textContent = cliquesConnected ? 'Cliques Connected ✓' : 'Connect Two Cliques ↔';

        // Floorplan SVG
        const wallStroke = healthy ? '#1f5c43' : '#b91c1c';
        const wallDash = healthy ? '4 4' : '';
        const podFill = healthy ? '#e8f4ee' : '#fff5f5';
        const svg = `
        <svg viewBox="0 0 640 280" role="img" aria-label="Office floorplan showing leadership office and three staff desk pods">
            <rect width="640" height="280" rx="10" fill="#fcfaf6"/>
            <!-- Corner Leadership Office -->
            <rect x="20" y="18" width="210" height="100" rx="10" fill="${healthy ? '#eef1fb' : '#fee2e2'}" stroke="${healthy ? '#374999' : '#b91c1c'}" stroke-width="2"/>
            <text x="34" y="42" fill="#181715" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700">LEADERSHIP OFFICE</text>
            <text x="34" y="64" fill="#57534e" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700">${healthy ? 'Calm, impartial standards' : 'Mean-girls clique · frowning'}</text>
            <text x="34" y="84" fill="${effectiveDoorClosed ? '#1f5c43' : '#b91c1c'}" font-family="IBM Plex Mono, monospace" font-size="10">${effectiveDoorClosed ? 'DOOR CLOSED (Respects floor)' : 'DOOR OPEN (Policing music)'}</text>
            <!-- Door Hinge -->
            <line x1="230" y1="74" x2="${effectiveDoorClosed ? '230' : '256'}" y2="${effectiveDoorClosed ? '110' : '98'}" stroke="#181715" stroke-width="5" stroke-linecap="round"/>

            <!-- Three Desk Pods -->
            <g transform="translate(280, 24)">
                <rect width="155" height="90" rx="10" fill="${podFill}" stroke="${wallStroke}" stroke-width="1.8" stroke-dasharray="${wallDash}"/>
                <text x="14" y="30" fill="#181715" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="700">POD A · DIGITAL</text>
                <text x="14" y="52" fill="#57534e" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5">${healthy ? 'Open collab & music OK' : 'Huddled survival clique'}</text>
                <text x="14" y="72" fill="${healthy ? '#1f5c43' : '#b91c1c'}" font-family="IBM Plex Mono, monospace" font-size="10">${healthy ? 'Trust: High' : '“Turn that off!”'}</text>
            </g>

            <g transform="translate(465, 24)">
                <rect width="155" height="90" rx="10" fill="${podFill}" stroke="${wallStroke}" stroke-width="1.8" stroke-dasharray="${wallDash}"/>
                <text x="14" y="30" fill="#181715" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="700">POD B · EVENTS</text>
                <text x="14" y="52" fill="#57534e" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5">${healthy ? 'Shared wins & trust' : 'Isolated protective pod'}</text>
                <text x="14" y="72" fill="${healthy ? '#1f5c43' : '#b91c1c'}" font-family="IBM Plex Mono, monospace" font-size="10">${healthy ? 'Trust: High' : '“Try harder!”'}</text>
            </g>

            <g transform="translate(365, 162)">
                <rect width="180" height="92" rx="10" fill="${podFill}" stroke="${wallStroke}" stroke-width="1.8" stroke-dasharray="${wallDash}"/>
                <text x="14" y="30" fill="#181715" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="700">POD C · OPS &amp; DATA</text>
                <text x="14" y="52" fill="#57534e" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5">${healthy ? 'Partnering cleanly' : 'Comparing survival notes'}</text>
                <text x="14" y="72" fill="${healthy ? '#1f5c43' : '#b91c1c'}" font-family="IBM Plex Mono, monospace" font-size="10">${healthy ? 'Trust: High' : '“Same story here.”'}</text>
            </g>

            <!-- Cross-Clique Bridge -->
            ${(cliquesConnected || healthy) ? `
                <line x1="435" y1="68" x2="465" y2="68" stroke="#374999" stroke-width="3.5"/>
                <line x1="358" y1="114" x2="420" y2="162" stroke="#374999" stroke-width="3.5"/>
                <line x1="535" y1="114" x2="495" y2="162" stroke="#374999" stroke-width="3.5"/>
                <rect x="20" y="162" width="315" height="92" rx="10" fill="${healthy ? '#e8f4ee' : '#fef3c7'}" stroke="${healthy ? '#1f5c43' : '#b45309'}" stroke-width="1.5"/>
                <text x="34" y="188" fill="${healthy ? '#1f5c43' : '#b45309'}" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="700">${healthy ? 'CROSS-TEAM TRUST RESTORED' : 'CROSS-CLIQUE REALITY CHECK'}</text>
                <text x="34" y="212" fill="#181715" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="700">${healthy ? 'Walls dropped, pods work as one team.' : '“Wait, they told YOUR pod the exact'}</text>
                <text x="34" y="230" fill="#181715" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="700">${healthy ? 'Energy stays focused on craft.' : 'same thing?! It’s not us, it’s leadership.”'}</text>
            ` : `
                <rect x="20" y="162" width="315" height="92" rx="10" fill="#f3efe8" stroke="#d4cbc0" stroke-width="1.3" stroke-dasharray="5 4"/>
                <text x="34" y="192" fill="#57534e" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600">SILOED SURVIVAL MODE</text>
                <text x="34" y="216" fill="#181715" font-family="Plus Jakarta Sans, sans-serif" font-size="12">Click “Connect Two Cliques” above to see what</text>
                <text x="34" y="234" fill="#181715" font-family="Plus Jakarta Sans, sans-serif" font-size="12">happens when isolated pods finally compare notes.</text>
            `}
        </svg>`;
        document.getElementById('cdFloorSvg').innerHTML = svg;

        // Reveal Callout
        const rev = document.getElementById('cdCliqueReveal');
        const tr = TRIGGERS.find(t => t.id === activeTrig) || TRIGGERS[0];
        if (healthy) {
            rev.className = 'wp-callout is-good';
            rev.innerHTML = `<strong>Adult Standards Active (${escapeHtml(tr.title)}):</strong> ${escapeHtml(tr.good)}`;
        } else if (cliquesConnected) {
            rev.className = 'wp-callout is-warn';
            rev.innerHTML = `<strong>What Leadership Calls “Cliques &amp; Complaining” vs. Reality:</strong> When pods finally meet and compare notes, they realize they aren’t being petty, they are all enduring the same top-down neglect. (${escapeHtml(tr.bad)})`;
        } else {
            rev.className = 'wp-callout is-bad';
            rev.innerHTML = `<strong>Active Culture Leak (${escapeHtml(tr.title)}):</strong> ${escapeHtml(tr.bad)}`;
        }

        // Triggers
        document.getElementById('cdTriggerGrid').innerHTML = TRIGGERS.map(t => `
            <button type="button" class="cd-trig-btn ${healthy ? 'is-healed' : (t.id === activeTrig ? 'is-fired' : '')}" data-trig="${t.id}">
                <strong>${escapeHtml(t.title)}</strong>
                <span>${escapeHtml(healthy ? t.good : t.bad)}</span>
            </button>
        `).join('');

        document.querySelectorAll('[data-trig]').forEach(btn => {
            btn.addEventListener('click', () => { activeTrig = btn.dataset.trig; renderAll(); });
        });

        // KPIs & Standards
        const roomEnergy = Math.min(95, 22 + onCount * 18 + (effectiveDoorClosed ? 6 : 0));
        const credGap = Math.max(5, 86 - onCount * 20);
        const pill = document.getElementById('cdStatusPill');
        pill.className = 'wp-pill ' + (healthy ? 'is-good' : (onCount >= 2 ? 'is-warn' : 'is-bad'));
        pill.textContent = healthy ? 'Healthy Trust' : (onCount >= 2 ? 'Stabilizing' : 'Survival Cliques');

        document.getElementById('cdKpis').innerHTML = `
            <div class="wp-kpi ${roomEnergy >= 72 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Floor Energy &amp; Safety</span>
                <span class="wp-kpi-val">${roomEnergy}/100</span>
                <span class="wp-kpi-sub">${effectiveDoorClosed ? 'Harmless joy protected' : 'Policed from upstairs'}</span>
            </div>
            <div class="wp-kpi ${credGap <= 25 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Leadership Credibility Gap</span>
                <span class="wp-kpi-val">${credGap}%</span>
                <span class="wp-kpi-sub">${credGap <= 25 ? 'Walks the mission talk' : 'Hypocrisy eroding trust'}</span>
            </div>
        `;

        document.getElementById('cdStandards').innerHTML = STANDARDS.map(s => {
            const on = Boolean(stds[s.id]);
            return `
                <button type="button" class="wp-switch-card ${on ? 'is-on' : ''}" data-std="${s.id}" aria-pressed="${on}">
                    <span class="wp-switch-copy">
                        <strong>${escapeHtml(s.title)}</strong>
                        <span>${escapeHtml(s.desc)}</span>
                    </span>
                    <span class="wp-toggle-pill" aria-hidden="true"></span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('[data-std]').forEach(btn => {
            btn.addEventListener('click', () => { stds[btn.dataset.std] = !stds[btn.dataset.std]; renderAll(); });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);
        document.getElementById('cdDoorBtn').addEventListener('click', () => { doorClosed = !doorClosed; renderAll(); });
        document.getElementById('cdConnectBtn').addEventListener('click', () => { cliquesConnected = !cliquesConnected; renderAll(); });

        renderHabitDrawer('habitDrawerMount', 'Root-Cause Culture Audit & Impartial Conflict Scripts', [
            {
                title: 'Leader Self-Check: Peer Drama or Leadership Symptom?',
                note: 'Run before blaming staff for “cliques” or “negativity.”',
                body: `BEFORE DISCIPLINING TEAM MORALE:\n1. Are staff forming cliques to bully others, or to survive feeling unappreciated?\n2. Have legitimate pay, workload, or permission concerns been ignored for 6+ months?\n3. Am I policing harmless morale (music, coffee chats) instead of fixing real bottlenecks?\n4. If genuine peer disrespect IS occurring, am I intervening privately, early, and impartially?`
            }
        ]);

        renderAll();
    });
})();
