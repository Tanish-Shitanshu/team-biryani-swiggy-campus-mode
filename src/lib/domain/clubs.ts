import type { Club, SponsorMatch } from "./types";

const SPONSOR_CATALOG = [
  { id: "sp_pizza_pronto", name: "Pizza Pronto", type: "restaurant" as const, cuisines: ["Pizza", "Italian", "Fast Food"], maxBudget: 18000, subsidyPct: 40, distanceKm: 2.1, pastROI: 0.92 },
  { id: "sp_melrose", name: "Melrose Biryani House", type: "restaurant" as const, cuisines: ["Biryani", "North Indian", "Mughlai"], maxBudget: 22000, subsidyPct: 35, distanceKm: 1.9, pastROI: 0.95 },
  { id: "sp_roll_king", name: "Roll Kingdom", type: "restaurant" as const, cuisines: ["Rolls", "Fast Food"], maxBudget: 12000, subsidyPct: 38, distanceKm: 1.3, pastROI: 0.88 },
  { id: "sp_protein", name: "The Protein Bowl", type: "restaurant" as const, cuisines: ["Healthy", "Breakfast"], maxBudget: 10000, subsidyPct: 30, distanceKm: 1.4, pastROI: 0.85 },
  { id: "sp_volt", name: "VoltFizz Energy Drink", type: "brand" as const, cuisines: ["Pizza", "Rolls", "Healthy", "Fast Food"], maxBudget: 25000, subsidyPct: 25, distanceKm: 0.5, pastROI: 0.91 },
];

export function matchClubSponsors(club: Club): SponsorMatch[] {
  const event = club.upcomingEvent;
  if (!event) return [];

  return SPONSOR_CATALOG.map((sp) => {
    const budgetFit = sp.maxBudget >= event.budget ? 1.0 : sp.maxBudget / event.budget;
    const cuisineFit = sp.cuisines.some((c) => c.toLowerCase() === event.cuisinePref.toLowerCase()) ? 1.0 : 0.45;
    const distanceFit = Math.max(0.3, 1 - sp.distanceKm / 10);
    const matchScore = Math.round((0.35 * budgetFit + 0.3 * cuisineFit + 0.2 * distanceFit + 0.15 * sp.pastROI) * 100);
    const maxCapInr = Math.min(sp.maxBudget, Math.round((event.budget * sp.subsidyPct) / 100));
    const expectedCheckIns = Math.round(event.headcount * 0.85);
    return {
      sponsorId: sp.id,
      name: sp.name,
      type: sp.type,
      matchScore,
      subsidyPct: sp.subsidyPct,
      maxCapInr,
      expectedCheckIns,
      why: [
        `${Math.round(cuisineFit * 100)}% fit for ${event.cuisinePref}`,
        `Funds up to ₹${maxCapInr.toLocaleString("en-IN")} (${sp.subsidyPct}%)`,
        `Est. ${expectedCheckIns} verified Student Rewards QR check-ins`,
      ],
    };
  })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);
}
