export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export const CLICK_EVENTS = [
    { id: 'wildlife', label: 'Clicked Wildlife Feature' },
    { id: 'expeditions', label: 'Viewed Expeditions Pricing' },
    { id: 'checkout', label: 'Abandoned Sub Checkout' },
    { id: 'paywall', label: 'Hit 3-Article Paywall' },
    { id: 'dormant', label: 'No Clicks in 45 Days' }
];

export function evaluateJourney(state) {
    const events = state.events;
    const isSuppressed = state.emailsLast7d >= 4 && !events.includes('checkout');

    // Determine primary interest from website click data
    let interest = 'general';
    if (events.includes('expeditions')) interest = 'expeditions';
    else if (events.includes('wildlife')) interest = 'wildlife';

    // Select highest-priority triggered sequence
    let branchName = 'Weekly Editorial Digest (Batch)';
    let delay = 'Scheduled Friday 8:00 AM ET';
    let subject = 'This Week\'s Top Stories in Science, History & Exploration';
    let headline = 'Discover the Stories Readers Loved Most This Week';
    let offerText = 'Curated weekly journalism — zero extra promo noise.';
    let ctaLabel = 'Read Top Stories';
    let utmCampaign = 'weekly_digest_batch';
    let priority = 'Standard Batch';

    if (events.includes('checkout')) {
        branchName = 'Abandoned Checkout Recovery (High-Priority Trigger)';
        delay = '2 Hours After Checkout Exit';
        subject = 'Still Thinking It Over? Finish Unlocking Full Archive Access';
        headline = 'Your Digital + Print Subscription Cart Is Waiting';
        offerText = 'Save 25% on your first year — bypasses promo frequency cap because user initiated checkout.';
        ctaLabel = 'Complete My Membership';
        utmCampaign = 'trigger_abandoned_checkout_2h';
        priority = 'High-Priority Trigger (Overrides Cap)';
    } else if (state.tier === 'renewal') {
        branchName = 'At-Risk Renewal Save Sequence (14-Day Trigger)';
        delay = '14 Days Before Auto-Renewal';
        subject = 'Don\'t Lose Your 135-Year Archive & Member Benefits';
        headline = interest === 'wildlife'
            ? 'Keep Supporting Frontline Wildlife Reporting for $19/yr'
            : 'Lock In Your Loyal Member Renewal Rate Today';
        offerText = 'Personalized value recap showing top topics clicked this year + 1-click renewal.';
        ctaLabel = 'Keep My Membership';
        utmCampaign = 'trigger_renewal_save_14d';
        priority = 'Retention Trigger';
    } else if (events.includes('dormant')) {
        branchName = '45-Day Re-Engagement Sunset Check';
        delay = 'Day 45 of Zero Clicks';
        subject = 'Still Want Our Weekly Dispatch? Pick Your Favorite Topics';
        headline = 'Customize Your Inbox Frequency Before We Pause Sends';
        offerText = 'Protects sender reputation by letting unengaged readers pick 1 topic or opt down to monthly.';
        ctaLabel = 'Update My Topics';
        utmCampaign = 'trigger_winback_45d';
        priority = 'List-Health Trigger';
    } else if (events.includes('expeditions')) {
        branchName = 'Expeditions High-Intent Nurture Trigger';
        delay = '24 Hours After Pricing Page View';
        subject = 'Inside Our 2027 Small-Ship Voyages (Full Itinerary Inside)';
        headline = 'Explore the Galápagos & Arctic With Field Photographers';
        offerText = 'Triggered directly from website pricing-page click attribution — includes brochure PDF & advisor Q&A.';
        ctaLabel = 'View 2027 Voyages';
        utmCampaign = 'trigger_expeditions_nurture';
        priority = 'Behavioral Trigger';
    } else if (events.includes('paywall') && state.tier === 'free') {
        branchName = 'Paywall Conversion Trigger';
        delay = '4 Hours After 3rd Free Article';
        subject = 'You Reached Your Free Story Limit — Unlock Unlimited Access';
        headline = interest === 'wildlife'
            ? 'Unlock Every Wildlife Investigation for $2/Month'
            : 'Get Unlimited Science, Travel & History Reporting';
        offerText = 'Matches the exact topic category clicked before hitting the paywall.';
        ctaLabel = 'Start $2/Mo Trial';
        utmCampaign = 'trigger_paywall_convert';
        priority = 'Conversion Trigger';
    } else if (interest === 'wildlife') {
        branchName = 'Dynamic Interest-Personalized Dispatch';
        delay = 'Next Scheduled Send Window';
        subject = 'New From the Field: Rare Wildlife Photography You\'ll Love';
        headline = 'Behind the Lens: Tracking Snow Leopards & Coral Reefs';
        offerText = 'Liquid block automatically swaps Hero #1 to Wildlife based on recent site clicks.';
        ctaLabel = 'Explore Wildlife Stories';
        utmCampaign = 'dynamic_wildlife_dispatch';
        priority = 'Personalized Batch';
    }

    const liquidCode = `{% assign interest = {{custom_attribute.\${top_click_topic} | default: '${interest}'}} %}
{% if {{custom_attribute.\${emails_last_7d}}} >= 4 and campaign_priority != 'checkout' %}
  {% abort_message('Frequency cap reached (4+ sends in 7d)') %}
{% endif %}

{% if interest == 'expeditions' %}
  <h1>Explore the Galápagos &amp; Arctic With Field Photographers</h1>
{% elsif interest == 'wildlife' %}
  <h1>${headline}</h1>
{% else %}
  <h1>Discover the Stories Readers Loved Most This Week</h1>
{% endif %}
<a href="https://doomeristconsumerist.org/offer?utm_source=braze&utm_medium=email&utm_campaign=${utmCampaign}&utm_content={{interest}}">
  ${ctaLabel}
</a>`;

    return {
        isSuppressed,
        interest,
        branchName,
        delay,
        subject,
        headline,
        offerText,
        ctaLabel,
        utmCampaign,
        priority,
        liquidCode
    };
}

export function buildJourneySpecExport(state, res) {
    return [
        'BRAZE / ESP TRIGGERED JOURNEY & PERSONALIZATION SPEC',
        `Subscriber Tier: ${state.tier} | Emails Last 7d: ${state.emailsLast7d} | Active Click Signals: ${state.events.join(', ') || 'none'}`,
        '==================================================',
        `Delivery Decision: ${res.isSuppressed ? 'SUPPRESSED (Frequency Cap Guardrail Triggered)' : 'SEND CLEARED'}`,
        `Active Canvas Branch: ${res.branchName} (${res.priority})`,
        `Trigger Timing: ${res.delay}`,
        `Subject Line: ${res.subject}`,
        `Dynamic Hero: ${res.headline}`,
        `UTM Campaign Tag: ${res.utmCampaign}`,
        '',
        'LIQUID DYNAMIC BLOCK:',
        res.liquidCode,
        '',
        '(Simulated via cgibsonlab.com/projects/lifecycle-journey-studio/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Journey Spec ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
