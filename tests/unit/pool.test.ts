import { describe, it, expect } from "vitest";
import { selectPoolTargets, scorePoolCandidate, simulateBotJoins, computePoolWindowMinutes } from "@/lib/domain/pool";
import { computeTasteTribes } from "@/lib/domain/tribes";
import { extractTopDishes } from "@/lib/domain/mess";
import restaurantsData from "@/data/seed/restaurants.json";
import studentsData from "@/data/seed/students.json";
import messMenuData from "@/data/seed/mess-menu.json";
import type { MessMenu, Restaurant, Student } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];
const students = studentsData as unknown as Student[];
const messMenu = messMenuData as MessMenu;
const topDishes = extractTopDishes(messMenu, 15).map((d) => d.dish);
const tribes = computeTasteTribes(students, topDishes);

describe("Pool Targeting & Simulation", () => {
  const mohit = students.find((s) => s.id === "mohit")!;
  const riya = students.find((s) => s.id === "riya")!;
  const melrose = restaurants.find((r) => r.id === "melrose_biryani")!;

  it("computes zero-delay pool window clamped 2..5 min", () => {
    expect(computePoolWindowMinutes(9)).toBe(2);
    expect(computePoolWindowMinutes(13)).toBe(5);
    expect(computePoolWindowMinutes(25)).toBe(5);
  });

  it("scores Riya highly for Mohit's Melrose Biryani pool with 'Why?' chips", () => {
    const scored = scorePoolCandidate({
      student: riya,
      anchor: mohit,
      restaurant: melrose,
      dropZone: mohit.dropZone,
      nowIso: "2026-12-22T17:55:00+05:30",
      tribes,
    });
    expect(scored).not.toBeNull();
    expect(scored!.score).toBeGreaterThanOrEqual(0.75);
    expect(scored!.isFriend).toBe(true);
    expect(scored!.channel).toBe("in-app-banner");
    expect(scored!.reasons.length).toBeGreaterThan(0);
  });

  it("enforces daily ping cap of 2 and 45-min recent order cooldown", () => {
    const capped = { ...riya, pingsToday: 2 };
    expect(
      scorePoolCandidate({
        student: capped,
        anchor: mohit,
        restaurant: melrose,
        dropZone: mohit.dropZone,
        nowIso: "2026-12-22T17:55:00+05:30",
        tribes,
      })
    ).toBeNull();

    const recent = { ...riya, lastOrderMinutesAgo: 20 };
    expect(
      scorePoolCandidate({
        student: recent,
        anchor: mohit,
        restaurant: melrose,
        dropZone: mohit.dropZone,
        nowIso: "2026-12-22T17:55:00+05:30",
        tribes,
      })
    ).toBeNull();
  });

  it("respects quiet hours for offline users", () => {
    const offline = { ...riya, appOpenNow: false, liveIntentRestaurantId: undefined, liveIntentCuisine: undefined };
    expect(
      scorePoolCandidate({
        student: offline,
        anchor: mohit,
        restaurant: melrose,
        dropZone: mohit.dropZone,
        nowIso: "2026-12-22T23:30:00+05:30",
        tribes,
      })
    ).toBeNull();
  });

  it("selects only students above threshold and caps at 15", () => {
    const targets = selectPoolTargets({
      students,
      anchor: mohit,
      restaurant: melrose,
      dropZone: mohit.dropZone,
      nowIso: "2026-12-22T17:55:00+05:30",
      tribes,
    });
    expect(targets.length).toBeGreaterThanOrEqual(2);
    expect(targets.length).toBeLessThanOrEqual(15);
    expect(targets.every((t) => t.score >= 0.45)).toBe(true);
    const bots = simulateBotJoins({ targets, poolId: "golden_pool_1", maxBots: 2 });
    expect(bots.length).toBeLessThanOrEqual(2);
  });
});
