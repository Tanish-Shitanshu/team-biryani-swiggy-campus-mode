import { describe, it, expect } from "vitest";
import { computeModeA, computeModeB, recommendPoolMode, computeMacroEconomics } from "@/lib/domain/economics";
import { DEFAULT_ECONOMICS } from "@/config/economics";

describe("Pool Economics — Mode A & B Invariants (PLAN.md §3.3)", () => {
  for (const n of [2, 3, 4, 5, 6]) {
    it(`Mode A (Shared Bag) satisfies student & Swiggy P&L invariants for N=${n} even at 100% Coin redemption`, () => {
      const cfg100 = { ...DEFAULT_ECONOMICS, REDEMPTION_RATE: 1.0 };
      const res = computeModeA(n, cfg100);
      expect(res.perPersonFee).toBeLessThan(cfg100.F_SOLO);
      expect(res.cashSavedPerStudent).toBeGreaterThan(0);
      expect(res.anchorBonusCoins).toBeLessThanOrEqual(cfg100.COIN_DAILY_CAP);
      expect(res.swiggyDeliveryNet).toBeGreaterThan(res.soloCounterfactual);
    });

    it(`Mode B (Ride Along) satisfies student & Swiggy P&L invariants for N=${n} even at 100% Coin redemption`, () => {
      const cfg100 = { ...DEFAULT_ECONOMICS, REDEMPTION_RATE: 1.0 };
      const res = computeModeB(n, cfg100);
      expect(res.anchorCoins).toBeGreaterThan(res.joinerCoins);
      expect(res.anchorCoins).toBeLessThanOrEqual(cfg100.COIN_DAILY_CAP);
      expect(res.joinerCoins).toBeLessThanOrEqual(cfg100.COIN_DAILY_CAP);
      expect(res.swiggyDeliveryNet).toBeGreaterThan(res.soloCounterfactual);
    });
  }

  it("matches documented reference numbers for Mode B N=4", () => {
    const res = computeModeB(4);
    expect(res.surplus).toBe(90);
    expect(res.studentPool).toBe(58);
    expect(res.anchorCoins).toBe(19);
    expect(res.joinerCoins).toBe(13);
  });

  it("recommends Mode A when coupon unlocked for friends at same restaurant", () => {
    const rec = recommendPoolMode({
      n: 4,
      sameRestaurant: true,
      isFriend: true,
      openToSharedBag: true,
      userSubtotal: 250,
      combinedSubtotal: 550,
      minOrder: 199,
      coupons: [{ id: "c1", code: "MELROSE75", minOrder: 499, discount: 75, description: "₹75 off" }],
    });
    expect(rec.recommended).toBe("shared_bag");
    expect(rec.couponShareA).toBeGreaterThan(0);
    expect(rec.advantageA).toBeGreaterThan(rec.advantageB);
  });

  it("recommends Mode B for different restaurant (privacy & separate invoice)", () => {
    const rec = recommendPoolMode({
      n: 4,
      sameRestaurant: false,
      isFriend: false,
      openToSharedBag: false,
      userSubtotal: 250,
      combinedSubtotal: 550,
      minOrder: 199,
      coupons: [],
    });
    expect(rec.recommended).toBe("ride_along");
  });

  it("computes positive macro economics swing", () => {
    const macro = computeMacroEconomics({
      campuses: 500,
      studentsPerCampus: 2000,
      adoptionPct: 25,
      ordersPerStudentMonth: 6,
      avgAov: 185,
      poolSharePct: 45,
      avgPoolSize: 4,
      commissionPct: 23,
      adPerOrder: 6,
      redemptionRate: 0.7,
      dineoutLiftPct: 35,
    });
    expect(macro.netContributionCr).toBeGreaterThan(0);
    expect(macro.perOrderSwingInr).toBeGreaterThan(0);
  });
});
