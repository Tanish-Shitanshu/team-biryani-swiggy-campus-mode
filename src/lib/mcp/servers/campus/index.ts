import { z } from "zod";
import { McpServerRegistry } from "../../jsonrpc";
import restaurantsData from "@/data/seed/restaurants.json";
import menusData from "@/data/seed/menus.json";
import studentsData from "@/data/seed/students.json";
import messMenuData from "@/data/seed/mess-menu.json";
import shuttleData from "@/data/seed/shuttle.json";
import eventsData from "@/data/seed/events.json";
import showtimesData from "@/data/seed/showtimes.json";
import clubsData from "@/data/seed/clubs.json";
import { rankSpeakPayOptions } from "@/lib/domain/speakpay";
import { computePoolWindowMinutes, selectPoolTargets } from "@/lib/domain/pool";
import { computeModeA, computeModeB, recommendPoolMode } from "@/lib/domain/economics";
import { buildMessAlertsForDate, extractTopDishes, parseMessMenuText } from "@/lib/domain/mess";
import { computeTasteTribes } from "@/lib/domain/tribes";
import { buildEnvelopes } from "@/lib/domain/envelopes";
import { planShuttleOutings } from "@/lib/domain/outing";
import { computeSplitLedger } from "@/lib/domain/split";
import { findTopVibeMatches, formVibeGroups } from "@/lib/domain/vibe";
import { matchClubSponsors } from "@/lib/domain/clubs";
import { FEATURE_FLAGS } from "@/config/flags";
import type {
  Club,
  MenuItem,
  MessMenu,
  MovieShowtime,
  Restaurant,
  SceneEvent,
  ShuttleSchedule,
  Student,
} from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];
const menus = menusData as MenuItem[];
const students = studentsData as unknown as Student[];
const defaultMessMenu = messMenuData as MessMenu;
const shuttle = shuttleData as ShuttleSchedule;
const events = eventsData as SceneEvent[];
const showtimes = showtimesData as MovieShowtime[];
const clubs = clubsData as Club[];

export function createCampusMcpServer(): McpServerRegistry {
  const srv = new McpServerRegistry("campus-mcp", "team-biryani-campus-mcp");

  srv.register({
    name: "rank_speakpay",
    description: "Parse voice/text Hinglish craving & return best 2 diverse options ready for UPI Pay",
    inputSchema: z.object({
      query: z.string(),
      studentId: z.string(),
      nowIso: z.string().optional(),
    }),
    jsonSchema: { type: "object", properties: { query: { type: "string" }, studentId: { type: "string" }, nowIso: { type: "string" } }, required: ["query", "studentId"] },
    handler: async ({ query, studentId, nowIso }) => {
      const student = students.find((s) => s.id === studentId) ?? students[0];
      const res = rankSpeakPayOptions({
        query,
        student,
        restaurants,
        menus,
        nowIso: nowIso ?? FEATURE_FLAGS.defaultClockIso,
      });
      return {
        summary: `Top 2 ready for "${query}": ${res.options.map((o) => o.restaurant.name).join(" / ")}`,
        data: res,
      };
    },
  });

  srv.register({
    name: "score_pool_candidates",
    description: "Score campus peers using 5-factor relevance targeting (no random spam)",
    inputSchema: z.object({
      anchorId: z.string(),
      restaurantId: z.string(),
      nowIso: z.string().optional(),
    }),
    jsonSchema: { type: "object", properties: { anchorId: { type: "string" }, restaurantId: { type: "string" }, nowIso: { type: "string" } }, required: ["anchorId", "restaurantId"] },
    handler: async ({ anchorId, restaurantId, nowIso }) => {
      const anchor = students.find((s) => s.id === anchorId) ?? students[1];
      const rest = restaurants.find((r) => r.id === restaurantId) ?? restaurants[0];
      const topDishes = extractTopDishes(defaultMessMenu, 15).map((d) => d.dish);
      const tribes = computeTasteTribes(students, topDishes);
      const targets = selectPoolTargets({
        students,
        anchor,
        restaurant: rest,
        dropZone: anchor.dropZone,
        nowIso: nowIso ?? "2026-12-22T17:55:00+05:30",
        tribes,
      });
      return {
        summary: `Targeted ${targets.length} high-affinity peers for ${rest.name}`,
        data: {
          windowMinutes: computePoolWindowMinutes(rest.prepMin),
          targets: targets.map((t) => ({
            studentId: t.student.id,
            name: t.student.firstName,
            score: t.score,
            channel: t.channel,
            isFriend: t.isFriend,
            reasons: t.reasons,
          })),
        },
      };
    },
  });

  srv.register({
    name: "create_delivery_pool",
    description: "Open a zero-delay campus Delivery Pool window running concurrently with prep",
    inputSchema: z.object({
      anchorId: z.string(),
      restaurantId: z.string(),
      subtotal: z.number(),
    }),
    jsonSchema: { type: "object", properties: { anchorId: { type: "string" }, restaurantId: { type: "string" }, subtotal: { type: "number" } }, required: ["anchorId", "restaurantId", "subtotal"] },
    handler: async ({ anchorId, restaurantId, subtotal }) => {
      const rest = restaurants.find((r) => r.id === restaurantId) ?? restaurants[0];
      const windowMinutes = computePoolWindowMinutes(rest.prepMin);
      const poolId = `pool_${Date.now().toString(36)}`;
      return {
        summary: `Pool ${poolId} open for ${windowMinutes}m (${rest.name})`,
        data: { poolId, anchorId, restaurantId, restaurantName: rest.name, subtotal, windowMinutes },
      };
    },
  });

  srv.register({
    name: "join_delivery_pool",
    description: "Recommend optimal Mode A (Shared Bag) vs Mode B (Ride Along) and join pool",
    inputSchema: z.object({
      poolId: z.string(),
      studentId: z.string(),
      restaurantId: z.string(),
      userSubtotal: z.number(),
      combinedSubtotal: z.number(),
      nextN: z.number(),
      isFriend: z.boolean(),
    }),
    jsonSchema: { type: "object", properties: { poolId: { type: "string" }, studentId: { type: "string" }, restaurantId: { type: "string" }, userSubtotal: { type: "number" }, combinedSubtotal: { type: "number" }, nextN: { type: "number" }, isFriend: { type: "boolean" } }, required: ["poolId", "studentId", "restaurantId", "userSubtotal", "combinedSubtotal", "nextN", "isFriend"] },
    handler: async (args) => {
      const rest = restaurants.find((r) => r.id === args.restaurantId) ?? restaurants[0];
      const rec = recommendPoolMode({
        n: args.nextN,
        sameRestaurant: true,
        isFriend: args.isFriend,
        openToSharedBag: true,
        userSubtotal: args.userSubtotal,
        combinedSubtotal: args.combinedSubtotal,
        minOrder: rest.minOrder,
        coupons: rest.coupons,
      });
      return {
        summary: `Recommended ${rec.recommended === "shared_bag" ? "Shared Bag" : "Ride Along"} (N=${args.nextN})`,
        data: rec,
      };
    },
  });

  srv.register({
    name: "close_delivery_pool",
    description: "Finalize pool economics, Swiggy Campus Coins, and Swiggy P&L delta",
    inputSchema: z.object({ poolId: z.string(), n: z.number() }),
    jsonSchema: { type: "object", properties: { poolId: { type: "string" }, n: { type: "number" } }, required: ["poolId", "n"] },
    handler: async ({ poolId, n }) => {
      const modeA = computeModeA(n);
      const modeB = computeModeB(n);
      return {
        summary: `Closed ${poolId} (N=${n}): Mode A fee ₹${modeA.perPersonFee}, Mode B ${modeB.anchorCoins}/${modeB.joinerCoins} Coins`,
        data: { poolId, modeA, modeB },
      };
    },
  });

  srv.register({
    name: "parse_mess_menu",
    description: "Parse CSV or pasted monthly mess menu into editable 30×4 grid",
    inputSchema: z.object({ text: z.string(), hostel: z.string().optional() }),
    jsonSchema: { type: "object", properties: { text: { type: "string" }, hostel: { type: "string" } }, required: ["text"] },
    handler: async ({ text, hostel }) => {
      const menu = parseMessMenuText(text, hostel);
      return { summary: `Parsed ${menu.days.length} days for ${menu.hostel}`, data: { menu } };
    },
  });

  srv.register({
    name: "build_mess_quiz",
    description: "Extract top 15 repeating dishes from mess menu to generate swipe questionnaire",
    inputSchema: z.object({ limit: z.number().optional() }),
    jsonSchema: { type: "object", properties: { limit: { type: "number" } } },
    handler: async ({ limit = 15 }) => {
      const dishes = extractTopDishes(defaultMessMenu, limit);
      return { summary: `Generated ${dishes.length}-dish taste quiz`, data: { dishes } };
    },
  });

  srv.register({
    name: "compute_taste_tribes",
    description: "Cluster campus students into Taste Tribes via seeded k-means++ cosine distance",
    inputSchema: z.object({ seed: z.number().optional() }),
    jsonSchema: { type: "object", properties: { seed: { type: "number" } } },
    handler: async ({ seed = 42 }) => {
      const topDishes = extractTopDishes(defaultMessMenu, 15).map((d) => d.dish);
      const tribes = computeTasteTribes(students, topDishes, seed);
      return { summary: `Formed ${tribes.length} Taste Tribes`, data: { tribes } };
    },
  });

  srv.register({
    name: "predict_mess_skips",
    description: "Predict individual skip probabilities and build targeted advance alerts",
    inputSchema: z.object({
      date: z.string(),
      isBadWeather: z.boolean().optional(),
      isExamWeek: z.boolean().optional(),
    }),
    jsonSchema: { type: "object", properties: { date: { type: "string" }, isBadWeather: { type: "boolean" }, isExamWeek: { type: "boolean" } }, required: ["date"] },
    handler: async ({ date, isBadWeather = false, isExamWeek = false }) => {
      const topDishes = extractTopDishes(defaultMessMenu, 15).map((d) => d.dish);
      const tribes = computeTasteTribes(students, topDishes);
      const result = buildMessAlertsForDate({
        students,
        menu: defaultMessMenu,
        date,
        tribes,
        isBadWeather,
        isExamWeek,
      });
      return {
        summary: `${result.totalPredictedSkips} skip alerts targeted for ${result.day?.meals.dinner[0] ?? date}`,
        data: result,
      };
    },
  });

  srv.register({
    name: "build_envelopes",
    description: "Optimize 3–4 diverse group party Meal Envelopes strictly within budget & portions",
    inputSchema: z.object({ prompt: z.string() }),
    jsonSchema: { type: "object", properties: { prompt: { type: "string" } }, required: ["prompt"] },
    handler: async ({ prompt }) => {
      const res = buildEnvelopes({ prompt, restaurants, menus });
      return { summary: `Built ${res.envelopes.length} valid Envelopes under ₹${res.parsed.maxBudget}`, data: res };
    },
  });

  srv.register({
    name: "plan_shuttle_outing",
    description: "Plan 3 complete Dineout + Scenes/Cinema timelines fitting campus shuttle buffer",
    inputSchema: z.object({
      privateBudgets: z.array(z.number()),
      groupSize: z.number(),
      outboundShuttle: z.string().optional(),
      returnShuttle: z.string().optional(),
    }),
    jsonSchema: { type: "object", properties: { privateBudgets: { type: "array" }, groupSize: { type: "number" }, outboundShuttle: { type: "string" }, returnShuttle: { type: "string" } }, required: ["privateBudgets", "groupSize"] },
    handler: async (args) => {
      const res = planShuttleOutings({
        privateBudgets: args.privateBudgets,
        groupSize: args.groupSize,
        shuttle,
        restaurants,
        events,
        showtimes,
        outboundShuttle: args.outboundShuttle,
        returnShuttle: args.returnShuttle,
      });
      return { summary: `Built ${res.plans.length} shuttle-safe plans (floor ₹${res.effectiveBudgetPerHead})`, data: res };
    },
  });

  srv.register({
    name: "compute_split",
    description: "Compute minimum-transfer Splitwise settlement ledger with UPI deep links",
    inputSchema: z.object({
      title: z.string(),
      total: z.number(),
      mode: z.enum(["equal", "itemized", "custom"]),
      payerId: z.string(),
      members: z.array(z.object({ studentId: z.string(), name: z.string(), upiVpa: z.string(), itemTotal: z.number().optional(), customSharePct: z.number().optional() })),
    }),
    jsonSchema: { type: "object", properties: { title: { type: "string" }, total: { type: "number" }, mode: { type: "string" }, payerId: { type: "string" }, members: { type: "array" } }, required: ["title", "total", "mode", "payerId", "members"] },
    handler: async (args) => {
      const ledger = computeSplitLedger(args);
      return { summary: `${ledger.transfers.length} UPI transfers for ₹${ledger.total}`, data: { ledger } };
    },
  });

  srv.register({
    name: "match_vibe_groups",
    description: "Match like-minded students by Vibe DNA & form Dineout Vibe Groups",
    inputSchema: z.object({ studentId: z.string() }),
    jsonSchema: { type: "object", properties: { studentId: { type: "string" } }, required: ["studentId"] },
    handler: async ({ studentId }) => {
      const me = students.find((s) => s.id === studentId) ?? students[0];
      const matches = findTopVibeMatches(me, students, 6);
      const groups = formVibeGroups(students, restaurants, me);
      return {
        summary: `${matches.length} top matches & ${groups.length} Vibe Groups`,
        data: {
          matches: matches.map((m) => ({ id: m.student.id, name: m.student.firstName, score: m.score, shared: m.sharedInterests })),
          groups,
        },
      };
    },
  });

  srv.register({
    name: "match_club_sponsors",
    description: "Match tech/non-tech college club events with restaurant & brand food sponsors",
    inputSchema: z.object({ clubId: z.string() }),
    jsonSchema: { type: "object", properties: { clubId: { type: "string" } }, required: ["clubId"] },
    handler: async ({ clubId }) => {
      const club = clubs.find((c) => c.id === clubId) ?? clubs[0];
      const matches = matchClubSponsors(club);
      return { summary: `${matches.length} sponsors matched for ${club.name}`, data: { club, matches } };
    },
  });

  return srv;
}

export const campusMcpServer = createCampusMcpServer();
