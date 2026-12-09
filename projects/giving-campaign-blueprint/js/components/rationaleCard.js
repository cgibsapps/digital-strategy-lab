import { escapeHtml } from '../utils/helpers.js';

export function renderRationaleCard(container, { campaign, viewMode, selectedModuleId }) {
    if (!container || !campaign) return;

    if (viewMode === 'before') {
        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="rationaleHeading" class="panel-title">2. Why We Redesign Beyond the Flyer</h2>
                <span class="badge badge-amber">Conversion Opportunity</span>
            </div>
            <div class="rationale-hero">
                <p class="rationale-hero-eyebrow">${escapeHtml(campaign.label)} &bull; Strategic Shift</p>
                <h3>From Logistics Notice to Repeatable Donor Journey</h3>
                <p>Target Audience: ${escapeHtml(campaign.audience)}. Goal: ${escapeHtml(campaign.goal)}.</p>
            </div>
            <div class="rationale-block">
                <strong>The Strategic Upgrade</strong>
                <p>Switch back to <strong>Donor Storytelling Hub (Upgraded)</strong> to inspect how modular Drupal storytelling blocks turn email and social clicks into measurable gifts and registrations.</p>
            </div>
        `;
        return;
    }

    const mod = campaign.modules.find(m => m.id === selectedModuleId) || campaign.modules[0];

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="rationaleHeading" class="panel-title">2. Why This Creative Choice Works</h2>
            <span class="badge badge-green">UX &amp; Donor Reasoning</span>
        </div>

        <div class="rationale-hero">
            <p class="rationale-hero-eyebrow">${escapeHtml(mod.slot)}</p>
            <h3>${escapeHtml(mod.title)}</h3>
            <p>${escapeHtml(mod.whyWorks)}</p>
        </div>

        <div class="rationale-block">
            <strong>User Behavior Insight</strong>
            <p>${escapeHtml(mod.behaviorInsight)}</p>
        </div>

        <div class="rationale-block">
            <strong>Cross-Channel Asset Reusability (Email &amp; Social)</strong>
            <p>${escapeHtml(mod.reusability)}</p>
        </div>

        <div class="rationale-block" style="margin-bottom:0;">
            <strong>GA4 &amp; Fundraising KPI to Track</strong>
            <p>${escapeHtml(mod.kpi)}</p>
        </div>
    `;
}
