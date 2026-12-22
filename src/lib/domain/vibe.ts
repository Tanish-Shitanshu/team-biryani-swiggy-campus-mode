import { jaccard } from "@/lib/utils";
import type { Restaurant, Student, VibeDNA, VibeGroup } from "./types";

const PERSONA_TABLE: Record<string, Record<string, string>> = {
  coding: {
    high_protein: "Late-Night Code & Chai Crew",
    cafe_hopper: "Laptop-in-Café Builder",
    late_night_snacker: "2 AM Commit & Maggi Wizard",
    street_food: "Hackathon Roll Sprinter",
    budget_feaster: "Open-Source Budget Foodie",
  },
  gym: {
    high_protein: "Macros & Paneer Strategist",
    cafe_hopper: "Cold-Brew Pre-Workout Squad",
    late_night_snacker: "Midnight Egg-White Optimizer",
    street_food: "Bulk-Season Chaat Loyalist",
    budget_feaster: "Smart-Spend Gainz Captain",
  },
  F1: {
    high_protein: "Paddock Protein Tactician",
    cafe_hopper: "Lights-Out Espresso Club",
    late_night_snacker: "Race-Night Pizza Pit Crew",
    street_food: "DRS Street-Snack Enthusiast",
    budget_feaster: "Grand Prix Watch-Party Host",
  },
  anime: {
    high_protein: "Shonen Ramen & Gains Hero",
    cafe_hopper: "Aesthetic Café Chronicler",
    late_night_snacker: "Subbed Episodes & Momos Club",
    street_food: "Night-Market Noodle Wanderer",
    budget_feaster: "Slice-of-Life Snack Sensei",
  },
  cricket: {
    high_protein: "Powerplay Protein Fan",
    cafe_hopper: "Innings-Break Coffee Crew",
    late_night_snacker: "Death-Overs Biryani Squad",
    street_food: "Stadium Chaat Connoisseur",
    budget_feaster: "IPL Watch-Party Legend",
  },
  music: {
    high_protein: "Lo-Fi Beats & Bowl Lover",
    cafe_hopper: "Acoustic Indie Café Soul",
    late_night_snacker: "Midnight Playlist & Waffle Vibe",
    street_food: "Gig-Night Shawarma Hopper",
    budget_feaster: "Jam-Session Chai Collective",
  },
  books: {
    high_protein: "Quiet-Corner Protein Reader",
    cafe_hopper: "Filter-Coffee Bookworm",
    late_night_snacker: "Chapter-One Midnight Snacker",
    street_food: "Paperback & Chaat Explorer",
    budget_feaster: "Library-Break Thali Club",
  },
  gaming: {
    high_protein: "Rank-Push Protein Grinder",
    cafe_hopper: "LAN-Party Latte Strategist",
    late_night_snacker: "Clutch-Round Maggi Squad",
    street_food: "Respawn Momo Collector",
    budget_feaster: "Co-Op Pizza Commander",
  },
  startups: {
    high_protein: "Founder-Fuel Protein Crew",
    cafe_hopper: "Pitch-Deck Espresso Thinker",
    late_night_snacker: "MVP Midnight Biryani Crew",
    street_food: "Bootstrapped Street-Food Boss",
    budget_feaster: "Lean-Budget Hangout Lead",
  },
  cinema: {
    high_protein: "Matinee Macros Critic",
    cafe_hopper: "Post-Film Café Debater",
    late_night_snacker: "Director's-Cut Popcorn Squad",
    street_food: "Interval Samosa Purist",
    budget_feaster: "Weekend Screening Curator",
  },
};

export function deriveVibePersonaLabel(vibe: VibeDNA): string {
  const topInterest = vibe.interests[0] ?? "coding";
  const row = PERSONA_TABLE[topInterest] ?? PERSONA_TABLE.coding;
  return row[vibe.foodVibe] ?? "Campus Vibe Explorer";
}

function budgetOverlap(a: [number, number], b: [number, number]): number {
  const start = Math.max(a[0], b[0]);
  const end = Math.min(a[1], b[1]);
  if (end <= start) return 0;
  const maxRange = Math.max(a[1], b[1]) - Math.min(a[0], b[0]);
  return maxRange === 0 ? 1 : (end - start) / maxRange;
}

export function computeVibeSimilarity(a: Student, b: Student): {
  score: number;
  sharedInterests: string[];
  why: string[];
} {
  // Hard privacy/safety constraint
  if (a.vibeDNA.womenOnly && b.gender !== "F") return { score: 0, sharedInterests: [], why: [] };
  if (b.vibeDNA.womenOnly && a.gender !== "F") return { score: 0, sharedInterests: [], why: [] };

  const interestSim = jaccard(a.vibeDNA.interests, b.vibeDNA.interests);
  const foodVibeMatch = a.vibeDNA.foodVibe === b.vibeDNA.foodVibe ? 1 : 0;
  const bOverlap = budgetOverlap(a.vibeDNA.budgetBand, b.vibeDNA.budgetBand);
  const availSim = jaccard(a.vibeDNA.availability, b.vibeDNA.availability);

  const score = Number(
    (0.45 * interestSim + 0.2 * foodVibeMatch + 0.15 * bOverlap + 0.2 * availSim).toFixed(3)
  );

  const setB = new Set(b.vibeDNA.interests);
  const sharedInterests = a.vibeDNA.interests.filter((x) => setB.has(x));

  const why: string[] = [];
  if (sharedInterests.length > 0) why.push(`Shared: ${sharedInterests.join(", ")}`);
  if (foodVibeMatch) why.push(`Both ${a.vibeDNA.foodVibe.replace(/_/g, " ")}`);
  if (availSim > 0) why.push("Overlapping hangout slots");
  if (bOverlap > 0.3) why.push("Matching meal budget band");

  return { score, sharedInterests, why };
}

export function findTopVibeMatches(me: Student, allStudents: Student[], limit = 8) {
  return allStudents
    .filter((s) => s.id !== me.id)
    .map((s) => {
      const res = computeVibeSimilarity(me, s);
      return { student: s, ...res };
    })
    .filter((x) => x.score >= 0.25)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function formVibeGroups(
  allStudents: Student[],
  restaurants: Restaurant[],
  anchorStudent?: Student
): VibeGroup[] {
  const dineoutSpots = restaurants.filter((r) => r.dineout);
  const pool = [...allStudents];
  const used = new Set<string>();
  const groups: VibeGroup[] = [];

  const seeds = anchorStudent
    ? [anchorStudent, ...pool.filter((s) => s.id !== anchorStudent.id)]
    : pool;

  for (const seed of seeds) {
    if (used.has(seed.id) || groups.length >= 4) continue;
    const members: Student[] = [seed];
    const targetSize = seed.vibeDNA.groupSizePref || 4;

    while (members.length < Math.min(6, targetSize)) {
      let bestCandidate: Student | null = null;
      let bestMinSim = 0;

      for (const cand of pool) {
        if (used.has(cand.id) || members.some((m) => m.id === cand.id)) continue;
        const minSim = Math.min(...members.map((m) => computeVibeSimilarity(m, cand).score));
        if (minSim >= 0.35 && minSim > bestMinSim) {
          bestMinSim = minSim;
          bestCandidate = cand;
        }
      }

      if (!bestCandidate) break;
      members.push(bestCandidate);
    }

    if (members.length >= 3) {
      members.forEach((m) => used.add(m.id));
      // Shared interests appearing in >=2 members
      const counts = new Map<string, number>();
      members.forEach((m) =>
        m.vibeDNA.interests.forEach((i) => counts.set(i, (counts.get(i) ?? 0) + 1))
      );
      const sharedInterests = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([i]) => i);

      let sumSim = 0;
      let pairs = 0;
      for (let i = 0; i < members.length; i++) {
        for (let j = i + 1; j < members.length; j++) {
          sumSim += computeVibeSimilarity(members[i], members[j]).score;
          pairs++;
        }
      }
      const avgSim = pairs > 0 ? Number((sumSim / pairs).toFixed(2)) : 0;

      const suggested = dineoutSpots[groups.length % dineoutSpots.length];
      const theme = deriveVibePersonaLabel(seed.vibeDNA);
      groups.push({
        id: `vg_${groups.length + 1}`,
        name: `${sharedInterests[0]?.toUpperCase() ?? "CAMPUS"} × ${suggested?.name.split(" ")[0] ?? "Café"} Squad`,
        personaTheme: theme,
        memberIds: members.map((m) => m.id),
        sharedInterests,
        avgSimilarity: avgSim,
        womenOnly: members.every((m) => m.gender === "F") && members.some((m) => m.vibeDNA.womenOnly),
        suggestedRestaurantId: suggested?.id,
        suggestedRestaurantName: suggested?.name,
        suggestedSlot: suggested?.dineout?.slots[2] ?? "17:00",
      });
    }
  }

  return groups;
}
