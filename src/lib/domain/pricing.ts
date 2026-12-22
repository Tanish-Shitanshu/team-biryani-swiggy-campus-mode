import { clamp } from "@/lib/utils";

/**
 * Derives a realistic per-head Dineout cost from the restaurant's live menu
 * (average menu price), clamped to a sane campus band. Replaces the earlier
 * hardcoded ₹325 magic number so Vibe outing splits scale with real prices.
 */
export function estimatePerHeadCost(
  menus: Array<{ restaurantId: string; price: number }>,
  restaurantId?: string
): number {
  const scoped = restaurantId
    ? menus.filter((m) => m.restaurantId === restaurantId)
    : menus;
  if (scoped.length === 0) return 325; // conservative fallback when menu unknown
  const avg = scoped.reduce((s, m) => s + m.price, 0) / scoped.length;
  return Math.round(clamp(avg, 120, 450));
}
