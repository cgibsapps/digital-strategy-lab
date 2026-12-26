/**
 * The Analog Button — 21 "This vs. That" Qualifier Taxonomy
 * Compact 21-character vector format: each position maps 1:1 to QUALIFIERS[index].
 * Wildcard '*' in built-in catalog items matches any chosen value on that axis.
 */
export const QUALIFIERS = [
  {
    "idx": 0,
    "key": "setting",
    "group": "Core 5",
    "label": "Setting",
    "weight": 3.0,
    "choices": [
      "Inside",
      "Outside"
    ]
  },
  {
    "idx": 1,
    "key": "budget",
    "group": "Core 5",
    "label": "Budget",
    "weight": 3.0,
    "choices": [
      "Free",
      "Cheap ($1\u2013$20)",
      "Pricey ($20+)"
    ]
  },
  {
    "idx": 2,
    "key": "distance",
    "group": "Core 5",
    "label": "Distance",
    "weight": 3.0,
    "choices": [
      "Right Here",
      "Nearby (\u226415m)",
      "Far Away"
    ]
  },
  {
    "idx": 3,
    "key": "conventionality",
    "group": "Core 5",
    "label": "Conventionality",
    "weight": 1.6,
    "choices": [
      "Typical",
      "Out There"
    ]
  },
  {
    "idx": 4,
    "key": "vibe",
    "group": "Core 5",
    "label": "Vibe / Energy",
    "weight": 1.6,
    "choices": [
      "Lowkey",
      "Highkey"
    ]
  },
  {
    "idx": 5,
    "key": "company",
    "group": "Logistics & Time",
    "label": "Company",
    "weight": 2.4,
    "choices": [
      "Solo",
      "Duo",
      "Group (3+)"
    ]
  },
  {
    "idx": 6,
    "key": "timeWindow",
    "group": "Logistics & Time",
    "label": "Time Window",
    "weight": 2.2,
    "choices": [
      "Quick (10\u201325m)",
      "Medium (30\u201390m)",
      "Deep Block (2h+)"
    ]
  },
  {
    "idx": 7,
    "key": "prep",
    "group": "Logistics & Time",
    "label": "Prep Friction",
    "weight": 1.5,
    "choices": [
      "Zero Prep",
      "Light Supplies"
    ]
  },
  {
    "idx": 8,
    "key": "weather",
    "group": "Logistics & Time",
    "label": "Weather",
    "weight": 2.0,
    "choices": [
      "Rain-Proof",
      "Fair Weather Only"
    ]
  },
  {
    "idx": 9,
    "key": "timeOfDay",
    "group": "Logistics & Time",
    "label": "Time of Day",
    "weight": 1.8,
    "choices": [
      "Daylight",
      "After Dark"
    ]
  },
  {
    "idx": 10,
    "key": "mess",
    "group": "Logistics & Time",
    "label": "Cleanup / Mess",
    "weight": 1.4,
    "choices": [
      "Clean & Tidy",
      "Hands-On / Messy"
    ]
  },
  {
    "idx": 11,
    "key": "physical",
    "group": "Body & Mind",
    "label": "Physical Effort",
    "weight": 1.5,
    "choices": [
      "Still / Seated",
      "Moving / Active"
    ]
  },
  {
    "idx": 12,
    "key": "mental",
    "group": "Body & Mind",
    "label": "Mental Load",
    "weight": 1.4,
    "choices": [
      "Mindless / Restorative",
      "Brainy / Focused"
    ]
  },
  {
    "idx": 13,
    "key": "mode",
    "group": "Body & Mind",
    "label": "Output vs. Intake",
    "weight": 1.3,
    "choices": [
      "Make Something",
      "Experience Something"
    ]
  },
  {
    "idx": 14,
    "key": "utility",
    "group": "Body & Mind",
    "label": "Utility",
    "weight": 1.3,
    "choices": [
      "Purely for Fun",
      "Quietly Productive"
    ]
  },
  {
    "idx": 15,
    "key": "tone",
    "group": "Body & Mind",
    "label": "Tone",
    "weight": 1.2,
    "choices": [
      "Playful / Silly",
      "Grounded / Reflective"
    ]
  },
  {
    "idx": 16,
    "key": "soundscape",
    "group": "Social & Texture",
    "label": "Soundscape",
    "weight": 1.2,
    "choices": [
      "Quiet / Peaceful",
      "Lively / Noisy"
    ]
  },
  {
    "idx": 17,
    "key": "social",
    "group": "Social & Texture",
    "label": "Social Exposure",
    "weight": 1.8,
    "choices": [
      "Keep to Yourself",
      "Interact With People"
    ]
  },
  {
    "idx": 18,
    "key": "familiarity",
    "group": "Social & Texture",
    "label": "Familiarity",
    "weight": 1.1,
    "choices": [
      "Nostalgic / Classic",
      "Novel / First-Time"
    ]
  },
  {
    "idx": 19,
    "key": "pace",
    "group": "Social & Texture",
    "label": "Pace",
    "weight": 1.2,
    "choices": [
      "Slow / Unhurried",
      "Brisk / Timed"
    ]
  },
  {
    "idx": 20,
    "key": "aftermath",
    "group": "Social & Texture",
    "label": "Aftermath",
    "weight": 1.1,
    "choices": [
      "Leaves a Keepsake",
      "Ephemeral / No Trace"
    ]
  }
];

export const QUALIFIER_GROUPS = [
  { id: "core",      title: "Core 5 Qualifiers",  subtitle: "Always visible — set your baseline vibe", indices: [0, 1, 2, 3, 4] },
  { id: "logistics", title: "Logistics & Time",   subtitle: "Who, how long, prep, weather & mess",     indices: [5, 6, 7, 8, 9, 10] },
  { id: "bodymind",  title: "Body & Mind",        subtitle: "Effort, focus, making vs. taking in",     indices: [11, 12, 13, 14, 15] },
  { id: "texture",   title: "Social & Texture",   subtitle: "Noise, people, novelty, pace & keepsake", indices: [16, 17, 18, 19, 20] }
];

export const CATEGORIES = [
  "Observation", "Paper & Sketch", "Neighborhood", "Writing", "Kitchen Craft",
  "Curiosity", "Home Reset", "Nature", "Sound & Music", "Play & Games",
  "Movement", "Body Reset", "Night Owl", "Social & Group", "Culture",
  "Excursion", "Out There"
];
