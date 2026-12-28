/**
 * Rollcall Pure Math Engine
 * Weighted room shares, cancel-out risk buffer, greedy debt simplification,
 * opt-in outing cost splits, and ~90-minute arrival overlap pods.
 */

import { ROOM_WEIGHTS } from '../data/tripPresets.js';

export function formatMoney(amount, currency = 'USD') {
  const sym = currency === 'EUR' ? '€' : '$';
  const n = Number(amount) || 0;
  return `${sym}${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatMoneyExact(amount, currency = 'USD') {
  const sym = currency === 'EUR' ? '€' : '$';
  const n = Number(amount) || 0;
  return `${sym}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function computeRoomShares(trip, dropOutCount = 0) {
  const adults = trip.roster.filter(p => !p.isKid);
  const payingAdults = adults.filter(p => {
    if (trip.honoreeFree && (p.group === 'Honoree' || p.name.includes('Honoree'))) return false;
    if (p.roomTier === 'Host / Free' && p.paidStatus === 'Waived') return false;
    return true;
  });

  const effectivePayers = Math.max(1, payingAdults.length - Math.max(0, dropOutCount));
  const fxMultiplier = 1 + (Number(trip.fxBufferPct) || 0) / 100;
  const adjustedHouseTotal = (Number(trip.houseTotalCost) || 0) * fxMultiplier;

  const sharesById = new Map();
  if (!trip.weightedRooms) {
    const flat = adjustedHouseTotal / effectivePayers;
    for (const p of trip.roster) {
      const isPaying = payingAdults.some(pa => pa.id === p.id);
      sharesById.set(p.id, isPaying ? flat : 0);
    }
    return { adjustedHouseTotal, payingCount: payingAdults.length, effectivePayers, sharesById, avgPerAdult: flat };
  }

  let totalWeight = 0;
  for (const p of payingAdults) {
    totalWeight += ROOM_WEIGHTS[p.roomTier] ?? 1.0;
  }
  // Adjust total weight proportionally when simulating drop-outs
  const avgWeight = payingAdults.length > 0 ? totalWeight / payingAdults.length : 1;
  const effectiveWeight = Math.max(0.5, totalWeight - dropOutCount * avgWeight);

  for (const p of trip.roster) {
    const isPaying = payingAdults.some(pa => pa.id === p.id);
    if (!isPaying) {
      sharesById.set(p.id, 0);
    } else {
      const w = ROOM_WEIGHTS[p.roomTier] ?? 1.0;
      sharesById.set(p.id, adjustedHouseTotal * (w / effectiveWeight));
    }
  }

  return {
    adjustedHouseTotal,
    payingCount: payingAdults.length,
    effectivePayers,
    sharesById,
    avgPerAdult: adjustedHouseTotal / effectivePayers
  };
}

/**
 * Greedy Debt Simplification: converts N-way shared expenses into minimum transfers.
 */
export function simplifyDebts(trip) {
  const adults = trip.roster.filter(p => !p.isKid).map(p => p.name);
  if (!adults.length) return { balances: [], transfers: [] };

  const net = new Map(adults.map(name => [name, 0]));

  for (const exp of trip.expenses || []) {
    const amt = Number(exp.amount) || 0;
    if (amt <= 0) continue;

    let participants = adults;
    if (exp.splitType === 'Parents Only') {
      const parentGroups = new Set(trip.roster.filter(p => p.isKid).map(p => p.group));
      const parents = trip.roster.filter(p => !p.isKid && parentGroups.has(p.group)).map(p => p.name);
      if (parents.length) participants = parents;
    } else if (exp.splitType === 'Travelers Only') {
      const travelers = trip.roster.filter(p => !p.isKid && p.roomTier !== 'Host / Free').map(p => p.name);
      if (travelers.length) participants = travelers;
    }

    if (trip.honoreeFree) {
      const nonHonoree = participants.filter(n => !n.includes('Honoree'));
      if (nonHonoree.length) participants = nonHonoree;
    }

    const share = amt / Math.max(1, participants.length);
    if (!net.has(exp.payer)) net.set(exp.payer, 0);
    net.set(exp.payer, net.get(exp.payer) + amt);
    for (const person of participants) {
      net.set(person, (net.get(person) || 0) - share);
    }
  }

  const debtors = [];
  const creditors = [];
  const balances = [];

  for (const [name, val] of net.entries()) {
    const rounded = Math.round(val * 100) / 100;
    balances.push({ name, net: rounded });
    if (rounded < -0.5) debtors.push({ name, amount: -rounded });
    else if (rounded > 0.5) creditors.push({ name, amount: rounded });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0.5) {
      transfers.push({ from: debtors[i].name, to: creditors[j].name, amount: Math.round(pay * 100) / 100 });
    }
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount <= 0.5) i++;
    if (creditors[j].amount <= 0.5) j++;
  }

  return { balances, transfers };
}

export function buildArrivalPods(roster) {
  const flyers = roster.filter(p => !p.isKid && p.airport && p.airport !== ', ');
  const byAirport = new Map();
  for (const p of flyers) {
    const key = p.airport.toUpperCase();
    if (!byAirport.has(key)) byAirport.set(key, []);
    byAirport.get(key).push(p);
  }
  const pods = [];
  for (const [airport, people] of byAirport.entries()) {
    const openSeats = people.reduce((sum, p) => sum + (Number(p.openSeats) || 0), 0);
    pods.push({
      airport,
      count: people.length,
      openSeats,
      people,
      matchHint: people.length >= 2
        ? `${people.length} travelers arriving at ${airport} — coordinate a shared SUV or carpool (${openSeats} open seat${openSeats === 1 ? '' : 's'} listed).`
        : `Solo arrival at ${airport} — check if a driving carpool passes nearby.`
    });
  }
  return pods;
}

export function computeOutingPricing(outing, honoreeFree = false) {
  const optedIn = (outing.votes.must || 0) + (outing.votes.down || 0);
  const payingCount = honoreeFree && optedIn > 1 ? optedIn - 1 : optedIn;
  const meetsMin = optedIn >= (outing.minGuests || 1);
  const baseTotal = (outing.costPerPerson || 0) * Math.max(optedIn, outing.minGuests || 1);
  const livePerPerson = payingCount > 0 ? baseTotal / payingCount : outing.costPerPerson;
  return { optedIn, meetsMin, livePerPerson };
}
