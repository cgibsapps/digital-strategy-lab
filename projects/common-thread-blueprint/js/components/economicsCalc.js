import { DC_VENUE_PRESETS } from "../data/blueprintData.js";
import { calculateEconomics } from "../services/economicsEngine.js";
import { escapeHtml, formatCurrency, copyToClipboard, downloadJson } from "../utils/helpers.js";

export function renderEconomicsCalc(container, state, handlers) {
    const e = state.econ;
    const res = calculateEconomics(e);
    const totalForBar = Math.max(1, res.grossRevenue);
    const venuePct = Math.min(100, (res.venueFee / totalForBar) * 100);
    const hostPct = Math.min(100, (res.hostStipend / totalForBar) * 100);
    const varPct = Math.min(100, ((res.activityCost + res.verificationCost + res.processingFees) / totalForBar) * 100);
    const profitPct = Math.max(0, (res.netProfit / totalForBar) * 100);

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Section 4 &bull; Washington, DC Pilot Economics</span>
                <h2 id="economicsHeading">Curated Event Unit Economics &amp; Logistics Modeler</h2>
                <p>Start as a curated, per-event DC service before building a self-serve host marketplace. Test real neighborhood venue numbers below.</p>
            </div>
        </div>

        <div class="ct-pill-group" role="group" aria-label="DC Neighborhood Venue Presets" style="margin-bottom: 1.25rem;">
            ${DC_VENUE_PRESETS.map((p) => `
                <button type="button"
                    class="ct-btn-pill ${state.activePreset === p.id ? "is-selected" : ""}"
                    data-preset="${p.id}">
                    ${escapeHtml(p.label)}
                </button>
            `).join("")}
        </div>

        <div class="econ-grid">
            <div class="econ-controls">
                <div class="control-row">
                    <div class="control-label-row">
                        <label>Pool Size (Room Cap)</label>
                        <span class="control-val">${e.poolSize} attendees (${e.poolSize / 2} rounds)</span>
                    </div>
                    <div class="ct-pill-group">
                        <button type="button" class="ct-btn-pill ${e.poolSize === 16 ? "is-selected" : ""}" data-pool="16">16 Seats (Standard)</button>
                        <button type="button" class="ct-btn-pill ${e.poolSize === 24 ? "is-selected" : ""}" data-pool="24">24 Seats (DC Max)</button>
                    </div>
                    <span class="control-hint">Capping at 24 avoids dating choice overload while keeping energy lively.</span>
                </div>

                <div class="control-row">
                    <div class="control-label-row">
                        <label for="ticketPriceRange">Ticket Price per Attendee</label>
                        <span class="control-val">$${e.ticketPrice}</span>
                    </div>
                    <input id="ticketPriceRange" type="range" min="25" max="65" step="1" value="${e.ticketPrice}">
                    <span class="control-hint">Paid upfront tickets keep DC no-show rates under 8% vs. 35%+ for free RSVPs.</span>
                </div>

                <div class="control-row">
                    <div class="control-label-row">
                        <label for="venueFeeRange">Venue Space Fee / Minimum Gap</label>
                        <span class="control-val">$${e.venueFee}</span>
                    </div>
                    <input id="venueFeeRange" type="range" min="0" max="500" step="10" value="${e.venueFee}">
                    <span class="control-hint">Many DC bars waive room fees on Tue–Thu nights when 16–24 locals buy drinks.</span>
                </div>

                <div class="control-row">
                    <div class="control-label-row">
                        <label for="activityCostRange">Post-Date Group Activity Supplies / Snacks (per seat)</label>
                        <span class="control-val">$${e.activityPerPerson}</span>
                    </div>
                    <input id="activityCostRange" type="range" min="0" max="20" step="1" value="${e.activityPerPerson}">
                </div>

                <div class="control-row">
                    <div class="control-label-row">
                        <label for="hostStipendRange">On-Site Host &amp; Door Check-In Stipend</label>
                        <span class="control-val">$${e.hostStipend}</span>
                    </div>
                    <input id="hostStipendRange" type="range" min="0" max="350" step="10" value="${e.hostStipend}">
                </div>

                <div class="control-row">
                    <div class="control-label-row">
                        <label for="noShowRange">Expected Flake / No-Show Buffer</label>
                        <span class="control-val">${e.noShowPct}% (~${res.standbyRecommended} standby locals)</span>
                    </div>
                    <input id="noShowRange" type="range" min="0" max="20" step="1" value="${e.noShowPct}">
                    <span class="control-hint">Keep ${res.standbyRecommended} verified DC standby guests ready for discounted day-of seats.</span>
                </div>
            </div>

            <div>
                <div class="kpi-grid">
                    <div class="kpi-card">
                        <span class="kpi-label">Gross Ticket Revenue</span>
                        <div class="kpi-value">${formatCurrency(res.grossRevenue)}</div>
                        <div class="kpi-sub">${e.poolSize} tickets &times; $${e.ticketPrice}</div>
                    </div>
                    <div class="kpi-card ${res.netProfit >= 0 ? "is-profit" : "is-warning"}">
                        <span class="kpi-label">Net Contribution / Night</span>
                        <div class="kpi-value">${formatCurrency(res.netProfit)}</div>
                        <div class="kpi-sub">${res.marginPct.toFixed(1)}% operating margin</div>
                    </div>
                    <div class="kpi-card">
                        <span class="kpi-label">Break-Even Threshold</span>
                        <div class="kpi-value">${res.breakEvenSeats} / ${e.poolSize} seats</div>
                        <div class="kpi-sub">All-in cost: $${res.costPerSeat.toFixed(2)} / seat</div>
                    </div>
                    <div class="kpi-card">
                        <span class="kpi-label">4-Night Monthly Run-Rate</span>
                        <div class="kpi-value">${formatCurrency(res.monthlyRunRate)}</div>
                        <div class="kpi-sub">Weekly Thursday cadence in DC</div>
                    </div>
                </div>

                <div class="phone-card">
                    <strong>Revenue Split Breakdown (Per Event Night)</strong>
                    <div class="stacked-bar" role="img" aria-label="Cost and profit breakdown bar">
                        <div class="bar-seg" style="width:${venuePct.toFixed(1)}%; background:var(--ct-primary);" title="Venue Fee"></div>
                        <div class="bar-seg" style="width:${hostPct.toFixed(1)}%; background:var(--ct-highlight);" title="Host Stipend"></div>
                        <div class="bar-seg" style="width:${varPct.toFixed(1)}%; background:var(--ct-accent);" title="Activity, Verification & Fees"></div>
                        <div class="bar-seg" style="width:${profitPct.toFixed(1)}%; background:var(--ct-secondary);" title="Net Contribution"></div>
                    </div>
                    <div class="bar-legend">
                        <span><span class="legend-dot" style="background:var(--ct-primary);"></span>Venue ${formatCurrency(res.venueFee)}</span>
                        <span><span class="legend-dot" style="background:var(--ct-highlight);"></span>Host ${formatCurrency(res.hostStipend)}</span>
                        <span><span class="legend-dot" style="background:var(--ct-accent);"></span>Activity + Verify + Stripe ${formatCurrency(res.activityCost + res.verificationCost + res.processingFees)}</span>
                        <span><span class="legend-dot" style="background:var(--ct-secondary);"></span>Net ${formatCurrency(Math.max(0, res.netProfit))}</span>
                    </div>
                    <p class="phone-sub">
                        <strong>Logistics verdict:</strong> ${res.netProfit >= 150
                            ? `Healthy neighborhood pilot economics—covers a paid host, verification checks ($${e.verificationPerPerson.toFixed(2)}/seat), and group activity while leaving ${formatCurrency(res.netProfit)}/night to reinvest into venue perks or referrals.`
                            : res.netProfit >= 0
                                ? `Near break-even (${formatCurrency(res.netProfit)}/night). Negotiating a waived off-peak Thursday venue fee or bumping tickets by $4–$6 creates real cushion.`
                                : `Currently underwater by ${formatCurrency(Math.abs(res.netProfit))}. Lower the fixed venue fee (use an off-peak Tue/Thu bar spend guarantee) or shift to a 24-seat room.`}
                    </p>
                </div>

                <div class="export-bar">
                    <button type="button" id="copyBriefBtn" class="ct-btn-primary">Copy DC Pilot Business Brief</button>
                    <button type="button" id="downloadEconBtn" class="ct-btn-secondary">Download Spec JSON</button>
                    <span id="econCopyStatus" class="copy-status" aria-live="polite"></span>
                </div>
            </div>
        </div>
    `;

    container.querySelectorAll("[data-preset]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onPreset(btn.dataset.preset));
    });
    container.querySelectorAll("[data-pool]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onUpdate("poolSize", Number(btn.dataset.pool)));
    });
    const bindRange = (id, key) => {
        const el = container.querySelector(id);
        if (el) el.addEventListener("input", () => handlers.onUpdate(key, Number(el.value)));
    };
    bindRange("#ticketPriceRange", "ticketPrice");
    bindRange("#venueFeeRange", "venueFee");
    bindRange("#activityCostRange", "activityPerPerson");
    bindRange("#hostStipendRange", "hostStipend");
    bindRange("#noShowRange", "noShowPct");

    container.querySelector("#copyBriefBtn").addEventListener("click", async () => {
        const brief = [
            "COMMON THREAD — WASHINGTON, DC PILOT BUSINESS BRIEF",
            "===================================================",
            "Format: Photo-blind, soft-75% compatibility speed-dating pool + pre-arranged group activity",
            "Trust Layer: SMS/21+ gate + vault-only solo face photo & active liveness + host door check-in",
            "",
            `Room Config: ${e.poolSize} seats (${e.poolSize / 2} rounds) @ $${e.ticketPrice}/ticket`,
            `Gross Ticket Revenue: ${formatCurrency(res.grossRevenue)}`,
            `Fixed Costs (Venue $${e.venueFee} + Host $${e.hostStipend}): ${formatCurrency(res.fixedCosts)}`,
            `Variable Costs (Activity + Verification + Processing): ${formatCurrency(res.activityCost + res.verificationCost + res.processingFees)}`,
            `Net Contribution / Night: ${formatCurrency(res.netProfit)} (${res.marginPct.toFixed(1)}% margin)`,
            `Break-Even Threshold: ${res.breakEvenSeats} of ${e.poolSize} seats`,
            `Recommended Standby Pool (${e.noShowPct}% flake buffer): ${res.standbyRecommended} verified locals`,
            `Projected Monthly Run-Rate (4 DC nights/mo): ${formatCurrency(res.monthlyRunRate)}`,
            "",
            "Next Step: Validate matching math in /projects/common-thread-simulator/ and run a 16-seat beta with /projects/common-thread-pilot/."
        ].join("\n");
        await copyToClipboard(brief);
        const status = container.querySelector("#econCopyStatus");
        status.textContent = "Copied DC Pilot Brief to clipboard!";
        setTimeout(() => { status.textContent = ""; }, 2600);
    });

    container.querySelector("#downloadEconBtn").addEventListener("click", () => {
        downloadJson("common-thread-dc-pilot-economics.json", { inputs: e, outputs: res });
    });
}
