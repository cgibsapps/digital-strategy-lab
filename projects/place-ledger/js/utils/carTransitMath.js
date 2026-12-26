/**
 * Module 03: True Car vs. Transit / Rideshare Ownership Decoder
 * Anchored to AAA 2026 "Your Driving Costs" (~$1,072/mo new car) + honest break-even mileage curve.
 */

export const VEHICLE_ARCHETYPES = [
  {
    id: "new-crossover",
    label: "Avg New Car / Crossover (AAA 2026)",
    note: "$12,863/yr baseline before urban garage parking",
    carCount: 1,
    depreciationAndLoan: 535,
    insuranceMonthly: 185,
    weeklyMiles: 190,
    mpg: 28,
    gasPrice: 3.65,
    maintenanceMonthly: 130,
    parkingMonthly: 120,
    regTollsMonthly: 75
  },
  {
    id: "paid-used-sedan",
    label: "Paid-Off Used Sedan (6–8 yrs old)",
    note: "No loan payment, but depreciation, repairs & insurance still bite",
    carCount: 1,
    depreciationAndLoan: 155,
    insuranceMonthly: 135,
    weeklyMiles: 160,
    mpg: 31,
    gasPrice: 3.65,
    maintenanceMonthly: 135,
    parkingMonthly: 80,
    regTollsMonthly: 55
  },
  {
    id: "new-suv-truck",
    label: "New Large SUV / Pickup Truck",
    note: "Higher purchase price, tires, insurance & lower MPG",
    carCount: 1,
    depreciationAndLoan: 710,
    insuranceMonthly: 225,
    weeklyMiles: 210,
    mpg: 20,
    gasPrice: 3.65,
    maintenanceMonthly: 160,
    parkingMonthly: 150,
    regTollsMonthly: 90
  },
  {
    id: "two-car-suburb",
    label: "Two-Car Suburban Household",
    note: "1 newer crossover + 1 paid-off commuter car",
    carCount: 2,
    depreciationAndLoan: 690,
    insuranceMonthly: 315,
    weeklyMiles: 360,
    mpg: 27,
    gasPrice: 3.65,
    maintenanceMonthly: 245,
    parkingMonthly: 25,
    regTollsMonthly: 120
  }
];

export function computeCarVsTransit(carTransit) {
  const weeklyMiles = Math.max(0, Number(carTransit.weeklyMiles) || 0);
  const mpg = Math.max(8, Number(carTransit.mpg) || 28);
  const gasPrice = Math.max(1.5, Number(carTransit.gasPrice) || 3.65);

  const monthlyMiles = weeklyMiles * 4.333;
  const annualMiles = weeklyMiles * 52;
  const fuelMonthly = Math.round((monthlyMiles / mpg) * gasPrice);

  const depreciationAndLoan = Math.max(0, Number(carTransit.depreciationAndLoan) || 0);
  const insuranceMonthly = Math.max(0, Number(carTransit.insuranceMonthly) || 0);
  const maintenanceMonthly = Math.max(0, Number(carTransit.maintenanceMonthly) || 0);
  const parkingMonthly = Math.max(0, Number(carTransit.parkingMonthly) || 0);
  const regTollsMonthly = Math.max(0, Number(carTransit.regTollsMonthly) || 0);

  const carTotalMonthly =
    depreciationAndLoan +
    insuranceMonthly +
    fuelMonthly +
    maintenanceMonthly +
    parkingMonthly +
    regTollsMonthly;

  const carTotalAnnual = carTotalMonthly * 12;
  const costPerMile = annualMiles > 0 ? carTotalAnnual / annualMiles : 0;

  // Mobility Allowance Wallet (Car-Free or Downsized Alternative)
  const transitPass = Math.max(0, Number(carTransit.transitPassMonthly) || 0);
  const rideshareMonthly = Math.round(
    (Number(carTransit.ridesharePerMonth) || 0) * (Number(carTransit.rideshareAvgCost) || 19)
  );
  const rentalMonthly = Math.round(
    ((Number(carTransit.rentalDaysPerYear) || 0) * (Number(carTransit.rentalDayCost) || 85)) / 12
  );
  const amtrakMonthly = Math.round(
    ((Number(carTransit.amtrakTripsPerYear) || 0) * (Number(carTransit.amtrakTripCost) || 110)) / 12
  );
  const ebikeMonthly = Math.max(0, Number(carTransit.ebikeMonthly) || 0);

  const walletTotalMonthly =
    transitPass + rideshareMonthly + rentalMonthly + amtrakMonthly + ebikeMonthly;
  const walletTotalAnnual = walletTotalMonthly * 12;

  const monthlySavings = carTotalMonthly - walletTotalMonthly;
  const annualSavings = monthlySavings * 12;

  // 10-year compounded value of monthly car savings at 7.5%
  const r = Math.pow(1.075, 1 / 12) - 1;
  const n = 120;
  const tenYearCompounded =
    monthlySavings > 0 ? Math.round(monthlySavings * ((Math.pow(1 + r, n) - 1) / r)) : 0;

  // Break-Even Weekly Mileage Curve (0 to 360 miles/week)
  // Compares:
  //   1. Current Car profile (fixed costs + variable fuel & wear/mile)
  //   2. Paid-Off Used Car benchmark ($365 fixed + $0.24/mi variable)
  //   3. Transit + Rideshare/Rentals (base pass + $1.15/mi for non-transit miles, assuming 55% of city trips shift to transit/walk/bike)
  const currentFixed = depreciationAndLoan + insuranceMonthly + parkingMonthly + regTollsMonthly + Math.round(maintenanceMonthly * 0.55);
  const currentVarPerMi = (gasPrice / mpg) + 0.08;

  const usedFixed = 345 + Math.round(parkingMonthly * 0.8);
  const usedVarPerMi = (gasPrice / 31) + 0.11;

  const transitBase = transitPass + ebikeMonthly + rentalMonthly * 0.4;
  // Marginal cost per replaced weekly driving mile via mixed transit/rideshare/weekend car (~$0.68/mi blended)
  const transitVarPerMi = 0.68;

  const curvePoints = [];
  for (let wMi = 0; wMi <= 360; wMi += 30) {
    const mMi = wMi * 4.333;
    curvePoints.push({
      weeklyMiles: wMi,
      currentCar: Math.round(currentFixed + mMi * currentVarPerMi),
      usedCar: Math.round(usedFixed + mMi * usedVarPerMi),
      transitMix: Math.round(transitBase + mMi * transitVarPerMi)
    });
  }

  // Analytical break-even weekly miles where Used Car <= Transit Mix
  const denomUsed = 4.333 * (transitVarPerMi - usedVarPerMi);
  const breakEvenUsedWeeklyMi =
    denomUsed > 0 ? Math.max(0, Math.round((usedFixed - transitBase) / denomUsed)) : 0;

  const denomCurrent = 4.333 * (transitVarPerMi - currentVarPerMi);
  const breakEvenCurrentWeeklyMi =
    denomCurrent > 0 ? Math.max(0, Math.round((currentFixed - transitBase) / denomCurrent)) : 0;

  const parkedPct = Math.max(82, Math.min(99, Math.round((1 - (weeklyMiles / 28) / 168) * 100)));

  return {
    buckets: [
      { label: "Loan / Depreciation", val: depreciationAndLoan, color: "#C24E32" },
      { label: "Auto Insurance", val: insuranceMonthly, color: "#D97706" },
      { label: "Gas / Fuel", val: fuelMonthly, color: "#B87A1E" },
      { label: "Maintenance & Tires", val: maintenanceMonthly, color: "#64748B" },
      { label: "Parking (Home + City)", val: parkingMonthly, color: "#334E68" },
      { label: "Reg, Taxes & Tolls", val: regTollsMonthly, color: "#8B5E3C" }
    ],
    walletItems: [
      { label: "Unlimited Transit Pass", val: transitPass, color: "#236B59" },
      { label: `Rideshare (${carTransit.ridesharePerMonth}/mo)`, val: rideshareMonthly, color: "#2D8A72" },
      { label: `Weekend Rentals (${carTransit.rentalDaysPerYear}d/yr)`, val: rentalMonthly, color: "#4A7C9B" },
      { label: `Regional Rail (${carTransit.amtrakTripsPerYear}/yr)`, val: amtrakMonthly, color: "#5C6BC0" },
      { label: "E-Bike / Bike Upkeep", val: ebikeMonthly, color: "#7D9D45" }
    ],
    fuelMonthly,
    carTotalMonthly,
    carTotalAnnual,
    walletTotalMonthly,
    walletTotalAnnual,
    monthlySavings,
    annualSavings,
    tenYearCompounded,
    costPerMile,
    parkedPct,
    curvePoints,
    breakEvenUsedWeeklyMi,
    breakEvenCurrentWeeklyMi
  };
}
