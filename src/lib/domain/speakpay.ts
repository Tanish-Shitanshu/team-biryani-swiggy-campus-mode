import { DEFAULT_ECONOMICS } from "@/config/economics";
import { getHourDecimal } from "@/lib/sim/clock";
import { parseSpeakPayQuery, type ParsedSpeakPayQuery } from "@/lib/ai/parser";
import type { DeliveryPool, MenuItem, Restaurant, Student } from "./types";

export interface SpeakPayOption {
  id: string;
  tag: "Your Usual" | "Top Match" | "Best Value" | "Fastest";
  item: MenuItem;
  restaurant: Restaurant;
  qty: number;
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  tax: number;
  totalBeforeCoins: number;
  etaMin: number;
  score: number;
  why: string[];
  livePool?: { poolId: string; savedFee: number; participantsCount: number };
}

function isRestaurantOpen(r: Restaurant, hourDec: number): boolean {
  if (r.closeHour > 24) {
    return hourDec >= r.openHour || hourDec <= r.closeHour - 24;
  }
  return hourDec >= r.openHour && hourDec <= r.closeHour;
}

function isDietCompatible(item: MenuItem, diet: Student["tasteDNA"]["diet"]): boolean {
  if (diet === "veg" || diet === "jain") return item.veg && !item.egg;
  if (diet === "egg") return item.veg || item.egg;
  return true;
}

function computeTokenOverlap(queryTerms: string[], item: MenuItem, restaurant: Restaurant): number {
  if (queryTerms.length === 0) return 0.5;
  const hay = `${item.name} ${item.category} ${item.tags.join(" ")} ${restaurant.name} ${restaurant.cuisines.join(" ")}`.toLowerCase();
  let hits = 0;
  for (const term of queryTerms) {
    if (hay.includes(term)) hits++;
  }
  return hits / queryTerms.length;
}

export function rankSpeakPayOptions(params: {
  query: string | ParsedSpeakPayQuery;
  student: Student;
  restaurants: Restaurant[];
  menus: MenuItem[];
  nowIso: string;
  openPools?: DeliveryPool[];
}): { parsed: ParsedSpeakPayQuery; options: SpeakPayOption[] } {
  const parsed = typeof params.query === "string" ? parseSpeakPayQuery(params.query) : params.query;
  const { student, restaurants, menus, nowIso } = params;
  const openPools = params.openPools ?? [];
  const hourDec = getHourDecimal(nowIso);

  const restMap = new Map(restaurants.map((r) => [r.id, r]));

  // Find past usuals
  const pastItemIds = new Set(student.orderHistory.flatMap((o) => o.itemIds));
  const pastRestNames = student.orderHistory.map((o) => o.restaurantName.toLowerCase());

  const scored: Array<SpeakPayOption & { baseScore: number }> = [];

  for (const item of menus) {
    const r = restMap.get(item.restaurantId);
    if (!r || r.area === "city_mall") continue; // campus-deliverable only
    if (!isRestaurantOpen(r, hourDec)) {
      // Allow breakfast items in demo regardless of minor clock skew if query matches strongly
      const strongMatch = computeTokenOverlap(parsed.normalizedTerms, item, r) >= 0.8;
      if (!strongMatch) continue;
    }

    // Hard diet filter (respect query override only if compatible)
    if (!isDietCompatible(item, student.tasteDNA.diet)) continue;
    if (parsed.dietHint === "veg" && (!item.veg || item.egg)) continue;

    // Hard allergen filter
    if (
      student.tasteDNA.allergens.some((a) =>
        `${item.name} ${item.description}`.toLowerCase().includes(a.toLowerCase())
      )
    ) {
      continue;
    }

    // Restaurant hint filter if specified
    if (
      parsed.restaurantHint &&
      !r.name.toLowerCase().includes(parsed.restaurantHint.toLowerCase())
    ) {
      continue;
    }

    // Usual match check
    const isExactUsual = pastItemIds.has(item.id);
    const matchesUsualQuery = parsed.isUsual && isExactUsual;

    // Token match
    const overlap = computeTokenOverlap(parsed.normalizedTerms, item, r);
    if (!matchesUsualQuery && parsed.normalizedTerms.length > 0 && overlap < 0.45) {
      continue;
    }

    const subtotal = item.price * parsed.qty;
    const deliveryFee = r.deliveryFee;
    const platformFee = DEFAULT_ECONOMICS.PLATFORM_FEE;
    const tax = Math.round(subtotal * DEFAULT_ECONOMICS.TAX_RATE);
    const totalBeforeCoins = subtotal + deliveryFee + platformFee + tax;

    if (parsed.maxPrice && totalBeforeCoins > parsed.maxPrice && subtotal > parsed.maxPrice) {
      continue;
    }

    const etaMin = r.prepMin + Math.round(r.distanceKm * 5);

    // Composite score per PLAN.md §3.2
    let tasteFit = 0.5;
    if (student.tasteDNA.cuisines.some((c) => r.cuisines.includes(c))) tasteFit += 0.25;
    if ((parsed.proteinHint || student.tasteDNA.proteinFocus) && item.tags.includes("high-protein")) tasteFit += 0.25;
    if (parsed.spice && item.spice === parsed.spice) tasteFit += 0.2;
    else if (!parsed.spice && item.spice === student.tasteDNA.spice) tasteFit += 0.1;
    tasteFit = Math.min(1, tasteFit);

    const ratingNorm = Math.max(0, Math.min(1, (item.rating - 3.5) / 1.5));
    const etaScore = Math.max(0, Math.min(1, 1 - (etaMin - 10) / 30));
    const valueScore = Math.max(0, Math.min(1, 1 - (totalBeforeCoins - 80) / 350));
    const reliability = r.reliability;
    const usualBoost = isExactUsual ? 0.5 : pastRestNames.includes(r.name.toLowerCase()) ? 0.15 : 0;

    const baseScore =
      0.3 * tasteFit +
      0.25 * ratingNorm +
      0.2 * etaScore +
      0.15 * valueScore +
      0.1 * reliability +
      overlap * 0.25;
    const score = Number((baseScore + usualBoost).toFixed(3));

    const why: string[] = [];
    if (isExactUsual) why.push("Exact match to your past usual order");
    if (student.tasteDNA.proteinFocus && item.tags.includes("high-protein")) {
      why.push("High-protein pick matching your Taste DNA");
    } else if (parsed.spice && item.spice === parsed.spice) {
      why.push(`Matches your "${parsed.spice}" preference`);
    }
    why.push(`Rated ${item.rating}★ · ~${etaMin} min ETA · ${Math.round(r.reliability * 100)}% on-time`);
    if (student.orderHistory.length === 0) {
      why.push("Works for first-time users (0 past orders, 0 Coins)");
    }

    const matchingPool = openPools.find(
      (p) => p.status === "open" && p.restaurantId === r.id && p.participants.length < DEFAULT_ECONOMICS.POOL_MAX
    );

    scored.push({
      id: `${r.id}_${item.id}`,
      tag: isExactUsual ? "Your Usual" : "Top Match",
      item,
      restaurant: r,
      qty: parsed.qty,
      subtotal,
      deliveryFee,
      platformFee,
      tax,
      totalBeforeCoins,
      etaMin,
      score,
      baseScore,
      why: why.slice(0, 3),
      livePool: matchingPool
        ? {
            poolId: matchingPool.id,
            savedFee: Math.max(10, r.deliveryFee - 16),
            participantsCount: matchingPool.participants.length,
          }
        : undefined,
    });
  }

  // Fallback if query is unusual or strict filter emptied results
  if (scored.length === 0) {
    const fallbackItems = menus
      .filter((m) => {
        const r = restMap.get(m.restaurantId);
        return r && r.area !== "city_mall" && isDietCompatible(m, student.tasteDNA.diet);
      })
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 6);

    for (const item of fallbackItems) {
      const r = restMap.get(item.restaurantId)!;
      const subtotal = item.price * parsed.qty;
      const deliveryFee = r.deliveryFee;
      const platformFee = DEFAULT_ECONOMICS.PLATFORM_FEE;
      const tax = Math.round(subtotal * DEFAULT_ECONOMICS.TAX_RATE);
      const totalBeforeCoins = subtotal + deliveryFee + platformFee + tax;
      const etaMin = r.prepMin + Math.round(r.distanceKm * 5);
      scored.push({
        id: `${r.id}_${item.id}`,
        tag: "Top Match",
        item,
        restaurant: r,
        qty: parsed.qty,
        subtotal,
        deliveryFee,
        platformFee,
        tax,
        totalBeforeCoins,
        etaMin,
        score: item.rating / 5,
        baseScore: item.rating / 5,
        why: [`Campus top-rated (${item.rating}★) fallback matching your diet`, "Works with 0 Coins"],
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const opt1 = scored[0];
  if (!opt1) return { parsed, options: [] };

  // Option 2 MUST come from a DIFFERENT restaurant on complementary axis
  const differentRest = scored.filter(
    (c) => c.restaurant.id !== opt1.restaurant.id && c.score >= 0.6 * opt1.score
  );
  const poolForOpt2 = differentRest.length > 0
    ? differentRest
    : scored.filter((c) => c.restaurant.id !== opt1.restaurant.id);

  let opt2: (SpeakPayOption & { baseScore: number }) | undefined;
  if (poolForOpt2.length > 0) {
    const cheapestAll = Math.min(opt1.totalBeforeCoins, ...poolForOpt2.map((c) => c.totalBeforeCoins));
    if (opt1.totalBeforeCoins > cheapestAll) {
      opt2 = [...poolForOpt2].sort((a, b) => a.totalBeforeCoins - b.totalBeforeCoins)[0];
      opt2 = { ...opt2, tag: "Best Value", why: [`Saves ₹${opt1.totalBeforeCoins - opt2.totalBeforeCoins} vs. Option 1`, ...opt2.why.slice(0, 2)] };
    } else {
      opt2 = [...poolForOpt2].sort((a, b) => a.etaMin - b.etaMin)[0];
      opt2 = { ...opt2, tag: "Fastest", why: [`Arrives in ~${opt2.etaMin} min (alternative kitchen)`, ...opt2.why.slice(0, 2)] };
    }
  }

  const options: SpeakPayOption[] = [
    stripBase(opt1),
    ...(opt2 ? [stripBase(opt2)] : []),
  ];

  return { parsed, options };
}

function stripBase(x: SpeakPayOption & { baseScore: number }): SpeakPayOption {
  const { baseScore: _unused, ...rest } = x;
  void _unused;
  return rest;
}
