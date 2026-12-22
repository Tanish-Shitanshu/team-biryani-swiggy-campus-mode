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
  sendOtpInDb,
  verifyOtpInDb,
  registerStudentInDb,
  createPaymentIntentInDb,
  confirmPaymentIntentInDb,
  saveSplitLedgerInDb,
  settleSplitTransferInDb,
  interactWallPostInDb,
  checkInClubEventInDb,
  saveMessMenuInDb,
} from "@/lib/db/repository";
import { getStudentCoinBalance } from "@/lib/domain/coins";
import { computeSplitLedger } from "@/lib/domain/split";
import { parseMessMenuText } from "@/lib/domain/mess";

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

  it("recomputes order totals from authoritative menu prices and caps Coin redemption", () => {
    const db0 = loadDatabase(true);
    const menuItem = db0.menus.find((m) => m.id === "melrose_biryani_i1")!;
    const rest = db0.restaurants.find((r) => r.id === "melrose_biryani")!;
    const res = createOrderInDb({
      studentId: "mohit", // has 19 starter Coins
      restaurantId: "melrose_biryani",
      items: [
        // Forged client price (₹1) and an inflated qty must NOT change the bill.
        { itemId: "melrose_biryani_i1", name: "Chicken Dum Biryani", qty: 1, price: 1 },
      ],
      coinsUsed: 999, // attempt to over-redeem!
    });
    expect(res.order.subtotal).toBe(menuItem.price);
    expect(res.order.items[0].price).toBe(menuItem.price);
    expect(res.order.deliveryFee).toBe(rest.deliveryFee);
    expect(res.order.coinsUsed).toBeLessThanOrEqual(19);
    expect(res.balanceAfter).toBeGreaterThanOrEqual(0);
  });

  it("ignores delivery fee overrides outside pool context and clamps pool overrides", () => {
    const db0 = loadDatabase(true);
    const menuItem = db0.menus.find((m) => m.id === "melrose_biryani_i1")!;
    const rest = db0.restaurants.find((r) => r.id === "melrose_biryani")!;
    // No poolId → override is ignored entirely.
    const solo = createOrderInDb({
      studentId: "tanish",
      restaurantId: "melrose_biryani",
      items: [{ itemId: "melrose_biryani_i1", name: "Chicken Dum Biryani", qty: 1, price: menuItem.price }],
      deliveryFeeOverride: 0,
    });
    expect(solo.order.deliveryFee).toBe(rest.deliveryFee);
    // Inside a pool context the (already zod-bounded) override is honored.
    const pooled = createOrderInDb({
      studentId: "tanish",
      restaurantId: "melrose_biryani",
      items: [{ itemId: "melrose_biryani_i1", name: "Chicken Dum Biryani", qty: 1, price: menuItem.price }],
      poolId: "pool_fee_test",
      deliveryFeeOverride: 18,
    });
    expect(pooled.order.deliveryFee).toBe(18);
  });

  it("clamps forged anchor/joiner pool subtotals server-side", () => {
    const created = createPoolInDb({
      anchorId: "mohit",
      restaurantId: "melrose_biryani",
      subtotal: 99999,
    });
    const anchor = created.pool.participants.find((p) => p.isAnchor)!;
    expect(anchor.subtotal).toBe(5000);
    const joined = joinPoolInDb(created.pool.id, {
      studentId: "riya",
      mode: "shared_bag",
      subtotal: 99999,
    });
    const joiner = joined.participants.find((p) => p.studentId === "riya")!;
    expect(joiner.subtotal).toBe(5000);
  });

  it("settles mixed-mode pools per participant and credits pro-rata coupon shares", () => {
    const created = createPoolInDb({
      anchorId: "mohit",
      restaurantId: "melrose_biryani",
      subtotal: 600,
    });
    joinPoolInDb(created.pool.id, {
      studentId: "riya",
      mode: "ride_along",
      itemIds: ["melrose_biryani_i3"],
      subtotal: 9999,
    });
    const closed = closePoolInDb(created.pool.id);
    expect(closed.settlement?.mode).toBe("mixed");
    expect(closed.settlement?.surplus).toBe(30);
    const anchor = closed.participants.find((p) => p.isAnchor)!;
    const rider = closed.participants.find((p) => p.studentId === "riya")!;
    // Shared-bag anchor keeps the pooled per-person fee + unlocked coupon
    // share; the ride-along joiner pays the full solo fee and earns Mode B coins.
    expect(anchor.mode).toBe("shared_bag");
    expect(anchor.couponShare).toBeGreaterThan(0);
    expect(rider.couponShare).toBe(0);
    expect(rider.deliveryFeePaid).toBe(40);
    expect(rider.coinsEarned).toBeGreaterThan(0);
    const reloaded = loadDatabase(true);
    const savedPool = reloaded.pools.find((p) => p.id === created.pool.id);
    expect(savedPool?.settlement?.swiggyNetDelta).toBeGreaterThan(0);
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

  it("supports Mobile OTP send → verify → collaborative new student registration", () => {
    const sent = sendOtpInDb("+91 98111 22334");
    expect(sent.ok).toBe(true);
    expect(sent.demoOtp).toMatch(/^\d{6}$/);

    const verified = verifyOtpInDb("9811122334", sent.demoOtp);
    expect(verified.verified).toBe(true);
    expect(verified.student).toBeNull();

    const created = registerStudentInDb({
      phone: "9811122334",
      name: "Aarav Verma",
      dept: "CSE",
      year: 2,
      hostelId: "hostel_b",
      dropZone: "block_b_gate",
      gender: "M",
      diet: "veg",
      interests: ["coding", "music", "cinema"],
      foodVibe: "cafe_hopper",
    });
    expect(created.firstName).toBe("Aarav");
    const reloaded = loadDatabase(true);
    expect(reloaded.students.some((s) => s.id === created.id)).toBe(true);
  });

  it("rejects invalid OTP codes when no matching session code is entered", () => {
    sendOtpInDb("9899900011");
    expect(() => verifyOtpInDb("9899900011", "000000")).toThrow(/Invalid or expired OTP/);
  });

  it("creates, captures, and fails payment intents with SHA-256 receipts", () => {
    const intent = createPaymentIntentInDb({
      studentId: "tanish",
      gateway: "razorpay_upi",
      amountInr: 138,
      description: "Bread Omelette Express",
      methodLabel: "UPI · tanish@okaxis",
    });
    expect(intent.status).toBe("created");
    expect(intent.amountUsd).toBeGreaterThan(0);

    const captured = confirmPaymentIntentInDb(intent.id, "captured");
    expect(captured.status).toBe("captured");
    expect(captured.receiptSignature).toMatch(/^[a-f0-9]{16,}$/i);

    const failIntent = createPaymentIntentInDb({
      studentId: "tanish",
      gateway: "paypal_sandbox",
      amountInr: 250,
      description: "Retry Test",
      methodLabel: "PayPal Sandbox",
    });
    const failed = confirmPaymentIntentInDb(failIntent.id, "failed", "Issuer declined");
    expect(failed.status).toBe("failed");
    expect(failed.failureReason).toBe("Issuer declined");
  });

  it("persists Split Ledger creation and settlement toggle", () => {
    const ledger = computeSplitLedger({
      id: "split_test_1",
      title: "Italian Party",
      total: 1000,
      mode: "equal",
      payerId: "tanish",
      members: [
        { studentId: "tanish", name: "Tanish", upiVpa: "tanish@okaxis", itemTotal: 500 },
        { studentId: "mohit", name: "Mohit", upiVpa: "mohit@okaxis", itemTotal: 500 },
      ],
    });
    saveSplitLedgerInDb(ledger, "tanish");
    const first = ledger.transfers[0];
    const settled = settleSplitTransferInDb(ledger.id, first.fromId, first.toId);
    expect(settled.transfers[0].settled).toBe(true);
    const reloaded = loadDatabase(true);
    expect(reloaded.splitLedgers.find((s) => s.id === ledger.id)?.transfers[0].settled).toBe(true);
  });

  it("persists Campus Wall likes, moderated comments, and poll votes", () => {
    const created = createWallPostInDb({
      authorId: "mohit",
      type: "poll",
      content: "Late night spot tonight?",
      pollOptions: ["Melrose", "Pizza Pronto"],
    });
    expect(created.allowed).toBe(true);
    if (!created.allowed) return;
    const postId = created.post.id;

    const liked = interactWallPostInDb(postId, { action: "like", studentId: "riya" });
    expect(liked.likes).toContain("riya");

    const commented = interactWallPostInDb(postId, {
      action: "comment",
      authorName: "Riya",
      text: "Melrose biryani wins!",
    });
    expect(commented.comments.length).toBe(1);

    const optId = created.post.pollOptions![0].id;
    const voted = interactWallPostInDb(postId, {
      action: "vote",
      optionId: optId,
      studentId: "sukhraj",
    });
    expect(voted.pollOptions![0].votes).toContain("sukhraj");
  });

  it("persists ClubSync QR check-ins without duplicates", () => {
    const db = loadDatabase();
    const club = db.clubs.find((c) => Boolean(c.upcomingEvent))!;
    const after1 = checkInClubEventInDb(club.id, "tanish");
    const count1 = after1.upcomingEvent!.checkedInIds.length;
    const after2 = checkInClubEventInDb(club.id, "tanish");
    expect(after2.upcomingEvent!.checkedInIds.length).toBe(count1);
  });

  it("saves uploaded Mess Menu and recomputes Taste Tribes", () => {
    const parsed = parseMessMenuText(
      [
        "date,breakfast,lunch,snacks,dinner",
        "2026-12-23,Poha+Tea,Rajma+Rice,Samosa,Kadhi Pakora+Roti",
        "2026-12-24,Aloo Paratha+Curd,Chole+Bhature,Maggi,Lauki Chana+Dal",
        "2026-12-25,Idli+Sambar,Dal Makhani+Rice,Bread Pakora,Baingan Bharta+Roti",
      ].join("\n"),
      "Hostel B Mess"
    );
    const saved = saveMessMenuInDb(parsed, "tanish");
    expect(saved.messMenu.days.length).toBe(3);
    expect(saved.tribes.length).toBeGreaterThanOrEqual(2);
  });

  it("keeps database writeCount incrementing across mutations", () => {
    const before = getDbStats().writeCount;
    createWallPostInDb({
      authorId: "sukhraj",
      type: "post",
      content: "Shuttle left on time today!",
    });
    const after = getDbStats().writeCount;
    expect(after).toBeGreaterThan(before);
  });

  it("guards 5★ reorder Coin farming server-side (no client-supplied rewards)", () => {
    // Seed wall card wp_seed_1: rater mohit, conversions empty.
    const post = () => loadDatabase(true).wallPosts.find((p) => p.id === "wp_seed_1")!;
    const before = getStudentCoinBalance(loadDatabase(true).coinTxs, "mohit");

    // Valid distinct-peer conversion → +5 Coins for the rater.
    const converted = interactWallPostInDb("wp_seed_1", { action: "reorder", buyerId: "riya" });
    expect(converted.reorderMeta!.conversions).toContain("riya");
    expect(getStudentCoinBalance(loadDatabase(true).coinTxs, "mohit")).toBe(before + 5);

    // Self-referral: conversion is recorded but NO Coins are minted.
    interactWallPostInDb("wp_seed_1", { action: "reorder", buyerId: "mohit" });
    expect(getStudentCoinBalance(loadDatabase(true).coinTxs, "mohit")).toBe(before + 5);

    // Duplicate buyer id: deduped — no double reward.
    interactWallPostInDb("wp_seed_1", { action: "reorder", buyerId: "riya" });
    expect(getStudentCoinBalance(loadDatabase(true).coinTxs, "mohit")).toBe(before + 5);
    expect(post().reorderMeta!.conversions.filter((x) => x === "riya").length).toBe(1);
  });

  it("rejects doctored split ledgers that do not reconcile with their total", () => {
    const good = computeSplitLedger({
      id: "split_ok_1",
      title: "Reconciled Party",
      total: 800,
      mode: "equal",
      payerId: "tanish",
      members: [
        { studentId: "tanish", name: "Tanish", upiVpa: "tanish@okaxis" },
        { studentId: "riya", name: "Riya", upiVpa: "riya@oksbi" },
      ],
    });
    expect(() => saveSplitLedgerInDb(good, "tanish")).not.toThrow();

    const tampered = { ...good, id: "split_bad_1", participants: good.participants.map((p) => ({ ...p, amountOwed: 1 })) };
    expect(() => saveSplitLedgerInDb(tampered, "tanish")).toThrow(/do not sum to the declared total/);
  });

  it("makes payment capture idempotent, persists ref linkage, and rejects unknown ids", () => {
    const intent = createPaymentIntentInDb({
      studentId: "tanish",
      gateway: "razorpay_upi",
      amountInr: 320,
      description: "Envelope Winner Checkout",
      methodLabel: "UPI · tanish@okaxis",
      refType: "envelope",
      refId: "env_winner_1",
    });
    const first = confirmPaymentIntentInDb(intent.id, "captured");
    const second = confirmPaymentIntentInDb(intent.id, "captured");
    expect(second.gatewayPaymentId).toBe(first.gatewayPaymentId);
    const reloaded = loadDatabase(true);
    const saved = reloaded.payments.find((p) => p.id === intent.id)!;
    expect(saved.status).toBe("captured");
    expect(saved.refType).toBe("envelope");
    expect(saved.refId).toBe("env_winner_1");
    expect(() => confirmPaymentIntentInDb("pay_does_not_exist", "captured")).toThrow(/Payment not found/);
  });
});
