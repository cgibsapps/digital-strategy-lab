import { DELIVERABLE_TYPES, REQUIRED_ASSETS } from '../data/intakeData.js';

export function evaluateIntake(state) {
    const typeObj = DELIVERABLE_TYPES[state.deliverableType] || DELIVERABLE_TYPES.landingPage;
    const applicableAssets = REQUIRED_ASSETS.filter(a => a.id !== 'givingUrl' || typeObj.needsGivingUrl);
    const missingAssets = applicableAssets.filter(a => !state.assets[a.id]);
    const readyCount = applicableAssets.length - missingAssets.length;

    const minRealisticDays = typeObj.standardDays + (missingAssets.length > 0 ? 2 : 0);
    const isRush = state.daysRequested < typeObj.standardDays;
    const hasMissing = missingAssets.length > 0;

    let status = 'green';
    let badge = 'Cleared for Production';
    let title = 'Ready to Schedule in Project Queue';
    let explanation = `All required assets are verified and the ${state.daysRequested}-business-day window fits our standard ${typeObj.standardDays}-day SLA (including Drupal build, mobile preview, and WCAG QA).`;

    if (hasMissing && isRush) {
        status = 'red';
        badge = 'Hold / Missing Blockers + Rush Risk';
        title = 'Cannot Start Clock Yet — Missing Assets & Under Standard SLA';
        explanation = `A ${typeObj.label} normally requires ${typeObj.standardDays} business days once all assets are finalized. Right now ${missingAssets.length} required item(s) are still missing, so we need to gather those first or launch a lightweight interim version.`;
    } else if (hasMissing) {
        status = 'amber';
        badge = 'Pending Assets (Clock Paused)';
        title = 'Timeline Works Once Missing Assets Arrive';
        explanation = `The ${state.daysRequested}-day window is healthy, but ${missingAssets.length} blocker(s) must be attached before Drupal production starts to avoid rework.`;
    } else if (isRush) {
        status = 'amber';
        badge = 'Rush Trade-Off Required';
        title = 'Assets Ready, But Requested Deadline Beats Standard SLA';
        explanation = `All assets are complete! To hit ${state.daysRequested} business day(s) instead of our standard ${typeObj.standardDays}-day turnaround, we can either fast-track a streamlined v1 page or confirm with leadership which scheduled ticket moves back.`;
    }

    return {
        typeObj,
        applicableAssets,
        missingAssets,
        readyCount,
        minRealisticDays,
        isRush,
        hasMissing,
        status,
        badge,
        title,
        explanation
    };
}
