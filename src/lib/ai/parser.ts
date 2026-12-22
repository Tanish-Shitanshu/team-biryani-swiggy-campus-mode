import { HINGLISH_SYNONYMS, HINDI_NUMBERS, STOP_WORDS } from "./lexicon";
import type { HungerLevel, SpiceLevel } from "@/lib/domain/types";

export interface ParsedSpeakPayQuery {
  raw: string;
  normalizedTerms: string[];
  dishQuery: string;
  qty: number;
  maxPrice?: number;
  spice?: SpiceLevel;
  dietHint?: "veg" | "egg" | "non-veg";
  proteinHint: boolean;
  isUsual: boolean;
  restaurantHint?: string;
  engine: "rules" | "gemini";
}

export interface ParsedGroupPrompt {
  raw: string;
  cuisines: string[];
  excludedTerms: string[];
  maxBudget: number;
  headcount: number;
  vegCount: number;
  nonVegCount: number;
  hunger: HungerLevel;
  spice?: SpiceLevel;
  engine: "rules" | "gemini";
}

export function parseSpeakPayQuery(raw: string): ParsedSpeakPayQuery {
  const cleaned = raw.trim().toLowerCase().replace(/[₹]/g, "rs ");
  const tokens = cleaned.split(/[^a-z0-9]+/).filter(Boolean);

  // Quantity
  let qty = 1;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^\d+$/.test(t)) {
      const n = Number(t);
      const prev = tokens[i - 1] ?? "";
      if (n >= 1 && n <= 10 && !["under", "below", "rs", "inr", "budget"].includes(prev)) {
        qty = n;
        break;
      }
    }
    if (HINDI_NUMBERS[t] && (i === 0 || tokens[i - 1] === "order" || tokens[i - 1] === "aur")) {
      qty = HINDI_NUMBERS[t];
      break;
    }
  }

  // Max price ("under 150", "below rs 200", "within 120")
  let maxPrice: number | undefined;
  const priceMatch = cleaned.match(/(?:under|below|within|max|rs|inr)\s*(\d{2,4})/);
  if (priceMatch) {
    maxPrice = Number(priceMatch[1]);
  }

  // Restaurant hint ("from melrose", "from omelette express")
  let restaurantHint: string | undefined;
  const fromMatch = raw.match(/\bfrom\s+([A-Za-z0-9 '&-]{2,30})/i);
  if (fromMatch) {
    restaurantHint = fromMatch[1].replace(/\b(under|below|please|pls|fast|now)\b.*$/i, "").trim();
  }

  // Flags
  const isUsual = /\b(usual|hamesha|daily|regular|same as last|repeat)\b/i.test(raw);
  const proteinHint = /\b(protein|gym|workout|healthy|diet|lean|egg white)\b/i.test(raw);

  let spice: SpiceLevel | undefined;
  if (/\b(spicy|tikha|teekha|chatpata|fiery|hot)\b/i.test(raw)) spice = "spicy";
  else if (/\b(mild|kam mirch|no spice|light)\b/i.test(raw)) spice = "mild";

  let dietHint: "veg" | "egg" | "non-veg" | undefined;
  if (/\b(non[- ]?veg|chicken|mutton|keema)\b/i.test(raw)) dietHint = "non-veg";
  else if (/\b(egg|anda|omelette|omlet|amlet)\b/i.test(raw)) dietHint = "egg";
  else if (/\b(pure veg|veg|paneer|dal|rajma|chole)\b/i.test(raw)) dietHint = "veg";

  // Normalized search terms
  const normSet = new Set<string>();
  for (const t of tokens) {
    if (STOP_WORDS.has(t)) continue;
    if (/^\d+$/.test(t)) continue;
    if (HINDI_NUMBERS[t]) continue;
    if (restaurantHint && restaurantHint.toLowerCase().includes(t)) continue;
    const mapped = HINGLISH_SYNONYMS[t] ?? t;
    for (const part of mapped.split(" ")) {
      if (part && !STOP_WORDS.has(part)) normSet.add(part);
    }
  }

  const normalizedTerms = Array.from(normSet);
  const dishQuery = normalizedTerms.join(" ") || (isUsual ? "usual" : cleaned);

  return {
    raw,
    normalizedTerms,
    dishQuery,
    qty,
    maxPrice,
    spice,
    dietHint,
    proteinHint,
    isUsual,
    restaurantHint,
    engine: "rules",
  };
}

export function parseGroupPrompt(raw: string): ParsedGroupPrompt {
  const lower = raw.toLowerCase().replace(/[₹,]/g, " ");

  // Budget
  let maxBudget = 2000;
  const budgetMatch = lower.match(/budget\s*(?:is|of|:)?\s*(?:rs\.?|inr)?\s*(\d{3,5})/);
  const underMatch = lower.match(/(?:under|within|max|around|for)\s*(?:rs\.?|inr)?\s*(\d{3,5})/);
  const bareMatch = lower.match(/\b(\d{3,5})\b/);
  if (budgetMatch) maxBudget = Number(budgetMatch[1]);
  else if (underMatch) maxBudget = Number(underMatch[1]);
  else if (bareMatch) maxBudget = Number(bareMatch[1]);

  // Headcount
  let headcount = 4;
  const peopleMatch = lower.match(/(\d{1,2})\s*(?:people|friends|log|members|persons|guys|eaters|of us|pax)/);
  if (peopleMatch) headcount = Number(peopleMatch[1]);
  else {
    for (const [word, num] of Object.entries(HINDI_NUMBERS)) {
      if (new RegExp(`\\b${word}\\s+(?:people|friends|log|members|guys)`).test(lower)) {
        headcount = num;
        break;
      }
    }
  }
  headcount = Math.max(2, Math.min(12, headcount));

  // Veg / non-veg counts
  let vegCount = 0;
  const vegMatch = lower.match(/(\d{1,2})\s*veg\b/);
  if (vegMatch) {
    vegCount = Math.min(headcount, Number(vegMatch[1]));
  } else if (/\ball\s*veg\b|\bpure\s*veg\b/.test(lower)) {
    vegCount = headcount;
  } else {
    vegCount = Math.floor(headcount / 2);
  }
  const nonVegCount = Math.max(0, headcount - vegCount);

  // Negations ("biryani nahi", "no pizza", "without mushroom")
  const excludedTerms: string[] = [];
  const nahiMatches = lower.matchAll(/([a-z]+)\s+(?:nahi|nhi|mat|nope|na)/g);
  for (const m of nahiMatches) {
    if (m[1] && !STOP_WORDS.has(m[1])) excludedTerms.push(m[1]);
  }
  const noMatches = lower.matchAll(/(?:no|not|without|skip|exclude)\s+([a-z]+)/g);
  for (const m of noMatches) {
    if (m[1] && !STOP_WORDS.has(m[1])) excludedTerms.push(m[1]);
  }

  // Desired cuisines
  const knownCuisines = ["italian", "pizza", "pasta", "biryani", "chinese", "north indian", "rolls", "momos", "burgers", "healthy", "desserts", "south indian", "mexican", "mughlai"];
  const cuisines: string[] = [];
  for (const c of knownCuisines) {
    if (lower.includes(c) && !excludedTerms.some((ex) => c.includes(ex))) {
      cuisines.push(c === "pizza" || c === "pasta" ? "Italian" : c.replace(/\b\w/g, (ch) => ch.toUpperCase()));
    }
  }
  const uniqueCuisines = Array.from(new Set(cuisines));

  // Hunger
  let hunger: HungerLevel = "normal";
  if (/very hungry|starving|bhook|bahut bhook|super hungry|famished/.test(lower)) hunger = "very_hungry";
  else if (/hungry|good appetite|filling/.test(lower)) hunger = "hungry";

  let spice: SpiceLevel | undefined;
  if (/spicy|tikha|teekha/.test(lower)) spice = "spicy";
  else if (/mild|not spicy/.test(lower)) spice = "mild";

  return {
    raw,
    cuisines: uniqueCuisines,
    excludedTerms: Array.from(new Set(excludedTerms)),
    maxBudget,
    headcount,
    vegCount,
    nonVegCount,
    hunger,
    spice,
    engine: "rules",
  };
}
