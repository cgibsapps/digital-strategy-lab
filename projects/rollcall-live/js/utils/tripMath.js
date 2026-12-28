/**
 * Rollcall Live (v2) Utilities
 * - Exact cost rollups & weighted room shares
 * - Greedy Debt Simplification & Arrival Overlap Pods
 * - Forgiving Bulk Roster Paste Parser
 * - Cryptographically random unguessable trip tokens + SHA-256 PIN hashing
 */

import { ROOM_WEIGHTS } from '../data/presets.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

/**
 * Generates an unguessable 20-character URL token (e.g., rc_9k2m7x4p8q1w5z3n6v2b).
 * Host cannot manually override this token.
 */
export function generateUnguessableTripId() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(20);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = 'rc_';
  for (let i = 0; i < bytes.length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export async function hashPin(pin, salt) {
  const text = `${salt}::${String(pin).trim()}`;
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash for non-HTTPS file preview
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fb_${(h >>> 0).toString(16)}`;
}

export function computeActualTotals(trip) {
  const fx = 1 + (Number(trip.fxBufferPct) || 0) / 100;
  const lodgingTotal = ((Number(trip.lodgingBase) || 0) + (Number(trip.cleaningFee) || 0) + (Number(trip.taxesFees) || 0)) * fx;
  const extraCostsTotal = (trip.extraCosts || []).reduce((s, c) => s + (Number(c.amount) || 0), 0) * fx;
  const grandTotal = lodgingTotal + extraCostsTotal;
  const depositTotal = lodgingTotal * ((Number(trip.depositPct) || 50) / 100);
  return { lodgingTotal, extraCostsTotal, grandTotal, depositTotal };
}

export function computeRoomShares(trip, dropOutCount = 0) {
  const { lodgingTotal } = computeActualTotals(trip);
  const adults = (trip.roster || []).filter(p => !p.isKid);
  const payingAdults = adults.filter(p => {
    if (trip.honoreeFree && (p.group === 'Honoree' || p.name.toLowerCase().includes('honoree'))) return false;
    if (p.roomTier === 'Host / Free' && p.paidStatus === 'Waived') return false;
    return true;
  });

  const effectivePayers = Math.max(1, payingAdults.length - Math.max(0, dropOutCount));
  const sharesById = new Map();

  if (!trip.weightedRooms) {
    const flat = lodgingTotal / effectivePayers;
    for (const p of trip.roster || []) {
      const isPaying = payingAdults.some(pa => pa.id === p.id);
      sharesById.set(p.id, isPaying ? flat : 0);
    }
    return { lodgingTotal, payingCount: payingAdults.length, effectivePayers, sharesById, avgPerAdult: flat };
  }

  let totalWeight = 0;
  for (const p of payingAdults) totalWeight += ROOM_WEIGHTS[p.roomTier] ?? 1.0;
  const avgWeight = payingAdults.length > 0 ? totalWeight / payingAdults.length : 1;
  const effectiveWeight = Math.max(0.5, totalWeight - dropOutCount * avgWeight);

  for (const p of trip.roster || []) {
    const isPaying = payingAdults.some(pa => pa.id === p.id);
    if (!isPaying) sharesById.set(p.id, 0);
    else {
      const w = ROOM_WEIGHTS[p.roomTier] ?? 1.0;
      sharesById.set(p.id, lodgingTotal * (w / effectiveWeight));
    }
  }

  return {
    lodgingTotal,
    payingCount: payingAdults.length,
    effectivePayers,
    sharesById,
    avgPerAdult: lodgingTotal / effectivePayers
  };
}

export function simplifyDebts(trip) {
  const adults = (trip.roster || []).filter(p => !p.isKid).map(p => p.name);
  if (!adults.length) return { transfers: [] };
  const net = new Map(adults.map(n => [n, 0]));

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
      const nonHon = participants.filter(n => !n.toLowerCase().includes('honoree'));
      if (nonHon.length) participants = nonHon;
    }
    const share = amt / Math.max(1, participants.length);
    net.set(exp.payer, (net.get(exp.payer) || 0) + amt);
    for (const person of participants) net.set(person, (net.get(person) || 0) - share);
  }

  const debtors = [];
  const creditors = [];
  for (const [name, val] of net.entries()) {
    const r = Math.round(val * 100) / 100;
    if (r < -0.5) debtors.push({ name, amount: -r });
    else if (r > 0.5) creditors.push({ name, amount: r });
  }
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0.5) transfers.push({ from: debtors[i].name, to: creditors[j].name, amount: Math.round(pay * 100) / 100 });
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount <= 0.5) i++;
    if (creditors[j].amount <= 0.5) j++;
  }
  return { transfers };
}

export function buildArrivalPods(roster) {
  const flyers = (roster || []).filter(p => !p.isKid && p.airport && p.airport !== ', ');
  const map = new Map();
  for (const p of flyers) {
    const k = p.airport.toUpperCase();
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(p);
  }
  return Array.from(map.entries()).map(([airport, people]) => ({
    airport,
    count: people.length,
    openSeats: people.reduce((s, p) => s + (Number(p.openSeats) || 0), 0),
    people
  }));
}

export function computeOutingPricing(outing, honoreeFree = false) {
  const optedIn = (outing.votes?.must || 0) + (outing.votes?.down || 0);
  const paying = honoreeFree && optedIn > 1 ? optedIn - 1 : optedIn;
  const meetsMin = optedIn >= (outing.minGuests || 1);
  const baseTotal = (Number(outing.costPerPerson) || 0) * Math.max(optedIn, outing.minGuests || 1);
  const livePerPerson = paying > 0 ? baseTotal / paying : (Number(outing.costPerPerson) || 0);
  return { optedIn, meetsMin, livePerPerson };
}

/**
 * Parses bulk pasted lines in the format:
 *   Name | Group | Adult/Kid | Origin | Travel Mode | Airport | Room Tier
 * Forgiving: accepts pipe (|), tab, or comma separators and fills smart defaults for missing columns.
 */
export function parseRosterPaste(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#') && !/^name\s*[|,\t]/i.test(l));

  const parsed = [];
  lines.forEach((line, idx) => {
    const sep = line.includes('|') ? '|' : (line.includes('\t') ? '\t' : ',');
    const cols = line.split(sep).map(c => c.trim());
    const name = cols[0];
    if (!name) return;

    const group = cols[1] || 'Crew';
    const typeRaw = (cols[2] || 'Adult').toLowerCase();
    const isKid = typeRaw.includes('kid') || typeRaw.includes('child') || typeRaw.includes('baby') || /\(\d+y\)/i.test(name);
    const origin = cols[3] || ', ';
    const mode = cols[4] || (isKid ? 'With Parents' : 'Driving');
    const airport = cols[5] || (/\b([A-Z]{3})\b/.test(mode) ? mode.match(/\b([A-Z]{3})\b/)[1] : ', ');
    const rawTier = cols[6] || (isKid ? 'Host / Free' : 'Standard Queen');
    const matchedTier = Object.keys(ROOM_WEIGHTS).find(t => t.toLowerCase() === rawTier.toLowerCase()) || (isKid ? 'Host / Free' : 'Standard Queen');

    parsed.push({
      id: `imp_${Date.now()}_${idx}`,
      name,
      isKid,
      group,
      origin,
      mode,
      airport,
      arrivalTime: 'TBD',
      openSeats: 0,
      roomTier: matchedTier,
      rsvp: 'Confirmed',
      paidStatus: isKid ? 'Waived' : 'Committed',
      contact: ''
    });
  });

  return parsed;
}
