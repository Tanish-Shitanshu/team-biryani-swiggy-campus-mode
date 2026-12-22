import { DEFAULT_ECONOMICS, type EconomicsConfig } from "@/config/economics";
import { isQuietHours, getHourDecimal } from "@/lib/sim/clock";
import { SeededRng, hashStringToSeed } from "@/lib/sim/rng";
import { clamp } from "@/lib/utils";
import type { DropZoneId } from "@/config/campus";
import type { Restaurant, Student, TasteTribe } from "./types";

export interface PoolCandidateScore {
  student: Student;
  score: number;
  channel: "in-app-banner" | "push";
  isFriend: boolean;
  reasons: string[];
  breakdown: {
    affinity: number;
    liveIntent: number;
    tribeMatch: number;
    timeHabit: number;
    social: number;
  };
}

export function computePoolWindowMinutes(prepMin: number): number {
  return clamp(Math.round(prepMin - 8), 2, 5);
}

export function scorePoolCandidate(params: {
  student: Student;
  anchor: Student;
  restaurant: Restaurant;
  dropZone: DropZoneId;
  nowIso: string;
  tribes: TasteTribe[];
  cfg?: EconomicsConfig;
}): PoolCandidateScore | null {
  const { student, anchor, restaurant, dropZone, nowIso, tribes } = params;
  const cfg = params.cfg ?? DEFAULT_ECONOMICS;

  // Hard eligibility checks
  if (student.id === anchor.id) return null;
  if (student.dropZone !== dropZone) return null;
  if (!student.poolOptIn) return null;
  if (student.lastOrderMinutesAgo < 45) return null;
  if (student.pingsToday >= cfg.POOL_PING_DAILY_CAP) return null;

  const liveIntentVal =
    student.liveIntentRestaurantId === restaurant.id ||
    (student.liveIntentCuisine && restaurant.cuisines.includes(student.liveIntentCuisine))
      ? 1.0
      : student.appOpenNow
      ? 0.5
      : 0.0;

  if (isQuietHours(nowIso) && liveIntentVal === 0) return null;

  // Factor 1: Affinity (0.35)
  const pastOrdersFromR = student.orderHistory.filter((o) => o.restaurantId === restaurant.id).length;
  const cuisineMatch = student.tasteDNA.cuisines.some((c) => restaurant.cuisines.includes(c));
  const affinity =
    pastOrdersFromR > 0
      ? clamp(pastOrdersFromR / 3, 0.35, 1.0)
      : cuisineMatch
      ? 0.6
      : 0.0;

  // Factor 2: Live Intent (0.30)
  const liveIntent = liveIntentVal;

  // Factor 3: Tribe match (0.15)
  const userTribe = tribes.find((t) => t.memberIds.includes(student.id));
  const tribeMatch = userTribe?.topRestaurants.includes(restaurant.id) ? 1.0 : 0.0;

  // Factor 4: Time habit (0.10)
  const curHour = getHourDecimal(nowIso);
  const matchingHourOrders = student.orderHistory.filter(
    (o) => Math.abs(o.hourOfDay - curHour) <= 1.2
  ).length;
  const timeHabit =
    student.orderHistory.length > 0
      ? clamp(matchingHourOrders / student.orderHistory.length, 0, 1)
      : 0.25;

  // Factor 5: Social tie (0.10)
  const isFriend = student.friends.includes(anchor.id) || anchor.friends.includes(student.id);
  const social = isFriend ? 1.0 : student.hostelId === anchor.hostelId ? 0.3 : 0.0;

  const score = Number(
    (
      0.35 * affinity +
      0.3 * liveIntent +
      0.15 * tribeMatch +
      0.1 * timeHabit +
      0.1 * social
    ).toFixed(3)
  );

  // Build top-2 human-readable "Why?" chips
  const factorChips: Array<{ weight: number; label: string }> = [
    {
      weight: 0.35 * affinity,
      label:
        pastOrdersFromR > 0
          ? `Ordered from ${restaurant.name.split(" ")[0]} ${pastOrdersFromR}×`
          : cuisineMatch
          ? `Matches your ${restaurant.cuisines[0]} taste`
          : "",
    },
    {
      weight: 0.3 * liveIntent,
      label:
        liveIntent === 1.0
          ? `Browsing ${restaurant.cuisines[0]} right now`
          : liveIntent === 0.5
          ? "Active on Swiggy now"
          : "",
    },
    {
      weight: 0.15 * tribeMatch,
      label: userTribe ? `Top pick of ${userTribe.name}` : "",
    },
    {
      weight: 0.1 * timeHabit,
      label: timeHabit >= 0.4 ? "Usually orders around this hour" : "",
    },
    {
      weight: 0.1 * social,
      label: isFriend ? `Mutual friend of ${anchor.firstName}` : "Same hostel gate cluster",
    },
  ]
    .filter((x) => x.weight > 0 && x.label.length > 0)
    .sort((a, b) => b.weight - a.weight);

  return {
    student,
    score,
    channel: liveIntent >= 0.5 ? "in-app-banner" : "push",
    isFriend,
    reasons: factorChips.slice(0, 2).map((x) => x.label),
    breakdown: { affinity, liveIntent, tribeMatch, timeHabit, social },
  };
}

export function selectPoolTargets(params: {
  students: Student[];
  anchor: Student;
  restaurant: Restaurant;
  dropZone: DropZoneId;
  nowIso: string;
  tribes: TasteTribe[];
  cfg?: EconomicsConfig;
}): PoolCandidateScore[] {
  const cfg = params.cfg ?? DEFAULT_ECONOMICS;
  const maxK = Math.min(cfg.POOL_MAX_CANDIDATES, 5 * (cfg.POOL_MAX - 1));
  const scored: PoolCandidateScore[] = [];
  for (const student of params.students) {
    const res = scorePoolCandidate({
      student,
      anchor: params.anchor,
      restaurant: params.restaurant,
      dropZone: params.dropZone,
      nowIso: params.nowIso,
      tribes: params.tribes,
      cfg,
    });
    if (res && res.score >= cfg.POOL_PING_THRESHOLD) {
      scored.push(res);
    }
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, maxK);
}

export function simulateBotJoins(params: {
  targets: PoolCandidateScore[];
  poolId: string;
  maxBots: number;
  excludeIds?: string[];
}): PoolCandidateScore[] {
  const exclude = new Set(params.excludeIds ?? []);
  const botCandidates = params.targets.filter(
    (t) => !t.student.isNamedPersona && !exclude.has(t.student.id)
  );
  const rng = new SeededRng(hashStringToSeed(params.poolId));
  const joined: PoolCandidateScore[] = [];
  for (const c of botCandidates) {
    if (joined.length >= params.maxBots) break;
    const pJoin = clamp(0.15 + 0.6 * c.score, 0, 0.9);
    if (rng.chance(pJoin)) {
      joined.push(c);
    }
  }
  return joined;
}
