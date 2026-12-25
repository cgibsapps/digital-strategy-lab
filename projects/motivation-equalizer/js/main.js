(function () {
    'use strict';
    const { mountContextStrip, onContextChange, escapeHtml, renderHabitDrawer } = window.WPOS;

    const CHANNELS = [
        { key: 'pay', label: 'Fair Pay & Respect' },
        { key: 'autonomy', label: 'Creative Autonomy' },
        { key: 'teamwork', label: 'Real Teamwork' },
        { key: 'recognition', label: 'Visible Credit' },
        { key: 'timeoff', label: 'Flexibility / Time Off' },
        { key: 'goals', label: 'New Goals & Growth' }
    ];

    const PEOPLE = [
        {
            id: 'capped-builder',
            num: 'Ch 01',
            name: 'The Capped Builder',
            mgmtLabel: '“Coasting / checked out”',
            realDrain: 'Locked out of permissions, tools, and creative problem-solving—forced to do bare-minimum tickets.',
            target: { pay: 75, autonomy: 92, teamwork: 60, recognition: 82, timeoff: 70, goals: 90 }
        },
        {
            id: 'quiet-carrier',
            num: 'Ch 02',
            name: 'The Quiet Carrier',
            mgmtLabel: '“Suddenly burned out”',
            realDrain: 'Carried major wins for 2+ years on hollow thank-yous with zero credit or upward trajectory.',
            target: { pay: 90, autonomy: 72, teamwork: 68, recognition: 92, timeoff: 78, goals: 82 }
        },
        {
            id: 'clock-watcher',
            num: 'Ch 03',
            name: 'The Clock-Watcher',
            mgmtLabel: '“Not a team player”',
            realDrain: 'Commuting 60+ minutes to join virtual Zooms from a tense office with zero task-matched flexibility.',
            target: { pay: 74, autonomy: 84, teamwork: 58, recognition: 65, timeoff: 95, goals: 68 }
        },
        {
            id: 'cynical-vet',
            num: 'Ch 04',
            name: 'The Cynical Veteran',
            mgmtLabel: '“Negative attitude”',
            realDrain: 'Starved for genuine collaboration and a real shared mission beyond vague “hit $X” mandates.',
            target: { pay: 80, autonomy: 70, teamwork: 92, recognition: 80, timeoff: 68, goals: 78 }
        },
        {
            id: 'stalled-spec',
            num: 'Ch 05',
            name: 'The Stalled Specialist',
            mgmtLabel: '“Complacent”',
            realDrain: 'Pigeonholed into identical routine work with zero upskilling, mentorship, or fresh goals.',
            target: { pay: 76, autonomy: 78, teamwork: 70, recognition: 74, timeoff: 65, goals: 96 }
        }
    ];

    const PERK_NOTES = {
        pizza: 'Pizza Friday fired: 15 minutes of lukewarm cheese cannot fix a locked-keys job, a 2.5-year pay freeze, or zero trust. Signal clips into cynicism.',
        fun: 'Mandatory Fun fired: Forcing burned-out staff into awkward team-building games when real workload concerns go unanswered drains morale further.',
        peptalk: '“Try Harder & Hit $X” Pep Talk fired: Blaming staff for low energy while offering nothing to look forward to actively accelerates resignations.'
    };

    let activeId = 'capped-builder';
    let discovered = {};
    let faders = { pay: 35, autonomy: 30, teamwork: 40, recognition: 25, timeoff: 30, goals: 25 };
    let lastPerk = '';

    function getPerson() { return PEOPLE.find(p => p.id === activeId) || PEOPLE[0]; }

    function calcResonance(p) {
        const baselineLocked = faders.pay < 55;
        let diffSum = 0;
        CHANNELS.forEach(ch => { diffSum += Math.abs(faders[ch.key] - p.target[ch.key]); });
        const rawMatch = Math.max(8, Math.round(100 - (diffSum / (CHANNELS.length * 65)) * 100));
        const resonance = baselineLocked ? Math.min(44, rawMatch) : rawMatch;
        return { resonance, baselineLocked };
    }

    function renderWave(resonance, baselineLocked) {
        const pts = [];
        const color = baselineLocked ? '#b91c1c' : (resonance >= 78 ? '#1f5c43' : (resonance >= 55 ? '#b45309' : '#b91c1c'));
        const jitter = (100 - resonance) * 0.24;
        for (let x = 0; x <= 560; x += 8) {
            const t = x / 45;
            const cleanY = Math.sin(t) * (18 + resonance * 0.22);
            const noise = Math.sin(t * 7.3) * jitter + Math.cos(t * 13.1) * (jitter * 0.5);
            const y = 62 + cleanY + noise;
            pts.push(`${x},${y.toFixed(1)}`);
        }
        document.getElementById('meWaveStage').innerHTML = `
            <svg viewBox="0 0 560 124" role="img" aria-label="Team motivation resonance waveform">
                <rect width="560" height="124" fill="#181715" rx="8"/>
                <line x1="0" y1="62" x2="560" y2="62" stroke="rgba(255,255,255,0.14)" stroke-dasharray="4 4"/>
                <polyline fill="none" stroke="${color}" stroke-width="3" points="${pts.join(' ')}"/>
                <text x="14" y="22" fill="#e7e1d7" font-family="IBM Plex Mono, monospace" font-size="10.5">${baselineLocked ? 'BASELINE GATE LOCKED (PAY & RESPECT < 55)' : `RESONANCE MATCH: ${resonance}%`}</text>
            </svg>
        `;
    }

    function renderAll() {
        const p = getPerson();
        const isDisc = Boolean(discovered[p.id]);
        const { resonance, baselineLocked } = calcResonance(p);

        document.getElementById('mePersonBar').innerHTML = PEOPLE.map(item => `
            <button type="button" class="wp-case-btn" data-person="${item.id}" aria-pressed="${item.id === activeId}">
                <span class="wp-case-num">${item.num} ${discovered[item.id] ? '· 1:1 Done' : ''}</span>
                <span class="wp-case-title">${escapeHtml(item.name)}</span>
                <span class="wp-case-sub">Labeled: ${escapeHtml(item.mgmtLabel)}</span>
            </button>
        `).join('');

        document.querySelectorAll('[data-person]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeId = btn.dataset.person;
                lastPerk = '';
                renderAll();
            });
        });

        document.getElementById('meActiveName').textContent = `${p.num} · ${p.name}`;
        const cmp = document.getElementById('meLabelCompare');
        cmp.className = 'wp-callout ' + (isDisc ? 'is-good' : 'is-warn');
        cmp.innerHTML = isDisc
            ? `<strong>1:1 Discovery Unlocked:</strong> Management called it <em>${escapeHtml(p.mgmtLabel)}</em>. Real root drain: ${escapeHtml(p.realDrain)}`
            : `<strong>Management Assumption:</strong> ${escapeHtml(p.mgmtLabel)}. <em>Click “Ask, Don’t Guess” to uncover what actually drives this person (green target markers will appear on the console).</em>`;

        renderWave(resonance, baselineLocked);

        document.getElementById('meConsole').innerHTML = CHANNELS.map(ch => `
            <div class="me-ch">
                <span class="me-ch-lbl">${escapeHtml(ch.label)}</span>
                <input type="range" min="0" max="100" value="${faders[ch.key]}" data-fader="${ch.key}" aria-label="${escapeHtml(ch.label)}">
                <span class="me-ch-val">${faders[ch.key]}%</span>
                <span class="me-target-dot">${isDisc ? `Target: ${p.target[ch.key]}%` : 'Target: ???'}</span>
            </div>
        `).join('');

        document.querySelectorAll('[data-fader]').forEach(inp => {
            inp.addEventListener('input', () => {
                faders[inp.dataset.fader] = Number(inp.value);
                lastPerk = '';
                renderAll();
            });
        });

        const pill = document.getElementById('meStatusPill');
        pill.className = 'wp-pill ' + (!baselineLocked && resonance >= 78 ? 'is-good' : (resonance >= 55 ? 'is-warn' : 'is-bad'));
        pill.textContent = !baselineLocked && resonance >= 78 ? 'Hope Horizon Active' : (baselineLocked ? 'Baseline Broken' : 'Obligation Mode');

        document.getElementById('meKpis').innerHTML = `
            <div class="wp-kpi ${!baselineLocked && resonance >= 78 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Motivation Match</span>
                <span class="wp-kpi-val">${resonance}%</span>
                <span class="wp-kpi-sub">${!baselineLocked && resonance >= 78 ? 'Clean resonance' : 'Misaligned drivers'}</span>
            </div>
            <div class="wp-kpi ${baselineLocked ? 'is-bad' : 'is-good'}">
                <span class="wp-kpi-label">Fairness Floor</span>
                <span class="wp-kpi-val">${baselineLocked ? 'LOCKED' : 'CLEAR'}</span>
                <span class="wp-kpi-sub">Needs Fair Pay &amp; Respect ≥ 55%</span>
            </div>
        `;

        const gate = document.getElementById('meGateCallout');
        if (baselineLocked) {
            gate.className = 'wp-callout is-bad';
            gate.innerHTML = '<strong>Hardware Lock Triggered:</strong> You cannot EQ past a broken baseline. Until <em>Fair Pay &amp; Basic Respect</em> clears 55%, shiny goals and teamwork slogans will always clip into distortion.';
        } else if (resonance >= 78) {
            gate.className = 'wp-callout is-good';
            gate.innerHTML = `<strong>Frequency Matched for ${escapeHtml(p.name)}.</strong> Instead of guessing with generic morale perks, you listened individually and gave them something real to look forward to.`;
        } else {
            gate.className = 'wp-callout is-warn';
            gate.innerHTML = '<strong>Still Guessing:</strong> Dial the 6 faders toward this teammate’s actual priorities—or click <em>Ask, Don’t Guess</em> to see their real curve.';
        }

        const pf = document.getElementById('mePerkFeedback');
        if (lastPerk) {
            pf.hidden = false;
            pf.innerHTML = `<strong>Blanket Perk Result:</strong> ${escapeHtml(PERK_NOTES[lastPerk])}`;
        } else {
            pf.hidden = true;
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);

        document.getElementById('meAskBtn').addEventListener('click', () => {
            discovered[activeId] = true;
            renderAll();
        });
        document.getElementById('meMatchBtn').addEventListener('click', () => {
            const p = getPerson();
            discovered[p.id] = true;
            faders = { ...p.target };
            lastPerk = '';
            renderAll();
        });
        document.querySelectorAll('[data-perk]').forEach(btn => {
            btn.addEventListener('click', () => {
                lastPerk = btn.dataset.perk;
                faders.recognition = Math.max(15, faders.recognition - 6);
                renderAll();
            });
        });

        renderHabitDrawer('habitDrawerMount', 'Tailored Motivation Discovery Script', [
            {
                title: '5-Question Quarterly Motivation Check-In',
                note: 'Ask directly instead of assuming everyone runs on the same fuel.',
                body: `QUARTERLY ENERGY CHECK-IN (15 MIN 1:1)\n1. Which 2 hours of work last month gave you genuine energy?\n2. What recurring friction is quietly draining you right now?\n3. What skill or project do you actually want to look forward to next quarter?\n4. Which recognition feels real to you (public room credit, autonomy, comp, flexibility)?\n5. What is one obstacle I can remove for you this month?`
            }
        ]);

        renderAll();
    });
})();
