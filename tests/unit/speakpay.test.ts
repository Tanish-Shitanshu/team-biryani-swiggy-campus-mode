import { describe, it, expect } from "vitest";
import { parseSpeakPayQuery, parseGroupPrompt } from "@/lib/ai/parser";
import { rankSpeakPayOptions } from "@/lib/domain/speakpay";
import restaurantsData from "@/data/seed/restaurants.json";
import menusData from "@/data/seed/menus.json";
import studentsData from "@/data/seed/students.json";
import type { MenuItem, Restaurant, Student } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];
const menus = menusData as MenuItem[];
const students = studentsData as unknown as Student[];

describe("Hinglish Parser (10 cases)", () => {
  it("parses 'bread omelette'", () => {
    const p = parseSpeakPayQuery("bread omelette");
    expect(p.normalizedTerms).toContain("bread");
    expect(p.normalizedTerms).toContain("omelette");
  });

  it("parses '2 anda paratha aur chai'", () => {
    const p = parseSpeakPayQuery("2 anda paratha aur chai");
    expect(p.qty).toBe(2);
    expect(p.normalizedTerms).toContain("egg");
    expect(p.normalizedTerms).toContain("paratha");
    expect(p.normalizedTerms).toContain("chai");
  });

  it("parses 'do bread omlette bhej de'", () => {
    const p = parseSpeakPayQuery("do bread omlette bhej de");
    expect(p.qty).toBe(2);
    expect(p.normalizedTerms).toContain("omelette");
  });

  it("parses 'kuch spicy under 150'", () => {
    const p = parseSpeakPayQuery("kuch spicy under 150");
    expect(p.spice).toBe("spicy");
    expect(p.maxPrice).toBe(150);
  });

  it("parses 'order my usual roll from Melrose'", () => {
    const p = parseSpeakPayQuery("order my usual roll from Melrose");
    expect(p.isUsual).toBe(true);
    expect(p.restaurantHint).toBe("Melrose");
  });

  it("parses 'high protein breakfast under 200'", () => {
    const p = parseSpeakPayQuery("high protein breakfast under 200");
    expect(p.proteinHint).toBe(true);
    expect(p.maxPrice).toBe(200);
  });

  it("parses 'ek paneer roll jaldi'", () => {
    const p = parseSpeakPayQuery("ek paneer roll jaldi");
    expect(p.qty).toBe(1);
    expect(p.dietHint).toBe("veg");
  });

  it("parses group prompt 'Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg'", () => {
    const g = parseGroupPrompt("Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg");
    expect(g.excludedTerms).toContain("biryani");
    expect(g.cuisines).toContain("Italian");
    expect(g.maxBudget).toBe(2500);
    expect(g.headcount).toBe(4);
    expect(g.vegCount).toBe(2);
    expect(g.nonVegCount).toBe(2);
    expect(g.hunger).toBe("very_hungry");
  });

  it("parses 'all veg chinese under 1200 for 3 friends'", () => {
    const g = parseGroupPrompt("all veg chinese under 1200 for 3 friends");
    expect(g.vegCount).toBe(3);
    expect(g.nonVegCount).toBe(0);
    expect(g.maxBudget).toBe(1200);
    expect(g.cuisines).toContain("Chinese");
  });

  it("parses 'no pizza, spicy rolls budget 800 4 log'", () => {
    const g = parseGroupPrompt("no pizza, spicy rolls budget 800 4 log");
    expect(g.excludedTerms).toContain("pizza");
    expect(g.spice).toBe("spicy");
    expect(g.maxBudget).toBe(800);
    expect(g.headcount).toBe(4);
  });
});

describe("SpeakPay Ranking — Zero Coins & First-Time User", () => {
  it("returns 2 diverse options from DIFFERENT restaurants for Tanish (0 orders, 0 Coins) asking 'bread omelette'", () => {
    const tanish = students.find((s) => s.id === "tanish")!;
    expect(tanish.orderHistory.length).toBe(0);
    const res = rankSpeakPayOptions({
      query: "bread omelette",
      student: tanish,
      restaurants,
      menus,
      nowIso: "2026-12-22T08:05:00+05:30",
    });
    expect(res.options.length).toBe(2);
    expect(res.options[0].restaurant.id).not.toBe(res.options[1].restaurant.id);
    expect(res.options[0].why.length).toBeGreaterThan(0);
  });

  it("boosts Mohit's past usual Melrose Biryani when asking for usual", () => {
    const mohit = students.find((s) => s.id === "mohit")!;
    const res = rankSpeakPayOptions({
      query: "order my usual biryani from Melrose",
      student: mohit,
      restaurants,
      menus,
      nowIso: "2026-12-22T18:00:00+05:30",
    });
    expect(res.options[0].restaurant.id).toBe("melrose_biryani");
    expect(res.options[0].tag).toBe("Your Usual");
  });
});
