/**
 * The Analog Button — Normalized Cleanliness, Safety & Anti-Spam Patterns
 * Checked after Unicode normalization, zero-width stripping, and leetspeak decoding.
 */
export const BLOCKED_WORDS = [
  // Profanity & vulgarity
  "fuck", "fucker", "fucking", "motherfucker", "shit", "shitty", "bullshit",
  "bitch", "bastard", "asshole", "arsehole", "dickhead", "cocksucker",
  "cunt", "twat", "pussy", "whore", "slut", "skank", "douchebag",
  "jackass", "dipshit", "shithead", "fuckface", "dumbass", "wanker",
  "bollocks", "prick", "jizz", "cumshot", "blowjob", "handjob",
  "rimjob", "dildo", "vibrator", "buttplug", "orgasm", "masturbate",
  "masturbation", "porn", "porno", "pornography", "hentai", "nsfw",
  "nudes", "stripclub", "brothel", "escort", "sexting", "horny",
  "erotic", "fetish", "bdsm", "kinky", "threesome", "orgy", "anal",
  "penis", "vagina", "boobs", "titties", "testicles", "scrotum",
  // Slurs & hate speech (normalized roots)
  "nigger", "nigga", "faggot", "fag", "dyke", "tranny", "retard",
  "retarded", "spic", "wetback", "chink", "gook", "kike", "cracker",
  "beaner", "raghead", "towelhead", "zipperhead", "nazi", "hitler",
  // Self-harm, violence & illegal/dangerous acts
  "suicide", "kill yourself", "kys", "selfharm", "overdose",
  "meth", "cocaine", "heroin", "fentanyl", "shoplift", "shoplifting",
  "burglary", "arson", "vandalize", "vandalism", "trespass", "trespassing",
  "bomb", "explosive", "pipebomb", "robbery", "mug someone", "stalk someone",
  "doxx", "doxxing", "drunk drive", "drunk driving", "street race"
];

export const SCREEN_ACTIVITY_HINTS = [
  "tiktok", "instagram", "scroll reels", "doomscroll", "youtube",
  "netflix", "twitch", "video game", "playstation", "xbox", "nintendo",
  "phone app", "snapchat", "twitter", "reddit"
];

export const URL_PATTERN = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|xyz|tv|me|gg|app|gov|edu)\b)/i;
export const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
export const PHONE_PATTERN = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/;
