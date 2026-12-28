export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function miToKm(miles) {
    return Math.round(miles * 1.60934);
}

export function kgToLbs(kg) {
    return Math.round(kg * 2.20462);
}

export function formatHrs(hours) {
    const totalMins = Math.round(hours * 60);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${h}h ${String(m).padStart(2, '0')}m`;
}

export const VEHICLE_PROFILES = {
    gas: {
        id: 'gas',
        label: 'Gas Car (~29 mpg)',
        shortName: 'Gas Car',
        kgPerMile: 0.306, // 8.887 kg/gal / 29 mpg
        energyCostPerMile: 3.45 / 29,
        wearPerMile: 0.14,
        chargeStopBonusHrs: 0,
        note: 'Standard gasoline sedan/crossover (~29 mpg, $3.45/gal).'
    },
    diesel: {
        id: 'diesel',
        label: 'Diesel Car (~38 mpg)',
        shortName: 'Diesel Car',
        kgPerMile: 0.268, // 10.18 kg/gal / 38 mpg
        energyCostPerMile: 3.85 / 38,
        wearPerMile: 0.14,
        chargeStopBonusHrs: 0,
        note: 'Highway-efficient diesel (~38 mpg, $3.85/gal).'
    },
    ev: {
        id: 'ev',
        label: 'Electric Vehicle (EV)',
        shortName: 'Electric (EV)',
        kgPerMile: 0.116, // ~0.30 kWh/mi * 0.386 kg CO2/kWh U.S. avg grid
        energyCostPerMile: 0.34 / 3.4, // ~3.4 mi/kWh at blended home + DC fast charge
        wearPerMile: 0.09,
        chargeStopBonusHrs: 0.20, // modest extra fast-charge buffer per stop on long trips
        note: 'Battery EV (~3.4 mi/kWh on U.S. avg grid — ~62% lower CO₂ than gas).'
    }
};

// EPA-aligned social cost of carbon (~$190/metric ton = $0.19/kg CO2e)
const CARBON_PRICE_PER_KG = 0.19;

export function calculateCorridorComparison(corridor, state) {
    const miles = corridor.id === 'custom' ? state.customMiles : corridor.miles;
    const km = miToKm(miles);
    const travelers = state.travelers;
    const isMetro = state.airportTransit === 'metro';
    const isParking = state.airportTransit === 'parking';
    const veh = VEHICLE_PROFILES[state.vehicleType] || VEHICLE_PROFILES.gas;

    // 1. FLYING (Door-to-Door)
    const airHrs = corridor.flightAirHrs ?? Math.max(0.95, 0.55 + miles / 460);
    const homeToAirportHrs = isMetro ? 0.75 : 0.55;
    const tsaAndBoardHrs = state.preCheckSprint ? 0.55 : (state.hasPreCheck ? 1.25 : 1.75);
    const deplaneAndDestHrs = isMetro ? 0.90 : 0.75;
    const flyTotalHrs = homeToAirportHrs + tsaAndBoardHrs + airHrs + deplaneAndDestHrs;

    const baseFare = corridor.flightFarePerPerson ?? Math.round(135 + miles * 0.14);
    const bagFeePerPerson = state.checkedBags ? 70 : 0;
    const airportTransitCost = isMetro
        ? travelers * 12
        : isParking
            ? 88
            : 115;
    const flyTotalCost = Math.round(travelers * (baseFare + bagFeePerPerson) + airportTransitCost);

    // Aviation CO2e: ~0.41 kg/passenger-mile (short-to-medium haul incl. radiative forcing) + airport transfer
    const airportTransferCo2 = isMetro ? travelers * 2.5 : 14;
    const flyCo2Kg = Math.round(travelers * miles * 0.41 + airportTransferCo2);

    // 2. DRIVING (Door-to-Door — shared vehicle across all travelers!)
    const pureDriveHrs = miles / 62;
    const restStops = Math.floor(miles / 220);
    const stopDurationHrs = 0.33 + (veh.chargeStopBonusHrs || 0);
    const driveTotalHrs = pureDriveHrs + restStops * stopDurationHrs;

    const tollsOneWay = (corridor.tollsRoundTrip || 0) / 2;
    const driveTotalCost = Math.round(miles * (veh.energyCostPerMile + veh.wearPerMile) + tollsOneWay);
    const driveCo2Kg = Math.max(1, Math.round(miles * veh.kgPerMile));

    // 3. TRAIN (Door-to-Door — Amtrak/Regional Rail)
    const railRideHrs = corridor.trainHrs ?? (miles / 56);
    const stationAccessHrs = isMetro ? 0.65 : 0.50;
    const stationBufferHrs = 0.40;
    const trainTotalHrs = stationAccessHrs + stationBufferHrs + railRideHrs + 0.45;

    const railFare = corridor.trainFarePerPerson ?? Math.round(35 + miles * 0.13);
    const stationTransitCost = isMetro ? travelers * 6 : 38;
    const trainTotalCost = Math.round(travelers * railFare + stationTransitCost);

    // Northeast Corridor electric rail is ~0.075 kg/passenger-mi; diesel regional/long-distance ~0.125 kg/passenger-mi
    const isElectricRail = ['dc-nyc', 'dc-boston'].includes(corridor.id);
    const trainKgPerPaxMi = isElectricRail ? 0.075 : 0.125;
    const stationCo2 = isMetro ? travelers * 1.5 : 8;
    const trainCo2Kg = Math.max(1, Math.round(travelers * miles * trainKgPerPaxMi + stationCo2));

    const rawModes = [
        {
            id: 'fly',
            name: 'Fly (Commercial)',
            totalHrs: flyTotalHrs,
            totalCost: flyTotalCost,
            co2Kg: flyCo2Kg,
            co2Lbs: kgToLbs(flyCo2Kg),
            co2PerPersonKg: Number((flyCo2Kg / travelers).toFixed(1)),
            carbonCost: Math.round(flyCo2Kg * CARBON_PRICE_PER_KG),
            costPerMi: flyTotalCost / miles,
            costPerKm: flyTotalCost / km,
            breakdown: `Transit (${formatHrs(homeToAirportHrs)}) + TSA/Board (${formatHrs(tsaAndBoardHrs)}) + Air (${formatHrs(airHrs)}) + Arrival (${formatHrs(deplaneAndDestHrs)}).`
        },
        {
            id: 'drive',
            name: `Drive (${veh.shortName})`,
            totalHrs: driveTotalHrs,
            totalCost: driveTotalCost,
            co2Kg: driveCo2Kg,
            co2Lbs: kgToLbs(driveCo2Kg),
            co2PerPersonKg: Number((driveCo2Kg / travelers).toFixed(1)),
            carbonCost: Math.round(driveCo2Kg * CARBON_PRICE_PER_KG),
            costPerMi: driveTotalCost / miles,
            costPerKm: driveTotalCost / km,
            breakdown: `Highway (${formatHrs(pureDriveHrs)} at ~62 mph / 100 km/h) + ${restStops} ${veh.id === 'ev' ? 'charging/rest' : 'rest'} stop(s). Cost & CO₂ shared across ${travelers} traveler(s).`
        },
        {
            id: 'train',
            name: corridor.trainName || 'Intercity Train',
            totalHrs: trainTotalHrs,
            totalCost: trainTotalCost,
            co2Kg: trainCo2Kg,
            co2Lbs: kgToLbs(trainCo2Kg),
            co2PerPersonKg: Number((trainCo2Kg / travelers).toFixed(1)),
            carbonCost: Math.round(trainCo2Kg * CARBON_PRICE_PER_KG),
            costPerMi: trainTotalCost / miles,
            costPerKm: trainTotalCost / km,
            breakdown: `Station transit & 25m buffer + Rail (${formatHrs(railRideHrs)}). ${isElectricRail ? 'Electrified rail corridor' : 'Intercity rail'} with zero TSA lines.`
        }
    ];

    // Climate-weighted overall value score (lower = better): Direct Cost + Time Value ($38/hr) + Carbon Cost ($0.19/kg CO2e)
    const modes = rawModes.map(m => ({
        ...m,
        climateWeightedValue: Math.round(m.totalCost + m.totalHrs * 38 + m.carbonCost)
    }));

    const fastest = [...modes].sort((a, b) => a.totalHrs - b.totalHrs)[0];
    const cheapest = [...modes].sort((a, b) => a.totalCost - b.totalCost)[0];
    const greenest = [...modes].sort((a, b) => a.co2Kg - b.co2Kg)[0];
    const overallWinner = [...modes].sort((a, b) => a.climateWeightedValue - b.climateWeightedValue)[0];

    const flyObj = modes.find(m => m.id === 'fly');
    const driveObj = modes.find(m => m.id === 'drive');

    const driveMuchBetter = overallWinner.id === 'drive'
        || driveObj.totalHrs <= flyObj.totalHrs + 0.5
        || ((flyObj.totalCost - driveObj.totalCost) >= 180 && (driveObj.totalHrs - flyObj.totalHrs) <= 4.5);

    const co2SavedVsFly = Math.max(0, flyObj.co2Kg - greenest.co2Kg);

    return {
        miles,
        km,
        veh,
        modes,
        fastest,
        cheapest,
        greenest,
        overallWinner,
        driveMuchBetter,
        co2SavedVsFly
    };
}

export function buildCorridorExport(corridor, state, calc) {
    const routeName = corridor.id === 'custom'
        ? `Custom Corridor (${calc.miles} mi / ${calc.km} km)`
        : `${corridor.from} → ${corridor.to} (${calc.miles} mi / ${calc.km} km)`;

    return [
        `DOOR-TO-DOOR REALITY & CLIMATE COMPARISON — ${routeName}`,
        `Travelers: ${state.travelers} | Vehicle: ${calc.veh.label} | Airport/Station Access: ${state.airportTransit.toUpperCase()}`,
        '==================================================',
        ...calc.modes.map(m => `• ${m.name}: ${formatHrs(m.totalHrs)} | $${m.totalCost} direct | ${m.co2Kg} kg CO₂e (${m.co2Lbs} lbs; ${m.co2PerPersonKg} kg/person) | Est. Climate Cost ~$${m.carbonCost}`),
        '',
        `BEST CLIMATE-WEIGHTED VALUE: ${calc.overallWinner.name}`,
        `FASTEST: ${calc.fastest.name} | CHEAPEST: ${calc.cheapest.name} | LOWEST CARBON: ${calc.greenest.name} (${calc.greenest.co2Kg} kg CO₂e)`,
        '',
        'METRO / SUBWAY TRANSIT NOTES:',
        `  Origin: ${corridor.metroOrigin}`,
        `  Destination: ${corridor.metroDest}`,
        ...(calc.driveMuchBetter ? [
            '',
            'DRIVING WINS — 2 COOL STOPS ALONG YOUR ROUTE:',
            ...corridor.driveStops.map((s, i) => `  ${i + 1}. ${s.name} — ${s.note}`)
        ] : []),
        '',
        '(Calculated via cgibsonlab.com/projects/door-to-door-calc/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Comparison ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
