import { describe, it, expect } from "vitest";
import { buildEnvelopes, pickWinningEnvelope, distributeEnvelopeItemsToMembers } from "@/lib/domain/envelopes";
import { computeSplitLedger } from "@/lib/domain/split";
import { computeVibeSimilarity, deriveVibePersonaLabel, formVibeGroups } from "@/lib/domain/vibe";
import { planShuttleOutings } from "@/lib/domain/outing";
import { computeCappedEarn, computeMaxRedeemable, getStudentCoinBalance } from "@/lib/domain/coins";
import { matchClubSponsors } from "@/lib/domain/clubs";
import { canAwardNudgeConversion } from "@/lib/domain/nudges";
import { swiggySimServer } from "@/lib/mcp/servers/swiggy-sim";
import { campusMcpServer } from "@/lib/mcp/servers/campus";
import restaurantsData from "@/data/seed/restaurants.json";
import menusData from "@/data/seed/menus.json";
import studentsData from "@/data/seed/students.json";
import shuttleData from "@/data/seed/shuttle.json";
import eventsData from "@/data/seed/events.json";
import showtimesData from "@/data/seed/showtimes.json";
import clubsData from "@/data/seed/clubs.json";
import type { Club, MenuItem, MovieShowtime, Restaurant, SceneEvent, ShuttleSchedule, Student, WallPost } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];
const menus = menusData as MenuItem[];
const students = studentsData as unknown as Student[];
const shuttle = shuttleData as ShuttleSchedule;
const events = eventsData as SceneEvent[];
const showtimes = showtimesData as MovieShowtime[];
const clubs = clubsData as Club[];

describe("Envelopes Optimizer", () => {
  it("builds at least 3 valid Italian envelopes strictly <= ₹2500 excluding biryani", () => {
    const res = buildEnvelopes({
      prompt: "Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg",
      restaurants,
      menus,
    });
    expect(res.envelopes.length).toBeGreaterThanOrEqual(3);
    for (const env of res.envelopes) {
      expect(env.total).toBeLessThanOrEqual(2500);
      expect(env.items.some((x) => x.item.name.toLowerCase().includes("biryani"))).toBe(false);
      expect(env.vegCount).toBeGreaterThanOrEqual(1);
    }
    const voted = res.envelopes.map((e, i) => ({ ...e, votes: i === 1 ? ["a", "b"] : ["c"] }));
    expect(pickWinningEnvelope(voted)?.id).toBe(res.envelopes[1].id);
  });
});

describe("Split Ledger", () => {
  it("produces exact sum = total with minimum transfers and valid UPI links", () => {
    const ledger = computeSplitLedger({
      title: "Italian Feast",
      total: 2393,
      mode: "equal",
      payerId: "tanish",
      members: [
        { studentId: "tanish", name: "Tanish", upiVpa: "tanish@okhdfcbank" },
        { studentId: "mohit", name: "Mohit", upiVpa: "mohit@okicici" },
        { studentId: "riya", name: "Riya", upiVpa: "riya@oksbi" },
        { studentId: "sukhraj", name: "Sukhraj", upiVpa: "sukhraj@okaxis" },
      ],
    });
    const sumOwed = ledger.participants.reduce((s, p) => s + p.amountOwed, 0);
    expect(sumOwed).toBe(2393);
    expect(ledger.transfers.length).toBe(3);
    expect(ledger.transfers[0].upiUrl.startsWith("upi://pay?")).toBe(true);
  });

  it("handles itemized and custom splits accurately", () => {
    const itemized = computeSplitLedger({
      title: "Dinner",
      total: 1000,
      mode: "itemized",
      payerId: "tanish",
      members: [
        { studentId: "tanish", name: "Tanish", upiVpa: "t@upi", itemTotal: 300 },
        { studentId: "mohit", name: "Mohit", upiVpa: "m@upi", itemTotal: 500 },
      ],
    });
    expect(itemized.participants.reduce((s, p) => s + p.amountOwed, 0)).toBe(1000);
    expect(itemized.participants[1].amountOwed).toBe(600);
  });

  it("distributes winning envelope dish units across members so itemTotals reflect real order values", () => {
    const melroseItems = menus.filter((m) => m.restaurantId === "melrose_biryani").slice(0, 2);
    expect(melroseItems.length).toBe(2);
    const envelopeItems = [
      { item: melroseItems[0], restaurantName: "Melrose Biryani House", qty: 2 },
      { item: melroseItems[1], restaurantName: "Melrose Biryani House", qty: 1 },
    ];
    const memberIds = ["tanish", "mohit", "riya"];
    const distributed = distributeEnvelopeItemsToMembers(envelopeItems, memberIds);
    const expectedTotal = melroseItems[0].price * 2 + melroseItems[1].price;
    expect(distributed.reduce((s, d) => s + d.itemTotal, 0)).toBe(expectedTotal);
    expect(distributed.map((d) => d.studentId)).toEqual(memberIds);
    // Round-robin unit assignment: payer and first member each receive one unit
    // of the qty-2 dish, the third member receives the single-unit dish.
    expect(distributed[0].itemTotal).toBe(melroseItems[0].price);
    expect(distributed[1].itemTotal).toBe(melroseItems[0].price);
    expect(distributed[2].itemTotal).toBe(melroseItems[1].price);
  });
});

describe("Vibe Matching & Safety", () => {
  it("enforces women-only constraint strictly", () => {
    const male = students.find((s) => s.id === "tanish")!;
    const female = { ...students.find((s) => s.id === "riya")!, vibeDNA: { ...students.find((s) => s.id === "riya")!.vibeDNA, womenOnly: true } };
    expect(computeVibeSimilarity(male, female).score).toBe(0);
  });

  it("generates persona label and forms valid vibe groups", () => {
    const tanish = students.find((s) => s.id === "tanish")!;
    expect(deriveVibePersonaLabel(tanish.vibeDNA)).toBeTruthy();
    const groups = formVibeGroups(students, restaurants, tanish);
    expect(groups.length).toBeGreaterThanOrEqual(1);
    expect(groups[0].memberIds.length).toBeGreaterThanOrEqual(3);
  });
});

describe("Shuttle Outing Scheduler", () => {
  it("generates 3 feasible plans respecting private budget floor and shuttle buffer", () => {
    const res = planShuttleOutings({
      privateBudgets: [900, 750, 850, 650, 800],
      groupSize: 5,
      shuttle,
      restaurants,
      events,
      showtimes,
    });
    expect(res.effectiveBudgetPerHead).toBe(650);
    expect(res.plans.length).toBe(3);
    for (const p of res.plans) {
      expect(p.slackMin).toBeGreaterThanOrEqual(0);
      expect(p.leaveNowAt).toBe("18:15");
    }
  });
});

describe("Coins, Nudges & ClubSync", () => {
  it("caps daily earn at 40 and redemption at 20%", () => {
    expect(computeCappedEarn(25, 30)).toBe(10);
    expect(computeMaxRedeemable(200, 100)).toBe(40);
    expect(getStudentCoinBalance([{ id: "1", studentId: "a", amount: 20, reason: "", formula: "", refType: "bonus", ts: "" }], "a")).toBe(20);
  });

  it("blocks self-referral and bad-flagged restaurants on nudge conversion", () => {
    const post: WallPost = {
      id: "wp1",
      authorId: "mohit",
      authorName: "Mohit",
      authorDept: "ECE",
      type: "reorder_card",
      content: "5★ Biryani",
      likes: [],
      comments: [],
      reorderMeta: { restaurantId: "melrose_biryani", restaurantName: "Melrose", itemId: "i1", itemName: "Biryani", price: 229, rating: 5, raterId: "mohit", orderCountCampus: 12, conversions: [] },
      ts: "2026-12-22T10:00:00Z",
    };
    expect(canAwardNudgeConversion({ txs: [], raterId: "mohit", buyerId: "mohit", datePrefix: "2026-12-22", post }).allowed).toBe(false);
    expect(canAwardNudgeConversion({ txs: [], raterId: "mohit", buyerId: "riya", datePrefix: "2026-12-22", post, restaurantBadFlag: true }).allowed).toBe(false);
    expect(canAwardNudgeConversion({ txs: [], raterId: "mohit", buyerId: "riya", datePrefix: "2026-12-22", post }).allowed).toBe(true);
  });

  it("matches club sponsors cleanly", () => {
    const coding = clubs.find((c) => c.id === "club_coding")!;
    const matches = matchClubSponsors(coding);
    expect(matches.length).toBe(3);
    expect(matches[0].matchScore).toBeGreaterThan(50);
  });
});

describe("MCP JSON-RPC 2.0 Servers", () => {
  it("lists and executes tools on swiggy-sim and campus-mcp", async () => {
    const listSwiggy = await swiggySimServer.handleJsonRpc({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    expect((listSwiggy.result as { tools: unknown[] }).tools.length).toBe(15);

    const callRes = await swiggySimServer.handleJsonRpc({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "search_restaurants", arguments: { query: "melrose" } },
    });
    expect(callRes.error).toBeUndefined();

    const listCampus = await campusMcpServer.handleJsonRpc({ jsonrpc: "2.0", id: 3, method: "tools/list" });
    expect((listCampus.result as { tools: unknown[] }).tools.length).toBeGreaterThanOrEqual(12);
  });
});
