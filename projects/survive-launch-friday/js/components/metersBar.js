export function renderMetersBar(container, stats) {
    if (!container) return;

    const meters = [
        { label: 'Team Sanity', val: stats.sanity },
        { label: 'Site Uptime', val: stats.uptime },
        { label: 'Stakeholder Calm', val: stats.calm }
    ];

    const toneFor = (v) => (v >= 70 ? 'good' : v >= 40 ? 'warn' : 'bad');

    container.innerHTML = `
        <div class="panel-title-row" style="margin-bottom:0.75rem;">
            <h2 id="metersHeading" class="panel-title">Live Launch-Day Survival Meters</h2>
            <button type="button" class="btn-ghost" data-action="restart-game">Restart at 4:15 PM</button>
        </div>
        <div class="meters-grid">
            ${meters.map(m => {
                const t = toneFor(m.val);
                return `
                    <div class="meter-box">
                        <div class="meter-top">
                            <span>${m.label}</span>
                            <span class="meter-num">${m.val} / 100</span>
                        </div>
                        <div class="meter-bar" role="progressbar" aria-label="${m.label}" aria-valuenow="${m.val}" aria-valuemin="0" aria-valuemax="100">
                            <div class="meter-fill ${t}" style="width:${m.val}%;"></div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}
