/**
 * Pure Client-Side Climate & Policy Systems Simulator
 * Converts a 6-country × 4-era political ballot (+ optional delay years) into:
 *  - Annual global emissions path GtCO2e(t) from 2026 to 2100
 *  - Global warming trajectory °C(t) with median + ±11.5% uncertainty band
 *  - Wright's Law clean-tech spillover & CBAM trade-bloc influence metrics
 *  - Voter backlash / transition friction index
 *  - Compact 12-char hex URL encoding/decoding (?b=...&d=...)
 */

import { COUNTRIES, REST_OF_WORLD, ARCHETYPE_BY_CODE } from '../data/countriesAndCandidates.js';
import { CLIMATE_CONSTANTS } from '../data/climateCalibration.js';
import { PRESETS } from '../data/explainerAndPresets.js';

export function cloneBallot(ballot) {
    const out = {};
    for (const c of COUNTRIES) {
        out[c.id] = [...(ballot[c.id] || [1, 1, 1, 1])];
    }
    return out;
}

export function getDefaultBallot() {
    return cloneBallot(PRESETS[0].ballot);
}

export function encodeBallot(ballot) {
    let hex = '';
    const bits = [];
    for (const c of COUNTRIES) {
        const arr = ballot[c.id] || [1, 1, 1, 1];
        for (let e = 0; e < 4; e++) {
            bits.push(Math.max(0, Math.min(3, Number(arr[e]) || 0)));
        }
    }
    for (let i = 0; i < bits.length; i += 2) {
        const nibble = (bits[i] << 2) | (bits[i + 1] ?? 0);
        hex += nibble.toString(16);
    }
    return hex;
}

export function decodeBallot(hexStr) {
    if (!hexStr || !/^[0-9a-fA-F]{12}$/.test(hexStr)) return null;
    const vals = [];
    for (let i = 0; i < 12; i++) {
        const nibble = parseInt(hexStr[i], 16);
        vals.push((nibble >> 2) & 3);
        vals.push(nibble & 3);
    }
    const ballot = {};
    let idx = 0;
    for (const c of COUNTRIES) {
        ballot[c.id] = [vals[idx++], vals[idx++], vals[idx++], vals[idx++]];
    }
    return ballot;
}

export function detectMatchingPresetId(ballot) {
    const target = encodeBallot(ballot);
    for (const p of PRESETS) {
        if (encodeBallot(p.ballot) === target) return p.id;
    }
    return null;
}

function getEffectiveCode(country, year, ballot, delayYears) {
    const baseline = PRESETS[0].ballot[country.id];
    const shiftedYear = year - delayYears;

    if (delayYears > 0 && year < CLIMATE_CONSTANTS.startYear + delayYears) {
        const rawEra = year <= 2029 ? 0 : (year <= 2034 ? 1 : (year <= 2039 ? 2 : 3));
        return baseline[rawEra];
    }

    const effYear = Math.max(CLIMATE_CONSTANTS.startYear, shiftedYear);
    let eraIdx = 3;
    if (effYear <= 2029) eraIdx = 0;
    else if (effYear <= 2034) eraIdx = 1;
    else if (effYear <= 2039) eraIdx = 2;
    return ballot[country.id]?.[eraIdx] ?? 1;
}

export function runClimateSimulation(ballot, options = {}) {
    const delayYears = Math.max(0, Math.min(15, Number(options.delayYears) || 0));
    const {
        startYear,
        endYear,
        baseYearWarmingC,
        committedMomentumC,
        tcrePer1000Gt,
        nonCo2CoolingFactor,
        uncertaintyFraction
    } = CLIMATE_CONSTANTS;

    const countryGt = {};
    for (const c of COUNTRIES) countryGt[c.id] = c.baseGt;
    let rowGt = REST_OF_WORLD.baseGt;

    let cumulativeGt = 0;
    let cumulativeTechMomentum = 0;
    let sumCleanTech = 0;
    let sumTradeCoop = 0;
    let sumForest = 0;
    let sumBacklash = 0;
    let earlyBacklashSum = 0;
    let earlyCount = 0;

    const series = [];
    let peakWarmingC = baseYearWarmingC;
    let peakYear = startYear;
    let netZeroYear = null;
    let returnBelow15Year = null;
    let crossed15 = false;

    const totalYears = endYear - startYear;

    for (let year = startYear; year <= endYear; year++) {
        let techSignal = 0;
        let tradeSignal = 0;
        let forestSignal = 0;
        let cleanCountWeight = 0;
        let backlashYr = 0;
        let totalCdrGt = 0;

        const yearCodes = {};
        for (const c of COUNTRIES) {
            const code = getEffectiveCode(c, year, ballot, delayYears);
            yearCodes[c.id] = code;
            const arch = ARCHETYPE_BY_CODE[code] || ARCHETYPE_BY_CODE[1];
            techSignal += arch.techExportBoost * c.techWeight;
            tradeSignal += arch.tradeLever * c.tradeWeight;
            forestSignal += arch.forestFactor * c.forestWeight;
            cleanCountWeight += (code === 3 ? 1.0 : (code === 2 ? 0.68 : (code === 1 ? 0.20 : 0))) * (c.sharePct / 60.1);
            backlashYr += arch.backlashScore * (c.sharePct / 60.1);

            if (year >= 2036 && arch.cdrContribution > 0) {
                const cdrRamp = Math.min(1, (year - 2035) / 22);
                totalCdrGt += c.cdrCapacityGt * arch.cdrContribution * cdrRamp;
            }
        }

        // Wright's Law accelerates strongly once major economies scale past incrementalism
        const excessTech = Math.max(0, techSignal - 0.25);
        const annualTechBoost = excessTech * 0.015 - Math.max(0, -techSignal) * 0.008;
        cumulativeTechMomentum = Math.max(-0.008, Math.min(0.022, cumulativeTechMomentum * 0.90 + annualTechBoost * 0.30));

        let grossTotalGt = 0;
        const perCountrySnap = {};
        for (const c of COUNTRIES) {
            const code = yearCodes[c.id];
            const arch = ARCHETYPE_BY_CODE[code] || ARCHETYPE_BY_CODE[1];

            let rate = arch.annualRate - cumulativeTechMomentum * (code === 0 ? 0.25 : (code === 1 ? 0.40 : 0.78));
            if (code <= 1 && tradeSignal > 0.42) {
                rate -= (tradeSignal - 0.38) * 0.008;
            }
            if (year > 2048 && code === 1) {
                rate -= 0.006;
            }
            if (year > 2055 && rate > 0) {
                rate *= Math.max(0.22, 1 - (year - 2055) / 55);
            }
            if (year > 2060 && code >= 2) {
                rate *= 0.60;
            }

            const floorGt = c.baseGt * (code === 3 ? 0.045 : (code === 2 ? 0.28 : 0.46));
            const capGt = c.baseGt * 1.68;
            if (year > startYear) {
                const nextVal = countryGt[c.id] * (1 + rate);
                countryGt[c.id] = Math.max(floorGt, Math.min(capGt, nextVal));
            }
            perCountrySnap[c.id] = Number(countryGt[c.id].toFixed(2));
            grossTotalGt += countryGt[c.id];
        }

        // Reactive Rest of World (189 nations)
        const rowBaseRate = year <= 2044 ? 0.001 : -0.007;
        const rowSpillover = -(excessTech * 0.034 + Math.max(0, tradeSignal - 0.28) * 0.018 + cumulativeTechMomentum * 1.0);
        let rowRate = rowBaseRate + rowSpillover;
        if (techSignal < -0.10) {
            rowRate += 0.014;
        }
        if (year > 2058 && rowRate > 0) {
            rowRate *= Math.max(0.22, 1 - (year - 2058) / 52);
        }
        const rowFloor = REST_OF_WORLD.baseGt * (techSignal > 0.72 ? 0.07 : (techSignal > 0.42 ? 0.36 : 0.54));
        const rowCap = REST_OF_WORLD.baseGt * 1.65;
        if (year > startYear) {
            rowGt = Math.max(rowFloor, Math.min(rowCap, rowGt * (1 + rowRate)));
        }
        grossTotalGt += rowGt;

        if (year >= 2038 && techSignal > 0.52) {
            const rowCdrRamp = Math.min(1, (year - 2037) / 22);
            totalCdrGt += REST_OF_WORLD.cdrCapacityGt * Math.min(1, (techSignal - 0.32) / 0.62) * rowCdrRamp;
        }

        const landSinkAdjGt = -forestSignal * 1.55;
        const netEmissionsGt = Math.max(-16.5, grossTotalGt + landSinkAdjGt - totalCdrGt);

        if (year > startYear) {
            cumulativeGt += netEmissionsGt;
        }

        const elapsed = year - startYear;
        const momentumAdded = committedMomentumC * (1 - Math.exp(-elapsed / 14));
        const methaneAdjustment = -(Math.max(0, cleanCountWeight - 0.42) * nonCo2CoolingFactor * Math.min(elapsed, 24));
        const rawTempC = baseYearWarmingC + momentumAdded + (cumulativeGt / 1000) * tcrePer1000Gt + methaneAdjustment;
        const tempC = Number(Math.max(1.24, rawTempC).toFixed(2));

        const spread = Number(Math.max(0.06, Math.abs(tempC - 1.15) * uncertaintyFraction).toFixed(2));
        const tempLowC = Number(Math.max(1.18, tempC - spread).toFixed(2));
        const tempHighC = Number((tempC + spread * 1.12).toFixed(2));

        if (tempC > peakWarmingC) {
            peakWarmingC = tempC;
            peakYear = year;
        }
        if (tempC >= 1.5) crossed15 = true;
        if (crossed15 && tempC < 1.5 && returnBelow15Year === null && year > peakYear) {
            returnBelow15Year = year;
        }
        if (netZeroYear === null && netEmissionsGt <= 0.5) {
            netZeroYear = year;
        }

        sumCleanTech += cleanCountWeight;
        sumTradeCoop += tradeSignal;
        sumForest += forestSignal;
        sumBacklash += backlashYr;
        if (year <= 2039) {
            earlyBacklashSum += backlashYr;
            earlyCount++;
        }

        series.push({
            year,
            tempC,
            tempLowC,
            tempHighC,
            netEmissionsGt: Number(netEmissionsGt.toFixed(1)),
            grossEmissionsGt: Number(grossTotalGt.toFixed(1)),
            cdrGt: Number(totalCdrGt.toFixed(1)),
            rowGt: Number(rowGt.toFixed(1)),
            perCountry: perCountrySnap,
            techSpilloverPct: Math.round(Math.max(-30, Math.min(100, techSignal * 100)))
        });
    }

    const pt2030 = series.find(s => s.year === 2030);
    const pt2035 = series.find(s => s.year === 2035);
    const pt2040 = series.find(s => s.year === 2040);
    const pt2050 = series.find(s => s.year === 2050);
    const pt2100 = series[series.length - 1];

    const cut2030Pct = Math.round((1 - pt2030.netEmissionsGt / CLIMATE_CONSTANTS.baseEmissionsGt) * 100);
    const cut2035Pct = Math.round((1 - pt2035.netEmissionsGt / CLIMATE_CONSTANTS.baseEmissionsGt) * 100);
    const cut2040Pct = Math.round((1 - pt2040.netEmissionsGt / CLIMATE_CONSTANTS.baseEmissionsGt) * 100);

    const rowChange2050Pct = Math.round(((pt2050.rowGt - REST_OF_WORLD.baseGt) / REST_OF_WORLD.baseGt) * 100);
    let rowNarrative = '';
    if (rowChange2050Pct <= -35) {
        rowNarrative = `Wright’s Law clean-tech cost drops and trade standards pulled Rest of World emissions down ${Math.abs(rowChange2050Pct)}% by 2050 automatically.`;
    } else if (rowChange2050Pct <= -10) {
        rowNarrative = `Moderate clean-tech spillovers helped Rest of World bend emissions down ${Math.abs(rowChange2050Pct)}% by 2050.`;
    } else if (rowChange2050Pct <= 10) {
        rowNarrative = `Without stronger clean-tech scale from major powers, Rest of World emissions stay nearly flat (${rowChange2050Pct >= 0 ? '+' : ''}${rowChange2050Pct}%) through 2050.`;
    } else {
        rowNarrative = `Weak major-power leadership and costlier clean tech leave developing nations leaning on fossil fuels (+${rowChange2050Pct}% by 2050).`;
    }

    return {
        delayYears,
        series,
        warming2035C: pt2035.tempC,
        warming2050C: pt2050.tempC,
        warming2100C: pt2100.tempC,
        warming2100LowC: pt2100.tempLowC,
        warming2100HighC: pt2100.tempHighC,
        peakWarmingC: Number(peakWarmingC.toFixed(2)),
        peakYear,
        netZeroYear,
        returnBelow15Year,
        cut2030Pct,
        cut2035Pct,
        cut2040Pct,
        rowChange2050Pct,
        rowNarrative,
        avgCleanTechScore: sumCleanTech / (totalYears + 1),
        avgTradeCoop: sumTradeCoop / (totalYears + 1),
        avgForestFactor: sumForest / (totalYears + 1),
        voterBacklashIndex: earlyCount > 0 ? earlyBacklashSum / earlyCount : sumBacklash / (totalYears + 1)
    };
}

export function buildTimelineVerdict(sim, baselineSim) {
    const delta2100 = Number((sim.warming2100C - baselineSim.warming2100C).toFixed(2));
    const deltaPeak = Number((sim.peakWarmingC - baselineSim.peakWarmingC).toFixed(2));

    let badge = 'Stalled Trajectory';
    let tone = 'warn';
    let headline = '';
    let detail = '';

    if (sim.warming2100C <= 1.55) {
        badge = 'Paris Turnaround Achieved';
        tone = 'good';
        headline = `Peak overshoot held to +${sim.peakWarmingC.toFixed(2)}°C (${sim.peakYear}), bending back to +${sim.warming2100C.toFixed(2)}°C by 2100.`;
        detail = `Your leadership choices cut ${Math.abs(delta2100).toFixed(2)}°C off the 2026 baseline—keeping major ice-sheet and Amazon tipping points out of runaway territory.`;
    } else if (sim.warming2100C <= 2.15) {
        badge = 'Major Progress — Overshoot Contained';
        tone = 'info';
        headline = `Warming slows to +${sim.warming2100C.toFixed(2)}°C by 2100 (peak +${sim.peakWarmingC.toFixed(2)}°C), avoiding the worst extremes.`;
        detail = `That saves ${Math.abs(delta2100).toFixed(2)}°C compared to today’s stalled path. Stronger 2030s cuts or carbon removal could bend the curve back below 1.5°C.`;
    } else if (sim.warming2100C <= 2.90) {
        badge = 'Current Stalled Trajectory';
        tone = 'warn';
        headline = `Planet stays near +${sim.warming2100C.toFixed(2)}°C by 2100 (range +${sim.warming2100LowC.toFixed(1)}°C to +${sim.warming2100HighC.toFixed(1)}°C).`;
        detail = delta2100 < -0.05
            ? `Cooler than 2026 current policies (${delta2100.toFixed(2)}°C), yet still locks in severe insurance, food-price, and coastal shocks.`
            : `Mirrors the stalled 2026 baseline: clean energy grows, but slow fossil exits lock in high adaptation bills and breached tipping points.`;
    } else {
        badge = 'High-Warming Danger Zone';
        tone = 'critical';
        headline = `Fossil rollbacks push Earth toward +${sim.warming2100C.toFixed(2)}°C by 2100 (+${Math.abs(delta2100).toFixed(2)}°C worse than 2026).`;
        detail = `Multiple Earth tipping points breach simultaneously, triggering systemic insurance withdrawal, severe crop shocks, and heavy GDP drag.`;
    }

    return { badge, tone, headline, detail, delta2100, deltaPeak };
}
