import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {
  loadDatabase,
  resetDatabase,
  getDbStats,
  createPoolInDb,
  joinPoolInDb,
  closePoolInDb,
  createOrderInDb,
  createWallPostInDb,
  rateMessDishInDb,
} from "@/lib/db/repository";
import { getStudentCoinBalance } from "@/lib/domain/coins";

const testDbPath = path.join(os.tmpdir(), `tb-backend-test-${process.pid}.json`);
process.env.CAMPUS_DB_PATH = testDbPath;

describe("Persistent Backend DB Repository", () => {
  beforeEach(() => {
    resetDatabase();
  });

  afterAll(() => {
    if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);
  });

  it("auto-seeds all collections deterministically and persists to disk", () => {
    const stats = getDbStats();
    expect(stats.counts.students).toBe(65);
    expect(stats.counts.restaurants).toBe(30);
    expect(stats.counts.menus).toBeGreaterThanOrEqual(300);
    expect(stats.counts.tribes).toBeGreaterThanOrEqual(4);
    expect(fs.existsSync(testDbPath)).toBe(true);
    // Tanish starts strictly with 0 Coins!
    const db = loadDatabase(true);
    expect(getStudentCoinBalance(db.coinTxs, "tanish")).toBe(0);
  });

  it("persists Delivery Pool create → join → close with surplus Coins", () => {
    const created = createPoolInDb({
      anchorId: "mohit",
      restaurantId: "melrose_biryani",
      subtotal: 229,
    });
    expect(created.targetedCount).toBeGreaterThan(0);

    const joined = joinPoolInDb(created.pool.id, {
      studentId: "riya",
      mode: "ride_along",
      subtotal: 199,
    });
    expect(joined.participants.length).toBe(2);

    const closed = closePoolInDb(created.pool.id);
    expect(closed.status).toBe("closed");
    expect(closed.settlement?.surplus).toBe(30);

    // Verify persisted on disk after forced reload
    const reloaded = loadDatabase(true);
    const savedPool = reloaded.pools.find((p) => p.id === created.pool.id);
    expect(savedPool?.status).toBe("closed");
    expect(savedPool?.settlement?.swiggyNetDelta).toBeGreaterThan(0);
  });

  it("recomputes order totals server-side and caps Coin redemption", () => {
    const res = createOrderInDb({
      studentId: "mohit", // has 19 starter Coins
      restaurantId: "melrose_biryani",
      items: [{ itemId: "melrose_biryani_i1", name: "Chicken Dum Biryani", qty: 1, price: 229 }],
      coinsUsed: 999, // attempt to over-redeem!
    });
    expect(res.order.subtotal).toBe(229);
    expect(res.order.coinsUsed).toBeLessThanOrEqual(19);
    expect(res.balanceAfter).toBeGreaterThanOrEqual(0);
  });

  it("enforces server-side moderation blocking phone numbers on Campus Wall", () => {
    const blocked = createWallPostInDb({
      authorId: "tanish",
      type: "post",
      content: "Call me on 9876543210 for tickets!",
    });
    expect(blocked.allowed).toBe(false);

    const allowed = createWallPostInDb({
      authorId: "tanish",
      type: "post",
      content: "Omelette Express bread omelette hits hard at 8 AM!",
    });
    expect(allowed.allowed).toBe(true);
  });

  it("persists Mess rating updates and recomputes Taste Tribes", () => {
    const res = rateMessDishInDb({
      studentId: "tanish",
      dish: "Lauki Chana",
      rating: "skip",
    });
    expect(res.rating).toBe("skip");
    expect(res.tribes.length).toBeGreaterThanOrEqual(4);
    const reloaded = loadDatabase(true);
    const tanish = reloaded.students.find((s) => s.id === "tanish");
    expect(tanish?.messRatings["Lauki Chana"]).toBe("skip");
  });
});
