/**
 * The Analog Button — Activity Pool Storage Adapter
 * Stage 1 (Default / Local): LocalStorageAdapter + URL-hash shareable community cards.
 * Stage 2 (Cloudflare Pages + D1): Auto-detects /api/analog-pool and syncs approved
 * user-created activities globally with $0/mo server cost.
 */

const USER_POOL_KEY = "cgibsonlab_analog_user_pool_v1";

// Seeded community examples so the "User-Created" badge is visible immediately in v1
const SEEDED_COMMUNITY = [
  {
    id: "uc-seed-001",
    title: "Neighborhood Dog-Park Bench Sketch",
    prompt: "Bring a pencil and index cards to the edge of a local dog park and draw five rapid 60-second cartoons of dogs mid-sprint.",
    durationMins: 30,
    markers: "101100111000000010100",
    category: "Paper & Sketch",
    source: "user-created",
    author: "Maya K.",
    createdAt: "2026-11-12T16:00:00Z"
  },
  {
    id: "uc-seed-002",
    title: "Two-Song Vinyl Kitchen Cleanup",
    prompt: "Put on two upbeat tracks across the room and race to wipe counters, clear dishes, and light one candle before track two fades.",
    durationMins: 12,
    markers: "000010000*01001010011",
    category: "Home Reset",
    source: "user-created",
    author: "Devon R.",
    createdAt: "2026-11-18T20:15:00Z"
  },
  {
    id: "uc-seed-003",
    title: "Blind Tea-Bag Sommelier Flight",
    prompt: "Steep three unmarked mugs of herbal or black teas in the kitchen, shuffle them with a friend, and rate aroma and flavor blind.",
    durationMins: 25,
    markers: "000101010*00010001101",
    category: "Kitchen Craft",
    source: "user-created",
    author: "Samira T.",
    createdAt: "2026-12-01T14:30:00Z"
  }
];

function loadLocalUserItems() {
  try {
    const raw = localStorage.getItem(USER_POOL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalUserItems(items) {
  try {
    localStorage.setItem(USER_POOL_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

/**
 * Encodes a user-created card into a compact URL hash (#card=...) so friends can
 * open and adopt the card even without a Stage 2 database.
 */
export function encodeCardShareHash(activity) {
  const payload = {
    t: activity.title,
    p: activity.prompt,
    d: activity.durationMins,
    m: activity.markers,
    c: activity.category,
    a: activity.author || "Community Builder"
  };
  const json = JSON.stringify(payload);
  const b64 = btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `#card=${b64}`;
}

export function decodeCardShareHash(hashString) {
  try {
    if (!hashString || !hashString.startsWith("#card=")) return null;
    const raw = hashString.slice(6).replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(raw)));
    const p = JSON.parse(json);
    if (!p || !p.t || !p.p || !/^[012*]{21}$/.test(p.m)) return null;
    return {
      id: `uc-shared-${Math.abs(hashCode(p.t + p.p))}`,
      title: String(p.t).slice(0, 70),
      prompt: String(p.p).slice(0, 200),
      durationMins: Math.max(10, Math.min(300, Number(p.d) || 30)),
      markers: p.m,
      category: String(p.c || "Out There").slice(0, 32),
      source: "user-created",
      author: String(p.a || "Shared Card").slice(0, 32),
      createdAt: new Date().toISOString()
    };
  } catch {
    return null;
  }
}

function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return h;
}

export class ActivityPoolAdapter {
  constructor() {
    this.mode = "local"; // flips to "d1" if /api/analog-pool responds cleanly
  }

  async loadCommunityActivities() {
    const localItems = loadLocalUserItems();
    try {
      const res = await fetch("/api/analog-pool", {
        method: "GET",
        headers: { Accept: "application/json" }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.items)) {
          this.mode = "d1";
          return this._dedupe([...data.items, ...localItems, ...SEEDED_COMMUNITY]);
        }
      }
    } catch {
      // Static local preview — stay cleanly in LocalStorageAdapter mode
    }
    this.mode = "local";
    return this._dedupe([...localItems, ...SEEDED_COMMUNITY]);
  }

  async submitCommunityActivity(draft) {
    const newItem = {
      id: `uc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: draft.title.trim(),
      prompt: draft.prompt.trim(),
      durationMins: Number(draft.durationMins),
      markers: draft.markers,
      category: draft.category || "Out There",
      source: "user-created",
      author: (draft.author || "Community Builder").trim() || "Community Builder",
      createdAt: new Date().toISOString()
    };

    // Always try Stage 2 Cloudflare Pages Function first if active
    if (this.mode === "d1") {
      try {
        const res = await fetch("/api/analog-pool", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newItem)
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Community pool rejected this submission." };
        }
        return { ok: true, item: data.item || newItem, persistedTo: "d1" };
      } catch {
        // Fall through to LocalStorage backup if network drops
      }
    }

    const existing = loadLocalUserItems();
    saveLocalUserItems([newItem, ...existing]);
    return { ok: true, item: newItem, persistedTo: "local" };
  }

  adoptSharedCard(sharedCard) {
    const existing = loadLocalUserItems();
    if (!existing.some(x => x.id === sharedCard.id || x.title.toLowerCase() === sharedCard.title.toLowerCase())) {
      saveLocalUserItems([sharedCard, ...existing]);
    }
    return sharedCard;
  }

  _dedupe(list) {
    const seen = new Set();
    const out = [];
    for (const item of list) {
      const k = (item.title || "").toLowerCase().trim();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push({ ...item, source: "user-created" });
    }
    return out;
  }
}
