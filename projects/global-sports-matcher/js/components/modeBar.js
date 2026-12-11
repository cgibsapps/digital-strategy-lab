export function renderModeBar(container, mode) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row" style="margin-bottom:0;">
            <h2 id="modeBarHead" class="panel-title">Choose Your View</h2>
            <div class="mode-pills" role="group" aria-label="Tool mode">
                <button type="button" class="chip-btn" data-mode="matcher" aria-pressed="${mode === 'matcher' ? 'true' : 'false'}">Mode 1: Non-Sports Matcher</button>
                <button type="button" class="chip-btn" data-mode="explorer" aria-pressed="${mode === 'explorer' ? 'true' : 'false'}">Mode 2: Top 20 History &amp; Society Explorer</button>
            </div>
        </div>
    `;
}
