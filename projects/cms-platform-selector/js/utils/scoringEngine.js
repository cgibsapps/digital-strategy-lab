import { PLATFORMS } from '../data/selectorData.js';

export function scorePlatforms(f) {
    const scores = { wpCustom: 45, wpDivi: 50, squarespace: 45, wix: 40 };
    const warnings = [];

    // Budget
    if (f.budget === 'lean') {
        scores.squarespace += 28;
        scores.wix += 24;
        scores.wpDivi -= 8;
        scores.wpCustom -= 25;
    } else if (f.budget === 'mid') {
        scores.wpDivi += 26;
        scores.wpCustom += 12;
        scores.squarespace += 6;
    } else {
        scores.wpCustom += 34;
        scores.wpDivi += 12;
        scores.squarespace -= 12;
        scores.wix -= 18;
    }

    // Integrations
    if (f.integrations === 'basic') {
        scores.squarespace += 16;
        scores.wix += 16;
        scores.wpDivi += 6;
    } else if (f.integrations === 'moderate') {
        scores.wpDivi += 22;
        scores.wpCustom += 16;
        scores.squarespace -= 4;
    } else {
        scores.wpCustom += 32;
        scores.wpDivi += 10;
        scores.squarespace -= 24;
        scores.wix -= 22;
    }

    // Design complexity
    if (f.design === 'template') {
        scores.squarespace += 18;
        scores.wix += 15;
    } else if (f.design === 'customBrand') {
        scores.wpDivi += 22;
        scores.wpCustom += 14;
    } else {
        scores.wpCustom += 30;
        scores.wpDivi += 4;
        scores.squarespace -= 18;
        scores.wix -= 15;
    }

    // SEO scale
    if (f.seoScale === 'small') {
        scores.squarespace += 12;
        scores.wix += 10;
    } else if (f.seoScale === 'growing') {
        scores.wpDivi += 18;
        scores.wpCustom += 14;
    } else {
        scores.wpCustom += 26;
        scores.wpDivi += 14;
        scores.squarespace -= 14;
        scores.wix -= 18;
    }

    // Staff comfort
    if (f.staffComfort === 'minimal') {
        scores.squarespace += 18;
        scores.wix += 14;
        scores.wpCustom -= 10;
    } else if (f.staffComfort === 'guided') {
        scores.wpDivi += 16;
        scores.squarespace += 6;
    } else {
        scores.wpCustom += 18;
        scores.wpDivi += 10;
    }

    // Timeline
    if (f.timeline === 'fast') {
        scores.squarespace += 16;
        scores.wix += 18;
        scores.wpCustom -= 20;
    } else if (f.timeline === 'standard') {
        scores.wpDivi += 14;
        scores.wpCustom += 6;
    } else {
        scores.wpCustom += 16;
        scores.wpDivi += 6;
    }

    // Scope-trap warnings!
    if (f.budget === 'lean' && f.integrations === 'complex') {
        warnings.push('Scope Trap Detected: Complex CRM/API integrations conflict with a Lean (<$5K) budget. Recommend phasing the custom integration into Phase 2 or using a clean hosted portal link first.');
    }
    if (f.budget === 'lean' && f.design === 'bespoke') {
        warnings.push('Scope Trap Detected: Bespoke interactive UI requires custom WordPress child-theme engineering that exceeds a <$5K budget. Guide client toward tailored brand modules instead.');
    }
    if (f.timeline === 'fast' && f.design === 'bespoke') {
        warnings.push('Timeline Risk: A 2–3 week launch cannot support bespoke custom theme development plus full QA. Recommend launching a clean MVP landing page first.');
    }
    if (f.staffComfort === 'minimal' && (f.integrations === 'complex' || f.seoScale === 'enterprise')) {
        warnings.push('Maintenance Guardrail: This client needs WordPress power but has zero internal IT—bake a monthly Agency Flywheel Care Plan directly into the proposal.');
    }

    const ranked = Object.keys(PLATFORMS)
        .map(id => ({
            ...PLATFORMS[id],
            score: Math.max(10, Math.min(99, scores[id]))
        }))
        .sort((a, b) => b.score - a.score);

    return { winner: ranked[0], ranked, warnings };
}
