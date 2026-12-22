import { SeededRng } from "@/lib/sim/rng";
import { clamp } from "@/lib/utils";
import { ratingToNumber } from "./mess";
import type { Student, TasteTribe } from "./types";

function cosineDistance(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 1;
  return 1 - dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function meanVector(vectors: number[][]): number[] {
  if (vectors.length === 0) return [];
  const dim = vectors[0].length;
  const out = new Array(dim).fill(0);
  for (const v of vectors) {
    for (let i = 0; i < dim; i++) out[i] += v[i];
  }
  return out.map((x) => x / vectors.length);
}

/**
 * Deterministic k-means++ clustering over cosine distance of menu-derived dish ratings.
 * Tribe names come directly from shared Skip dishes (e.g. "Lauki-Skippers", "Brinjal-Skippers").
 */
export function computeTasteTribes(
  students: Student[],
  topDishes: string[],
  seed = 42
): TasteTribe[] {
  if (students.length === 0 || topDishes.length === 0) return [];
  const rng = new SeededRng(seed);
  const k = clamp(Math.round(Math.sqrt(students.length / 2)), 3, 6);
  const actualK = Math.min(k, students.length);

  const vectors = students.map((s) =>
    topDishes.map((d) => ratingToNumber(s.messRatings[d]))
  );

  // Deterministic k-means++ initialization
  const centroids: number[][] = [];
  centroids.push([...vectors[rng.int(0, vectors.length - 1)]]);
  while (centroids.length < actualK) {
    const dists = vectors.map((v) =>
      Math.min(...centroids.map((c) => cosineDistance(v, c)))
    );
    const totalDist = dists.reduce((a, b) => a + b * b, 0);
    if (totalDist === 0) {
      centroids.push([...vectors[centroids.length % vectors.length]]);
      continue;
    }
    let pick = rng.next() * totalDist;
    let chosenIdx = 0;
    for (let i = 0; i < dists.length; i++) {
      pick -= dists[i] * dists[i];
      if (pick <= 0) {
        chosenIdx = i;
        break;
      }
    }
    centroids.push([...vectors[chosenIdx]]);
  }

  let assignments = new Array(students.length).fill(0);
  for (let iter = 0; iter < 15; iter++) {
    let changed = false;
    for (let i = 0; i < vectors.length; i++) {
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < actualK; c++) {
        const d = cosineDistance(vectors[i], centroids[c]);
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      if (assignments[i] !== bestC) {
        assignments[i] = bestC;
        changed = true;
      }
    }
    if (!changed) break;
    for (let c = 0; c < actualK; c++) {
      const members = vectors.filter((_, idx) => assignments[idx] === c);
      if (members.length > 0) centroids[c] = meanVector(members);
    }
  }

  const tribes: TasteTribe[] = [];
  for (let c = 0; c < actualK; c++) {
    const memberStudents = students.filter((_, idx) => assignments[idx] === c);
    if (memberStudents.length === 0) continue;

    // Count skips & loves per dish
    const dishSkipScore = topDishes.map((dish) => {
      const skips = memberStudents.filter((s) => s.messRatings[dish] === "skip").length;
      const loves = memberStudents.filter((s) => s.messRatings[dish] === "love").length;
      return { dish, skips, loves, ratio: skips / memberStudents.length };
    });

    const topSkips = [...dishSkipScore]
      .sort((a, b) => b.skips - a.skips)
      .filter((x) => x.ratio >= 0.45)
      .slice(0, 2)
      .map((x) => x.dish);

    const topLoves = [...dishSkipScore]
      .sort((a, b) => b.loves - a.loves)
      .slice(0, 2)
      .map((x) => x.dish);

    const cap = (s: string) => s.replace(/\b\w/g, (ch) => ch.toUpperCase());
    const name =
      topSkips.length > 0
        ? `${cap(topSkips[0])}-Skippers`
        : `${cap(topLoves[0] ?? "Campus")}-Lovers`;

    // Find top restaurants from member order history
    const restCounts = new Map<string, number>();
    for (const s of memberStudents) {
      for (const o of s.orderHistory) {
        restCounts.set(o.restaurantId, (restCounts.get(o.restaurantId) ?? 0) + 1);
      }
    }
    const topRestaurants = Array.from(restCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id);

    tribes.push({
      id: `tribe_${c + 1}`,
      name,
      memberIds: memberStudents.map((s) => s.id),
      topSkips,
      topLoves,
      topRestaurants: topRestaurants.length > 0 ? topRestaurants : ["melrose_biryani", "roll_kingdom"],
    });
  }

  return tribes.sort((a, b) => b.memberIds.length - a.memberIds.length);
}
