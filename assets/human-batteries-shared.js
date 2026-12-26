/**
 * Our Human Batteries — Shared EnergyProfile State, Calendar (.ics) Exporter & Utilities
 * Synchronizes Wake Time, Bedtime, Chronotype, Caffeine Metabolism, and Life Stress
 * across all 8 modules privately via browser localStorage.
 */
(function initHumanBatteriesShared() {
    'use strict';

    const PROFILE_KEY = 'our_human_batteries_profile_v1';
    const SUITE_CTX_KEY = 'cgibsonlab_suite_ctx_our-human-batteries_v1';

    const DEFAULT_PROFILE = {
        wakeTimeMin: 420,        // 7:00 AM
        bedTimeMin: 1380,        // 11:00 PM
        chronotype: 'intermediate', // 'early' | 'intermediate' | 'late'
        caffeineHalfLifeHrs: 5.0,   // 3.5 | 5.0 | 7.5
        weeklyBaseLoad: 280,     // Chronic weekly sRPE-min units
        lifeStressLevel: 'normal'   // 'calm' | 'normal' | 'high'
    };

    const listeners = new Set();

    function clamp(v, lo, hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    function formatTime(mins) {
        const m = ((Math.round(mins) % 1440) + 1440) % 1440;
        const h24 = Math.floor(m / 60);
        const mm = m % 60;
        const suffix = h24 >= 12 ? 'PM' : 'AM';
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`;
    }

    function formatTime24(mins) {
        const m = ((Math.round(mins) % 1440) + 1440) % 1440;
        const h24 = Math.floor(m / 60);
        const mm = m % 60;
        return `${String(h24).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    }

    function parseTime24(str, fallbackMin) {
        if (!str || typeof str !== 'string' || !str.includes(':')) return fallbackMin;
        const parts = str.split(':');
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10);
        if (Number.isNaN(h) || Number.isNaN(m)) return fallbackMin;
        return clamp(h * 60 + m, 0, 1439);
    }

    function loadProfile() {
        try {
            const raw = localStorage.getItem(PROFILE_KEY);
            if (!raw) return { ...DEFAULT_PROFILE };
            const parsed = JSON.parse(raw);
            return {
                wakeTimeMin: Number.isFinite(parsed.wakeTimeMin) ? parsed.wakeTimeMin : DEFAULT_PROFILE.wakeTimeMin,
                bedTimeMin: Number.isFinite(parsed.bedTimeMin) ? parsed.bedTimeMin : DEFAULT_PROFILE.bedTimeMin,
                chronotype: ['early', 'intermediate', 'late'].includes(parsed.chronotype) ? parsed.chronotype : DEFAULT_PROFILE.chronotype,
                caffeineHalfLifeHrs: [3.5, 5.0, 7.5].includes(Number(parsed.caffeineHalfLifeHrs)) ? Number(parsed.caffeineHalfLifeHrs) : DEFAULT_PROFILE.caffeineHalfLifeHrs,
                weeklyBaseLoad: Number.isFinite(parsed.weeklyBaseLoad) ? clamp(parsed.weeklyBaseLoad, 80, 900) : DEFAULT_PROFILE.weeklyBaseLoad,
                lifeStressLevel: ['calm', 'normal', 'high'].includes(parsed.lifeStressLevel) ? parsed.lifeStressLevel : DEFAULT_PROFILE.lifeStressLevel
            };
        } catch {
            return { ...DEFAULT_PROFILE };
        }
    }

    function saveProfile(partial) {
        const next = { ...loadProfile(), ...partial };
        try {
            localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
            // Mirror human-readable summary into Workbench Notes drawer context
            const existingCtx = JSON.parse(localStorage.getItem(SUITE_CTX_KEY) || '{}');
            const chronoLabel = next.chronotype === 'early' ? 'Early Bird' : (next.chronotype === 'late' ? 'Night Owl' : 'Intermediate');
            const metaLabel = next.caffeineHalfLifeHrs <= 3.5 ? 'Fast (3.5h)' : (next.caffeineHalfLifeHrs >= 7.5 ? 'Slow (7.5h)' : 'Average (5h)');
            existingCtx.schedule = `${formatTime(next.wakeTimeMin)} wake / ${formatTime(next.bedTimeMin)} bed`;
            existingCtx.chronotype = chronoLabel;
            existingCtx.caffeine = metaLabel;
            localStorage.setItem(SUITE_CTX_KEY, JSON.stringify(existingCtx));
        } catch { /* ignore storage quota */ }
        listeners.forEach(fn => {
            try { fn(next); } catch { /* ignore */ }
        });
        return next;
    }

    function subscribeProfile(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
    }

    window.addEventListener('storage', (e) => {
        if (e.key === PROFILE_KEY) {
            const p = loadProfile();
            listeners.forEach(fn => {
                try { fn(p); } catch { /* ignore */ }
            });
        }
    });

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function formatIcsLocal(date) {
        return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}T${pad2(date.getHours())}${pad2(date.getMinutes())}00`;
    }

    function formatIcsUtc(date) {
        return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`;
    }

    function escapeIcsText(str) {
        return String(str || '')
            .replace(/\\/g, '\\\\')
            .replace(/;/g, '\\;')
            .replace(/,/g, '\\,')
            .replace(/\r?\n/g, '\\n');
    }

    function downloadICS(events, filename) {
        const list = Array.isArray(events) ? events : [events];
        const now = new Date();
        const stamp = formatIcsUtc(now);
        const lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//cgibsonlab.com//Our Human Batteries//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH'
        ];

        list.forEach((ev, idx) => {
            const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (ev.dayOffset || 0), ev.startHour || 9, ev.startMin || 0, 0);
            const end = new Date(start.getTime() + (ev.durationMin || 30) * 60000);
            lines.push('BEGIN:VEVENT');
            lines.push(`UID:hb-${Date.now()}-${idx}@cgibsonlab.com`);
            lines.push(`DTSTAMP:${stamp}`);
            lines.push(`DTSTART:${formatIcsLocal(start)}`);
            lines.push(`DTEND:${formatIcsLocal(end)}`);
            if (ev.rrule) lines.push(`RRULE:${ev.rrule}`);
            lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
            if (ev.description) lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
            lines.push('END:VEVENT');
        });

        lines.push('END:VCALENDAR');
        const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || 'our-human-batteries.ics';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async function copyText(text, btn, doneLabel) {
        const orig = btn ? btn.textContent : '';
        try {
            await navigator.clipboard.writeText(text);
            if (btn) btn.textContent = doneLabel || 'Copied ✓';
        } catch {
            if (btn) btn.textContent = 'Copy Failed';
        }
        if (btn) setTimeout(() => { btn.textContent = orig; }, 1800);
    }

    function renderProfileBar(mountEl, onUpdate) {
        if (!mountEl) return;

        function describe(p) {
            const chrono = p.chronotype === 'early' ? 'Early Bird' : (p.chronotype === 'late' ? 'Night Owl' : 'Intermediate');
            const meta = p.caffeineHalfLifeHrs <= 3.5 ? 'Fast 3.5h' : (p.caffeineHalfLifeHrs >= 7.5 ? 'Slow 7.5h' : 'Avg 5.0h');
            const stress = p.lifeStressLevel === 'high' ? 'High Stress' : (p.lifeStressLevel === 'calm' ? 'Calm Week' : 'Normal Stress');
            return `${formatTime(p.wakeTimeMin)} Wake · ${formatTime(p.bedTimeMin)} Bed · ${chrono} · ${meta} Half-Life · ${stress}`;
        }

        const p0 = loadProfile();
        mountEl.innerHTML = `
            <div class="hb-profile-strip" id="hbProfileStrip">
                <div class="hb-profile-summary" id="hbProfileSummaryRow">
                    <div class="hb-profile-summary-left">
                        <span class="hb-profile-badge">Shared Energy Profile</span>
                        <span class="hb-profile-readout" id="hbProfileReadout">${describe(p0)}</span>
                    </div>
                    <button type="button" class="hb-profile-toggle-btn" id="hbProfileToggleBtn" aria-expanded="false">Tune Baseline ▾</button>
                </div>
                <div class="hb-profile-editor" id="hbProfileEditor" hidden>
                    <div class="hb-field">
                        <label for="hbProfWake">Typical Wake Time</label>
                        <input type="time" id="hbProfWake" value="${formatTime24(p0.wakeTimeMin)}">
                    </div>
                    <div class="hb-field">
                        <label for="hbProfBed">Target Bedtime</label>
                        <input type="time" id="hbProfBed" value="${formatTime24(p0.bedTimeMin)}">
                    </div>
                    <div class="hb-field">
                        <label for="hbProfChrono">Chronotype</label>
                        <select id="hbProfChrono">
                            <option value="early"${p0.chronotype === 'early' ? ' selected' : ''}>Early Bird (−60m)</option>
                            <option value="intermediate"${p0.chronotype === 'intermediate' ? ' selected' : ''}>Intermediate (Baseline)</option>
                            <option value="late"${p0.chronotype === 'late' ? ' selected' : ''}>Night Owl (+75m)</option>
                        </select>
                    </div>
                    <div class="hb-field">
                        <label for="hbProfHalfLife">Caffeine Half-Life</label>
                        <select id="hbProfHalfLife">
                            <option value="3.5"${p0.caffeineHalfLifeHrs === 3.5 ? ' selected' : ''}>Fast (~3.5 hrs)</option>
                            <option value="5"${p0.caffeineHalfLifeHrs === 5 ? ' selected' : ''}>Average (~5.0 hrs)</option>
                            <option value="7.5"${p0.caffeineHalfLifeHrs === 7.5 ? ' selected' : ''}>Slow (~7.5 hrs)</option>
                        </select>
                    </div>
                    <div class="hb-field">
                        <label for="hbProfStress">Life Stress &amp; Sleep</label>
                        <select id="hbProfStress">
                            <option value="calm"${p0.lifeStressLevel === 'calm' ? ' selected' : ''}>Calm Week (7.5h+ sleep)</option>
                            <option value="normal"${p0.lifeStressLevel === 'normal' ? ' selected' : ''}>Normal Week</option>
                            <option value="high"${p0.lifeStressLevel === 'high' ? ' selected' : ''}>Brutal Deadline / Short Sleep</option>
                        </select>
                    </div>
                    <p class="hb-profile-note">Changes save privately in your browser and sync live across all 8 modules of Our Human Batteries.</p>
                </div>
            </div>
        `;

        const toggleBtn = mountEl.querySelector('#hbProfileToggleBtn');
        const summaryRow = mountEl.querySelector('#hbProfileSummaryRow');
        const editor = mountEl.querySelector('#hbProfileEditor');
        const readout = mountEl.querySelector('#hbProfileReadout');
        const wakeEl = mountEl.querySelector('#hbProfWake');
        const bedEl = mountEl.querySelector('#hbProfBed');
        const chronoEl = mountEl.querySelector('#hbProfChrono');
        const halfEl = mountEl.querySelector('#hbProfHalfLife');
        const stressEl = mountEl.querySelector('#hbProfStress');

        function toggleEditor() {
            const open = editor.hidden;
            editor.hidden = !open;
            toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggleBtn.textContent = open ? 'Done ▴' : 'Tune Baseline ▾';
        }

        summaryRow.addEventListener('click', (e) => {
            if (e.target === toggleBtn) return;
            toggleEditor();
        });
        toggleBtn.addEventListener('click', toggleEditor);

        function syncInputs(p) {
            readout.textContent = describe(p);
            wakeEl.value = formatTime24(p.wakeTimeMin);
            bedEl.value = formatTime24(p.bedTimeMin);
            chronoEl.value = p.chronotype;
            halfEl.value = String(p.caffeineHalfLifeHrs);
            stressEl.value = p.lifeStressLevel;
        }

        function handleEdit() {
            const updated = saveProfile({
                wakeTimeMin: parseTime24(wakeEl.value, 420),
                bedTimeMin: parseTime24(bedEl.value, 1380),
                chronotype: chronoEl.value,
                caffeineHalfLifeHrs: Number(halfEl.value),
                lifeStressLevel: stressEl.value
            });
            readout.textContent = describe(updated);
        }

        [wakeEl, bedEl, chronoEl, halfEl, stressEl].forEach(el => {
            el.addEventListener('change', handleEdit);
        });

        subscribeProfile((p) => {
            syncInputs(p);
            if (typeof onUpdate === 'function') onUpdate(p);
        });
    }

    function initEmbedDetection() {
        const params = new URLSearchParams(window.location.search);
        if (params.get('embed') === 'true') {
            document.body.classList.add('embed-mode');
        }
    }

    initEmbedDetection();

    window.HumanBatteries = {
        DEFAULT_PROFILE,
        clamp,
        formatTime,
        formatTime24,
        parseTime24,
        loadProfile,
        saveProfile,
        subscribeProfile,
        downloadICS,
        copyText,
        renderProfileBar
    };
})();
