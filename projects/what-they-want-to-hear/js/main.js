(function () {
    'use strict';
    const DATA = window.ESSAY_03_DATA;

    const sheetEl = document.getElementById('artifactSheet');
    const badgeEl = document.getElementById('artifactBadge');
    const proseEl = document.getElementById('artifactProse');
    const signalVal = document.getElementById('meterSignalVal');
    const signalBar = document.getElementById('meterSignalBar');
    const fluffVal = document.getElementById('meterFluffVal');
    const fluffBar = document.getElementById('meterFluffBar');
    const trustVal = document.getElementById('meterTrustVal');

    function renderStage(idx) {
        const st = DATA.stages[Math.min(idx, DATA.stages.length - 1)];
        if (!st) return;

        document.body.classList.toggle('theme-fading', st.theme === 'fading');
        document.body.classList.toggle('theme-sterile', st.theme === 'sterile');
        if (sheetEl) sheetEl.classList.toggle('is-sterile', st.theme === 'sterile');

        if (badgeEl) badgeEl.textContent = st.badge;
        if (proseEl) {
            if (st.splitMode) {
                proseEl.innerHTML = `
                    <div class="fork-grid">
                        <div class="fork-pane is-bad">
                            <h4 style="color:#2563eb;">Prompted to Please</h4>
                            <p class="fork-prompt">${st.badPrompt}</p>
                            <p style="margin:0;">${st.badOutput}</p>
                        </div>
                        <div class="fork-pane is-good">
                            <h4 style="color:#C93B2B;">You Represented in the Draft</h4>
                            <p class="fork-prompt">${st.goodPrompt}</p>
                            <p style="margin:0;"><strong>${st.goodOutput}</strong></p>
                        </div>
                    </div>
                `;
            } else {
                proseEl.innerHTML = st.html;
            }
        }

        if (signalVal) signalVal.textContent = st.signal + '%';
        if (signalBar) {
            signalBar.style.width = st.signal + '%';
            signalBar.style.backgroundColor = st.signal > 70 ? '#2A7B56' : (st.signal > 35 ? '#D4882A' : '#3B82F6');
        }
        if (fluffVal) fluffVal.textContent = st.fluff + '%';
        if (fluffBar) {
            fluffBar.style.width = st.fluff + '%';
            fluffBar.style.backgroundColor = st.fluff > 50 ? '#C93B2B' : '#64748b';
        }
        if (trustVal) trustVal.textContent = st.trust;
    }

    window.ScrollCore.initEssay({
        slug: 'what-they-want-to-hear',
        trackSelector: '#voiceTrack',
        onBeatChange(idx) {
            renderStage(idx);
        }
    });

    // Final Screen Payoff: Put Yourself Back in the Draft
    const swState = {
        template: 'linkedin',
        detail: false,
        stand: false,
        clean: false
    };

    const outScore = document.getElementById('liveSignalScore');
    const outText = document.getElementById('liveOutputText');
    const copyChecklistBtn = document.getElementById('copyChecklistBtn');

    function renderSwitchboard() {
        const tpl = DATA.templates[swState.template];
        const activeCount = [swState.detail, swState.stand, swState.clean].filter(Boolean).length;
        const score = 16 + activeCount * 26;

        let assembled = '';
        if (activeCount === 0) {
            assembled = tpl.base;
        } else {
            const parts = [];
            if (swState.detail) parts.push(tpl.detail);
            else parts.push('We recently released a new update to support our audience.');
            if (swState.stand) parts.push(tpl.stand);
            if (swState.clean) parts.push(tpl.clean);
            else parts.push('Ultimately, it is designed to drive meaningful value across stakeholders.');
            assembled = parts.join(' ');
        }

        if (outScore) {
            outScore.textContent = `HUMAN SIGNAL: ${score}%`;
            outScore.style.color = score >= 85 ? '#2A7B56' : (score >= 45 ? '#B45309' : '#2563EB');
        }
        if (outText) outText.textContent = assembled;
    }

    document.querySelectorAll('[data-tpl]').forEach(btn => {
        btn.addEventListener('click', () => {
            swState.template = btn.dataset.tpl;
            document.querySelectorAll('[data-tpl]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            renderSwitchboard();
        });
    });

    document.querySelectorAll('[data-voice-switch]').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.voiceSwitch;
            swState[key] = !swState[key];
            btn.setAttribute('aria-pressed', String(swState[key]));
            const pill = btn.querySelector('.switch-pill');
            if (pill) pill.textContent = swState[key] ? 'ON' : 'OFF';
            renderSwitchboard();
        });
    });

    if (copyChecklistBtn) {
        copyChecklistBtn.addEventListener('click', () => {
            const checklist = `Keep Yourself Represented: AI Prompt Checklist (cgibsonlab.com/projects/what-they-want-to-hear/)\n1. Include one specific moment, date, or lesson only you actually lived through.\n2. State a real point of view that a smart peer could reasonably debate.\n3. Cut every safe filler phrase and decorative dash meant to sound polished.\n4. Treat AI as a tool to sharpen your thinking, never as a replacement for thinking yourself.`;
            window.ScrollCore.copyText(checklist, copyChecklistBtn, 'Checklist Copied');
        });
    }

    renderStage(0);
    renderSwitchboard();
})();
