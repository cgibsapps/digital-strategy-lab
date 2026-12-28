import { escapeHtml } from '../utils/circadianMath.js';

export function renderJetPlan(container, { homeTz, destTz, plan }) {
    if (!container || !plan) return;

    const dirLabel = plan.direction === 'eastbound'
        ? `Eastbound (+${plan.absShift}h Clock Advance — Harder Shift)`
        : plan.direction === 'westbound'
            ? `Westbound (-${plan.absShift}h Clock Delay — Easier Shift)`
            : 'Same Time Zone (0h Shift)';

    const cardsHtml = plan.schedule.map(day => `
        <article class="day-card ${day.cardCls}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                <span class="badge badge-slate">${escapeHtml(day.badge)}</span>
                <span style="font-size:0.74rem;color:var(--text-muted);font-weight:700;">${escapeHtml(day.dateIso)}</span>
            </div>
            <h3>${escapeHtml(day.phase)} (${escapeHtml(day.tzLabel)})</h3>
            <div class="habit-list">
                <div><strong>Target Wake:</strong> ${escapeHtml(day.wakeClock)}</div>
                <div><strong>Caffeine Cutoff (or Zero Caffeine Nap Window):</strong> ${escapeHtml(day.caffeineCutoff)} &bull; <em>Always pack real flight food so you are not stuck sleeping for dinner on long hauls.</em></div>
                <div><strong>Target Bedtime:</strong> ${escapeHtml(day.bedClock)}</div>
                <div style="padding-top:0.4rem;border-top:1px solid var(--border);"><strong>Light &amp; Strategy:</strong> ${escapeHtml(day.lightAdvice)}</div>
            </div>
        </article>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="jetPlanHead" class="panel-title">2. Your 5-Day Circadian Adaptation Roadmap</h2>
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" id="downloadIcsBtn">Download .ics Calendar File</button>
                <button type="button" class="btn-secondary" id="copyJetPlanBtn">Copy Text Schedule</button>
            </div>
        </div>

        <div class="shift-hero">
            <div>
                <div style="font-size:0.73rem;text-transform:uppercase;letter-spacing:0.06em;color:#93c5fd;font-weight:700;">
                    ${escapeHtml(dirLabel)}
                </div>
                <h3 style="font-size:1.2rem;margin:0.2rem 0 0.25rem;">
                    ${escapeHtml(homeTz.label.split('(')[0].trim())} &rarr; ${escapeHtml(destTz.label.split('(')[0].trim())}
                </h3>
                <p style="font-size:0.84rem;color:#cbd5e1;margin:0;">
                    Estimated natural adjustment time: <strong>~${plan.recoveryDays} day${plan.recoveryDays === 1 ? '' : 's'}</strong> (starting light shifts 2 days early cuts recovery roughly in half).
                </p>
            </div>
            <span class="badge ${plan.direction === 'eastbound' ? 'badge-amber' : 'badge-green'}">
                ${plan.absShift}h Difference
            </span>
        </div>

        <div class="days-grid">${cardsHtml}</div>
    `;
}
