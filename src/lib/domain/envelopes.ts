import { DEFAULT_ECONOMICS } from "@/config/economics";
import { parseGroupPrompt, type ParsedGroupPrompt } from "@/lib/ai/parser";
import { SeededRng } from "@/lib/sim/rng";
import { jaccard } from "@/lib/utils";
import type { Envelope, EnvelopeItem, MenuItem, Restaurant } from "./types";

const HUNGER_FACTOR = {
  normal: 1.0,
  hungry: 1.15,
  very_hungry: 1.3,
} as const;

export function computeEnvelopeBill(
  items: EnvelopeItem[],
  restaurant: Restaurant
): { subtotal: number; deliveryFee: number; platformFee: number; tax: number; discount: number; total: number } {
  const subtotal = items.reduce((s, x) => s + x.item.price * x.qty, 0);
  const deliveryFee = restaurant.deliveryFee;
  const platformFee = DEFAULT_ECONOMICS.PLATFORM_FEE;
  const tax = Math.round(subtotal * DEFAULT_ECONOMICS.TAX_RATE);
  const eligibleCoupons = restaurant.coupons
    .filter((c) => subtotal >= c.minOrder)
    .sort((a, b) => b.discount - a.discount);
  const discount = eligibleCoupons[0]?.discount ?? 0;
  const total = Math.max(0, subtotal + deliveryFee + platformFee + tax - discount);
  return { subtotal, deliveryFee, platformFee, tax, discount, total };
}

export function buildEnvelopes(params: {
  prompt: string | ParsedGroupPrompt;
  restaurants: Restaurant[];
  menus: MenuItem[];
  seed?: number;
}): { parsed: ParsedGroupPrompt; envelopes: Envelope[] } {
  const parsed = typeof params.prompt === "string" ? parseGroupPrompt(params.prompt) : params.prompt;
  const rng = new SeededRng(params.seed ?? 42);
  const portionsNeeded = Number((parsed.headcount * HUNGER_FACTOR[parsed.hunger]).toFixed(2));

  // Filter restaurants matching requested cuisines and NOT excluded
  let candidateRests = params.restaurants.filter((r) => {
    if (r.area === "city_mall") return false;
    const hay = `${r.name} ${r.cuisines.join(" ")}`.toLowerCase();
    if (parsed.excludedTerms.some((ex) => hay.includes(ex))) return false;
    if (parsed.cuisines.length === 0) return true;
    return parsed.cuisines.some((c) => r.cuisines.some((rc) => rc.toLowerCase().includes(c.toLowerCase())));
  });

  if (candidateRests.length === 0) {
    candidateRests = params.restaurants.filter((r) => r.area !== "city_mall");
  }

  const themes: Array<{
    theme: Envelope["theme"];
    tagline: string;
    scoreItem: (m: MenuItem) => number;
  }> = [
    {
      theme: "Crowd-Pleaser",
      tagline: "Balanced bestsellers loved by groups",
      scoreItem: (m) => m.rating * 20 + (m.tags.includes("shared") ? 15 : 0) + (m.tags.includes("bestseller") ? 10 : 0),
    },
    {
      theme: "Max Food per ₹",
      tagline: "Maximum portions & value inside budget",
      scoreItem: (m) => (m.serves / Math.max(40, m.price)) * 5000 + m.rating * 4,
    },
    {
      theme: "Top-Rated",
      tagline: "Highest-rated chef signatures",
      scoreItem: (m) => m.rating * 30 + (m.tags.includes("premium") ? 6 : 0),
    },
    {
      theme: "Wildcard",
      tagline: "Fun variety mix with sides & desserts",
      scoreItem: (m) => (m.category === "Sides" || m.category === "Desserts" ? 20 : 10) + m.rating * 12,
    },
  ];

  const candidates: Envelope[] = [];

  for (let tIdx = 0; tIdx < themes.length; tIdx++) {
    const themeDef = themes[tIdx];
    const rest = candidateRests[tIdx % candidateRests.length];
    const restMenu = params.menus.filter((m) => {
      if (m.restaurantId !== rest.id) return false;
      const lowerName = m.name.toLowerCase();
      return !parsed.excludedTerms.some((ex) => lowerName.includes(ex));
    });
    if (restMenu.length === 0) continue;

    // 50 randomized restarts keeping the best valid envelope for this theme
    let bestEnv: Envelope | null = null;
    for (let trial = 0; trial < 50; trial++) {
      const picked = new Map<string, number>();
      const ordered = [...restMenu].sort(
        (a, b) =>
          themeDef.scoreItem(b) + (trial > 0 ? rng.next() * 18 : 0) -
          (themeDef.scoreItem(a) + (trial > 0 ? rng.next() * 18 : 0))
      );

      let vegPortions = 0;
      let nonVegPortions = 0;

      // Ensure minimum veg/non-veg representation first
      const vegItems = ordered.filter((m) => m.veg);
      const nonVegItems = ordered.filter((m) => !m.veg);

      const addIfFits = (item: MenuItem): boolean => {
        const curQty = picked.get(item.id) ?? 0;
        if (curQty >= 3) return false;
        picked.set(item.id, curQty + 1);
        const list = Array.from(picked.entries()).map(([id, qty]) => ({
          item: restMenu.find((m) => m.id === id)!,
          restaurantName: rest.name,
          qty,
        }));
        const bill = computeEnvelopeBill(list, rest);
        if (bill.total > parsed.maxBudget) {
          if (curQty === 0) picked.delete(item.id);
          else picked.set(item.id, curQty);
          return false;
        }
        if (item.veg) vegPortions += item.serves;
        else nonVegPortions += item.serves;
        return true;
      };

      const targetVeg = parsed.vegCount * HUNGER_FACTOR[parsed.hunger];
      const targetNonVeg = parsed.nonVegCount * HUNGER_FACTOR[parsed.hunger];

      for (const vi of vegItems) {
        if (vegPortions >= targetVeg) break;
        addIfFits(vi);
      }
      for (const nvi of nonVegItems) {
        if (nonVegPortions >= targetNonVeg) break;
        addIfFits(nvi);
      }
      // Fill remaining portions inside budget
      for (const item of ordered) {
        if (vegPortions + nonVegPortions >= portionsNeeded) break;
        addIfFits(item);
      }

      // Bonus dessert/drink if room left
      if (trial % 2 === 1) {
        const extras = ordered.filter((m) => m.category === "Desserts" || m.category === "Beverages" || m.category === "Sides");
        if (extras[0]) addIfFits(extras[0]);
      }

      const itemsList: EnvelopeItem[] = Array.from(picked.entries()).map(([id, qty]) => ({
        item: restMenu.find((m) => m.id === id)!,
        restaurantName: rest.name,
        qty,
      }));
      if (itemsList.length === 0) continue;

      const bill = computeEnvelopeBill(itemsList, rest);
      const totalPortions = Number(itemsList.reduce((s, x) => s + x.item.serves * x.qty, 0).toFixed(1));
      const vegCount = itemsList.filter((x) => x.item.veg).reduce((s, x) => s + x.qty, 0);
      const nonVegCount = itemsList.filter((x) => !x.item.veg).reduce((s, x) => s + x.qty, 0);
      const avgRating = Number(
        (itemsList.reduce((s, x) => s + x.item.rating * x.qty, 0) / itemsList.reduce((s, x) => s + x.qty, 0)).toFixed(2)
      );

      if (bill.total <= parsed.maxBudget && totalPortions >= Math.min(portionsNeeded, parsed.headcount * 0.8)) {
        const env: Envelope = {
          id: `env_${tIdx + 1}_${rest.id}`,
          theme: themeDef.theme,
          tagline: themeDef.tagline,
          restaurantId: rest.id,
          restaurantName: rest.name,
          items: itemsList,
          ...bill,
          portions: totalPortions,
          vegCount,
          nonVegCount,
          avgRating,
          votes: [],
          why: [
            `₹${bill.total} all-in (strictly under ₹${parsed.maxBudget} incl. GST & fees)`,
            `Serves ${totalPortions} (target ${portionsNeeded} for ${parsed.headcount} ${parsed.hunger.replace("_", " ")})`,
            `${vegCount} veg · ${nonVegCount} non-veg items${bill.discount > 0 ? ` · ₹${bill.discount} coupon auto-applied` : ""}`,
          ],
        };
        if (
          !bestEnv ||
          (themeDef.theme === "Max Food per ₹"
            ? env.portions / env.total > bestEnv.portions / bestEnv.total
            : themeDef.theme === "Top-Rated"
            ? env.avgRating > bestEnv.avgRating
            : env.total > bestEnv.total && env.avgRating >= bestEnv.avgRating - 0.1)
        ) {
          bestEnv = env;
        }
      }
    }

    if (bestEnv) candidates.push(bestEnv);
  }

  // Keep up to 4 diverse valid envelopes (item Jaccard < 0.5)
  const chosen: Envelope[] = [];
  for (const c of candidates) {
    const cIds = c.items.map((x) => x.item.id);
    const tooSimilar = chosen.some((k) => jaccard(k.items.map((x) => x.item.id), cIds) >= 0.5);
    if (!tooSimilar) chosen.push(c);
  }
  if (chosen.length < 3) {
    for (const c of candidates) {
      if (!chosen.some((k) => k.id === c.id)) chosen.push(c);
      if (chosen.length >= 4) break;
    }
  }

  return { parsed, envelopes: chosen.slice(0, 4) };
}

export function pickWinningEnvelope(envelopes: Envelope[]): Envelope | null {
  if (envelopes.length === 0) return null;
  return [...envelopes].sort((a, b) => {
    if (b.votes.length !== a.votes.length) return b.votes.length - a.votes.length;
    if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
    return a.total - b.total;
  })[0];
}

/**
 * Distributes the winning envelope's item units across split members
 * round-robin (payer first) so each member's `itemTotal` reflects the real
 * dishes they are settling for — enabling a genuinely itemized Splitwise ledger
 * instead of an arbitrary equal quarter of the bill.
 */
export function distributeEnvelopeItemsToMembers(
  items: EnvelopeItem[],
  memberIds: string[]
): Array<{ studentId: string; itemTotal: number }> {
  const totals = memberIds.map((studentId) => ({ studentId, itemTotal: 0 }));
  if (memberIds.length === 0) return totals;
  let cursor = 0;
  for (const envelopeItem of items) {
    for (let unit = 0; unit < envelopeItem.qty; unit++) {
      totals[cursor % memberIds.length].itemTotal += envelopeItem.item.price;
      cursor++;
    }
  }
  return totals;
}
