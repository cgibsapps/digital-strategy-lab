/**
 * Module 02: High-Cost City Rent vs. Buy vs. Invest Reality Engine
 * Transparent amortization, unrecoverable "Phantom Costs," and Renter Discipline modeling.
 */

import { clamp } from "./formatters.js";

function monthlyMortgagePayment(principal, annualRatePct, years = 30) {
  if (principal <= 0) return 0;
  const r = (annualRatePct / 100) / 12;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

export function computeRentBuySimulation(rentBuy, horizonYears = 10) {
  const years = clamp(Math.round(Number(horizonYears) || 10), 3, 25);
  const price = Math.max(100000, Number(rentBuy.homePrice) || 550000);
  const downPct = clamp(Number(rentBuy.downPaymentPct) || 20, 3, 50) / 100;
  const rate = clamp(Number(rentBuy.mortgageRate) || 7.15, 2.0, 12.0);
  const propTaxPct = clamp(Number(rentBuy.propertyTaxRate) || 0.85, 0.1, 4.0) / 100;
  const hoaStart = Math.max(0, Number(rentBuy.hoaMonthly) || 0);
  const insStart = Math.max(0, Number(rentBuy.insuranceAnnual) || 1400);
  const maintPct = clamp(Number(rentBuy.maintenancePct) || 1.25, 0.25, 3.0) / 100;
  const closingBuyPct = clamp(Number(rentBuy.closingBuyPct) || 3.0, 0, 6) / 100;
  const sellingCostPct = clamp(Number(rentBuy.sellingCostPct) || 7.0, 0, 12) / 100;
  const homeApprec = clamp(Number(rentBuy.homeAppreciationPct) || 3.5, -2, 10) / 100;
  const rentStart = Math.max(600, Number(rentBuy.monthlyRent) || 2500);
  const rentGrowth = clamp(Number(rentBuy.rentGrowthPct) || 3.2, 0, 10) / 100;
  const indexReturn = clamp(Number(rentBuy.indexReturnPct) || 7.5, 1, 14) / 100;
  const discipline = clamp(Number(rentBuy.renterDisciplinePct) ?? 75, 0, 100) / 100;

  const downPayment = price * downPct;
  const closingBuy = price * closingBuyPct;
  const upfrontCash = downPayment + closingBuy;
  const initialLoan = price - downPayment;
  const pAndI = monthlyMortgagePayment(initialLoan, rate, 30);
  const monthlyRate = (rate / 100) / 12;
  const monthlyIndexRate = Math.pow(1 + indexReturn, 1 / 12) - 1;

  // PMI if down payment < 20% (~0.65%/yr on loan until LTV <= 80%)
  const pmiRate = 0.0065;

  // Year-1 Phantom Cost X-Ray (monthly averages)
  const yr1Interest = initialLoan * monthlyRate;
  const yr1Principal = Math.max(0, pAndI - yr1Interest);
  const yr1PropTax = (price * propTaxPct) / 12;
  const yr1Maint = (price * maintPct) / 12;
  const yr1Ins = insStart / 12;
  const yr1Pmi = downPct < 0.20 ? (initialLoan * pmiRate) / 12 : 0;
  const yr1OppCost = (upfrontCash * indexReturn) / 12;

  const yr1OwnerCashOutflow = pAndI + yr1PropTax + hoaStart + yr1Ins + yr1Maint + yr1Pmi;
  const yr1OwnerPhantom = yr1Interest + yr1PropTax + hoaStart + yr1Ins + yr1Maint + yr1Pmi + yr1OppCost;
  const yr1RenterIns = 22;
  const yr1RenterOutflow = rentStart + yr1RenterIns;
  const yr1MonthlySpread = yr1OwnerCashOutflow - yr1RenterOutflow;

  // Month-by-month simulation
  let loanBalance = initialLoan;
  let homeValue = price;
  let currentRent = rentStart;
  let currentHoa = hoaStart;
  let currentInsMonthly = insStart / 12;

  // Portfolios: Renter starts with the exact upfront cash (down payment + buyer closing costs)
  let portfolioFull = upfrontCash;
  let portfolioRealistic = upfrontCash;
  // Buyer also invests if renting ever becomes MORE expensive than owning in later years
  let buyerSidePortfolio = 0;

  const yearlySeries = [
    {
      year: 0,
      buyNetWorth: Math.round(downPayment - closingBuy - price * sellingCostPct),
      rentFullNetWorth: Math.round(upfrontCash),
      rentRealisticNetWorth: Math.round(upfrontCash),
      ownerMonthly: Math.round(yr1OwnerCashOutflow),
      rentMonthly: Math.round(yr1RenterOutflow)
    }
  ];

  let breakEvenFullYear = null;
  let breakEvenRealisticYear = null;

  for (let y = 1; y <= years; y++) {
    let yearOwnerAvg = 0;
    let yearRentAvg = 0;

    for (let m = 1; m <= 12; m++) {
      const interest = loanBalance * monthlyRate;
      const principalPaid = Math.min(loanBalance, pAndI - interest);
      loanBalance = Math.max(0, loanBalance - principalPaid);

      const monthlyTax = (homeValue * propTaxPct) / 12;
      const monthlyMaint = (homeValue * maintPct) / 12;
      const monthlyPmi = (loanBalance / price) > 0.80 ? (initialLoan * pmiRate) / 12 : 0;

      const ownerOut = pAndI + monthlyTax + currentHoa + currentInsMonthly + monthlyMaint + monthlyPmi;
      const renterOut = currentRent + yr1RenterIns;
      const spread = ownerOut - renterOut;

      yearOwnerAvg += ownerOut;
      yearRentAvg += renterOut;

      // Compound portfolios
      portfolioFull = portfolioFull * (1 + monthlyIndexRate);
      portfolioRealistic = portfolioRealistic * (1 + monthlyIndexRate);
      buyerSidePortfolio = buyerSidePortfolio * (1 + monthlyIndexRate);

      if (spread > 0) {
        portfolioFull += spread;
        portfolioRealistic += spread * discipline;
      } else {
        // Rent has grown above owning cost; buyer invests that surplus
        buyerSidePortfolio += Math.abs(spread);
      }

      homeValue *= Math.pow(1 + homeApprec, 1 / 12);
    }

    currentRent *= (1 + rentGrowth);
    currentHoa *= 1.03;
    currentInsMonthly *= 1.035;

    const netHomeProceeds = homeValue * (1 - sellingCostPct) - loanBalance + buyerSidePortfolio;

    if (breakEvenFullYear === null && netHomeProceeds >= portfolioFull) {
      breakEvenFullYear = y;
    }
    if (breakEvenRealisticYear === null && netHomeProceeds >= portfolioRealistic) {
      breakEvenRealisticYear = y;
    }

    yearlySeries.push({
      year: y,
      buyNetWorth: Math.round(netHomeProceeds),
      rentFullNetWorth: Math.round(portfolioFull),
      rentRealisticNetWorth: Math.round(portfolioRealistic),
      ownerMonthly: Math.round(yearOwnerAvg / 12),
      rentMonthly: Math.round(yearRentAvg / 12)
    });
  }

  const finalPoint = yearlySeries[yearlySeries.length - 1];
  const advantageFullRent = finalPoint.rentFullNetWorth - finalPoint.buyNetWorth;
  const advantageRealisticRent = finalPoint.rentRealisticNetWorth - finalPoint.buyNetWorth;

  // Compute exact Discipline Tipping Point (minimum % renter must invest to tie Buying at year N)
  let disciplineTippingPct = null;
  if (finalPoint.rentFullNetWorth > finalPoint.buyNetWorth) {
    // Binary search 0..100 for exact threshold
    let lo = 0, hi = 100;
    for (let iter = 0; iter < 14; iter++) {
      const mid = (lo + hi) / 2;
      const endVal = simulateOnlyRealistic(
        price, downPct, rate, propTaxPct, hoaStart, insStart, maintPct,
        closingBuyPct, homeApprec, rentStart, rentGrowth, indexReturn, years, mid / 100
      );
      if (endVal >= finalPoint.buyNetWorth) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    disciplineTippingPct = Math.round(hi);
  }

  let verdictHeadline = "";
  let verdictTone = "rent";
  if (advantageRealisticRent > 15000) {
    verdictTone = "rent";
    verdictHeadline = `Rent + Invest wins by $${Math.abs(advantageRealisticRent).toLocaleString()} over ${years} years.`;
  } else if (advantageRealisticRent < -15000) {
    verdictTone = "buy";
    verdictHeadline = `Buying wins by $${Math.abs(advantageRealisticRent).toLocaleString()} over ${years} years.`;
  } else {
    verdictTone = "tie";
    verdictHeadline = `Financial dead heat (~$${Math.abs(advantageRealisticRent).toLocaleString()} apart) over ${years} years.`;
  }

  return {
    years,
    upfrontCash: Math.round(upfrontCash),
    downPayment: Math.round(downPayment),
    closingBuy: Math.round(closingBuy),
    pAndI: Math.round(pAndI),
    yr1Interest: Math.round(yr1Interest),
    yr1Principal: Math.round(yr1Principal),
    yr1PropTax: Math.round(yr1PropTax),
    yr1Hoa: Math.round(hoaStart),
    yr1Ins: Math.round(yr1Ins),
    yr1Maint: Math.round(yr1Maint),
    yr1Pmi: Math.round(yr1Pmi),
    yr1OppCost: Math.round(yr1OppCost),
    yr1OwnerCashOutflow: Math.round(yr1OwnerCashOutflow),
    yr1OwnerPhantom: Math.round(yr1OwnerPhantom),
    yr1RenterOutflow: Math.round(yr1RenterOutflow),
    yr1MonthlySpread: Math.round(yr1MonthlySpread),
    yearlySeries,
    finalPoint,
    advantageFullRent,
    advantageRealisticRent,
    breakEvenFullYear,
    breakEvenRealisticYear,
    disciplineTippingPct,
    verdictHeadline,
    verdictTone
  };
}

function simulateOnlyRealistic(
  price, downPct, rate, propTaxPct, hoaStart, insStart, maintPct,
  closingBuyPct, homeApprec, rentStart, rentGrowth, indexReturn, years, disc
) {
  const upfrontCash = price * downPct + price * closingBuyPct;
  const initialLoan = price * (1 - downPct);
  const pAndI = monthlyMortgagePayment(initialLoan, rate, 30);
  const monthlyRate = (rate / 100) / 12;
  const monthlyIndexRate = Math.pow(1 + indexReturn, 1 / 12) - 1;
  let loanBalance = initialLoan;
  let homeValue = price;
  let currentRent = rentStart;
  let currentHoa = hoaStart;
  let currentInsMonthly = insStart / 12;
  let portfolio = upfrontCash;

  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      const interest = loanBalance * monthlyRate;
      const principalPaid = Math.min(loanBalance, pAndI - interest);
      loanBalance = Math.max(0, loanBalance - principalPaid);
      const monthlyTax = (homeValue * propTaxPct) / 12;
      const monthlyMaint = (homeValue * maintPct) / 12;
      const monthlyPmi = (loanBalance / price) > 0.80 ? (initialLoan * 0.0065) / 12 : 0;
      const ownerOut = pAndI + monthlyTax + currentHoa + currentInsMonthly + monthlyMaint + monthlyPmi;
      const spread = ownerOut - (currentRent + 22);
      portfolio = portfolio * (1 + monthlyIndexRate) + (spread > 0 ? spread * disc : 0);
      homeValue *= Math.pow(1 + homeApprec, 1 / 12);
    }
    currentRent *= (1 + rentGrowth);
    currentHoa *= 1.03;
    currentInsMonthly *= 1.035;
  }
  return portfolio;
}
