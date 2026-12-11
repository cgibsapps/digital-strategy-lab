import { escapeHtml } from '../utils/athleteMath.js';

export function renderOutcomeCard(container, res) {
    if (!container || !res) return;

    const probStr = res.probPct >= 1 ? `${res.probPct.toFixed(2)}%` : `${res.probPct.toFixed(3)}%`;
    const injTone = res.injuryRisk >= 65 ? 'bad' : res.injuryRisk >= 40 ? 'warn' : 'good';
    const finTone = res.financialStrain >= 65 ? 'bad' : res.financialStrain >= 40 ? 'warn' : 'good';
    const lifeTone = res.lifeReadiness >= 65 ? 'good' : res.lifeReadiness >= 40 ? 'warn' : 'bad';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="outHead" class="panel-title">3. Live Career Odds &amp; Trade-Offs</h2>
            <button type="button" class="btn-primary" id="copyAthleteBtn">Copy Athlete Journey Report</button>
        </div>

        <div class="prob-hero">
            <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:#93c5fd;font-weight:700;">
                Estimated ${escapeHtml(res.sport.label)} Pro Probability
            </div>
            <div class="prob-big">${probStr} <span style="font-size:0.95rem;font-weight:600;color:#cbd5e1;">(~1 in ${res.oneIn.toLocaleString('en-US')})</span></div>
            <span class="badge badge-blue">${escapeHtml(res.tier)}</span>
        </div>

        <div class="meters-stack">
            <div class="m-row">
                <div class="m-top">
                    <span>Injury &amp; Burnout Risk (Lower is Better)</span>
                    <span>${res.injuryRisk} / 100</span>
                </div>
                <div class="m-track"><div class="m-fill ${injTone}" style="width:${res.injuryRisk}%;"></div></div>
            </div>

            <div class="m-row">
                <div class="m-top">
                    <span>Family Financial Strain (Lower is Better)</span>
                    <span>${res.financialStrain} / 100</span>
                </div>
                <div class="m-track"><div class="m-fill ${finTone}" style="width:${res.financialStrain}%;"></div></div>
            </div>

            <div class="m-row">
                <div class="m-top">
                    <span>Life-After-Sports Readiness (Higher is Better)</span>
                    <span>${res.lifeReadiness} / 100</span>
                </div>
                <div class="m-track"><div class="m-fill ${lifeTone}" style="width:${res.lifeReadiness}%;"></div></div>
            </div>
        </div>

        <div class="verdict-box">
            <strong>Reality Check:</strong> ${escapeHtml(res.summary)}
        </div>
    `;
}
