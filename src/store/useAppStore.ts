"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FEATURE_FLAGS } from "@/config/flags";
import { DEFAULT_ECONOMICS } from "@/config/economics";
import studentsData from "@/data/seed/students.json";
import messMenuData from "@/data/seed/mess-menu.json";
import clubsData from "@/data/seed/clubs.json";
import cityRunsData from "@/data/seed/city-runs.json";
import { extractTopDishes, buildMessAlertsForDate } from "@/lib/domain/mess";
import { computeTasteTribes } from "@/lib/domain/tribes";
import { computeCappedEarn, getDailyEarnedCoins } from "@/lib/domain/coins";
import { broadcastSync } from "@/lib/sim/broadcast";
import {
  syncCityRunCommit,
  syncClosePool,
  syncClubCheckIn,
  syncCreatePool,
  syncMessRating,
  syncOutingBooking,
  syncPlaceOrder,
  syncResetBackend,
  syncSplitLedger,
  syncSplitSettle,
  syncStudentTaste,
  syncWallInteract,
  syncWallPost,
} from "@/lib/api/sync";
import { formatDateISO } from "@/lib/sim/clock";
import { uid } from "@/lib/utils";
import type {
  ActiveOrder,
  AppNotification,
  CityRun,
  Club,
  CoinTx,
  DeliveryPool,
  Envelope,
  MessMenu,
  MessRating,
  OutingPlan,
  SplitLedger,
  Student,
  TasteTribe,
  TraceEvent,
  VibeGroup,
  WallPost,
} from "@/lib/domain/types";

const INITIAL_STUDENTS = studentsData as unknown as Student[];
const INITIAL_MESS = messMenuData as MessMenu;
const INITIAL_CLUBS = clubsData as Club[];
const INITIAL_CITY_RUNS = cityRunsData as CityRun[];

const INITIAL_TOP_DISHES = extractTopDishes(INITIAL_MESS, 15).map((d) => d.dish);
const INITIAL_TRIBES = computeTasteTribes(INITIAL_STUDENTS, INITIAL_TOP_DISHES, 42);

const INITIAL_WALL_POSTS: WallPost[] = [
  {
    id: "wp_seed_1",
    authorId: "mohit",
    authorName: "Mohit Kotta",
    authorDept: "ECE",
    type: "reorder_card",
    content: "Chicken Dum Biryani from Melrose hit different after 5 PM lab! Piping hot at Block B gate.",
    likes: ["riya", "sukhraj", "tanish"],
    comments: [{ id: "c1", authorName: "Riya", text: "Joining next pool for sure!", ts: "1h ago" }],
    reorderMeta: {
      restaurantId: "melrose_biryani",
      restaurantName: "Melrose Biryani House",
      itemId: "melrose_biryani_i1",
      itemName: "Chicken Dum Biryani",
      price: 229,
      rating: 5,
      raterId: "mohit",
      orderCountCampus: 42,
      conversions: [],
    },
    ts: "2026-12-22T07:10:00+05:30",
  },
  {
    id: "wp_seed_2",
    authorId: "riya",
    authorName: "Riya Menon",
    authorDept: "Design",
    type: "poll",
    content: "Tonight's dinner is Lauki Chana in Hostel mess. Where are we escaping?",
    pollOptions: [
      { id: "po1", label: "Melrose Biryani Pool", votes: ["mohit", "riya", "bot_1", "bot_2", "bot_5"] },
      { id: "po2", label: "Pizza Pronto Squad", votes: ["trishay", "bot_3", "bot_7"] },
      { id: "po3", label: "Braving the mess!", votes: ["tanish"] },
    ],
    likes: ["mohit", "trishay", "sukhraj"],
    comments: [],
    ts: "2026-12-22T08:00:00+05:30",
  },
  {
    id: "wp_seed_3",
    authorId: "trishay",
    authorName: "Trishay Nair",
    authorDept: "Economics",
    type: "post",
    content: "Discovered the Pink Sauce Rosé Penne at Pasta La Vista — honestly best ₹319 spent this semester.",
    likes: ["riya", "bot_4", "bot_9"],
    comments: [],
    ts: "2026-12-21T20:15:00+05:30",
  },
];

// Give Mohit & Riya starter coins; Tanish STRICTLY starts with 0 Coins per demo requirement!
const INITIAL_COIN_TXS: CoinTx[] = [
  {
    id: "ctx_seed_m1",
    studentId: "mohit",
    amount: 19,
    reason: "Pool Anchor — Melrose Biryani (N=4)",
    formula: "65% × (3 × ₹30) × (1.5/4.5) = 19 Coins",
    refType: "pool_mode_b",
    ts: "2026-12-20T18:30:00+05:30",
  },
  {
    id: "ctx_seed_r1",
    studentId: "riya",
    amount: 13,
    reason: "Pool Joiner — Melrose Biryani (N=4)",
    formula: "65% × (3 × ₹30) × (1.0/4.5) = 13 Coins",
    refType: "pool_mode_b",
    ts: "2026-12-20T18:30:00+05:30",
  },
];

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  tone: "orange" | "green" | "indigo" | "dark";
}

interface AppState {
  currentPersonaId: string;
  students: Student[];
  clockIso: string;
  isBadWeather: boolean;
  isExamWeek: boolean;
  simulatedBots: boolean;
  mcpTransport: "inprocess" | "http";
  messMenu: MessMenu;
  tribes: TasteTribe[];
  pools: DeliveryPool[];
  orders: ActiveOrder[];
  coinTxs: CoinTx[];
  notifications: AppNotification[];
  envelopes: Envelope[];
  envelopePrompt: string;
  outingPlans: OutingPlan[];
  bookedOutingId: string | null;
  splits: SplitLedger[];
  wallPosts: WallPost[];
  vibeGroups: VibeGroup[];
  clubs: Club[];
  cityRuns: CityRun[];
  traceEvents: TraceEvent[];
  toasts: ToastItem[];
  weatherInfo: { tempC: number; condition: string; source: string };
  lastSpeakPayQuery: string;
  liveShuttleAlertShownFor: string | null;

  // Actions
  setPersona: (id: string) => void;
  setClockIso: (iso: string, broadcast?: boolean) => void;
  setBadWeather: (val: boolean) => void;
  setExamWeek: (val: boolean) => void;
  setSimulatedBots: (val: boolean) => void;
  setMcpTransport: (t: "inprocess" | "http") => void;
  setWeatherInfo: (info: { tempC: number; condition: string; source: string }) => void;
  setLastSpeakPayQuery: (q: string) => void;

  updateStudentMessRating: (studentId: string, dish: string, rating: MessRating) => void;
  setMessMenu: (menu: MessMenu) => void;
  updateMessCell: (date: string, slot: "breakfast" | "lunch" | "snacks" | "dinner", value: string) => void;
  recomputeTribes: () => void;
  refreshMessAlerts: (date?: string) => number;

  addPool: (pool: DeliveryPool, broadcast?: boolean) => void;
  updatePool: (pool: DeliveryPool, broadcast?: boolean) => void;
  closePoolAndAwardCoins: (poolId: string) => void;

  placeOrder: (order: ActiveOrder, coinsUsed?: number) => void;
  advanceOrderStatus: (orderId: string, status: ActiveOrder["status"]) => void;
  rateOrder: (orderId: string, rating: number) => void;

  awardCoins: (tx: Omit<CoinTx, "id" | "ts">) => number;
  pushNotification: (n: Omit<AppNotification, "id" | "ts" | "read">, broadcast?: boolean) => void;
  markNotificationsRead: (studentId: string) => void;

  setEnvelopes: (prompt: string, envelopes: Envelope[]) => void;
  voteEnvelope: (envelopeId: string, studentId: string, broadcast?: boolean) => void;

  setOutingPlans: (plans: OutingPlan[]) => void;
  voteOutingPlan: (planId: string, studentId: string) => void;
  bookOutingPlan: (planId: string) => void;

  addSplitLedger: (ledger: SplitLedger) => void;
  toggleTransferSettled: (splitId: string, fromId: string, toId: string) => void;

  addWallPost: (post: WallPost, broadcast?: boolean) => void;
  toggleWallLike: (postId: string, studentId: string) => void;
  voteWallPoll: (postId: string, optionId: string, studentId: string) => void;
  addWallComment: (postId: string, authorName: string, text: string) => void;
  recordNudgeConversion: (postId: string, buyerId: string, coinsAwarded: number, raterId: string) => void;

  updateVibeDNA: (studentId: string, dna: Student["vibeDNA"]) => void;
  updateTasteDNA: (studentId: string, dna: Student["tasteDNA"]) => void;
  setVibeGroups: (groups: VibeGroup[]) => void;
  bookVibeGroupOuting: (groupId: string) => void;

  toggleCityRunCommit: (runId: string, studentId: string) => void;
  checkInClubEvent: (clubId: string, studentId: string) => void;

  addTrace: (ev: TraceEvent) => void;
  clearTrace: () => void;
  addStudent: (student: Student) => void;
  hydrateFromBackend: (snapshot: {
    students?: Student[];
    messMenu?: MessMenu;
    pools?: DeliveryPool[];
    orders?: ActiveOrder[];
    coinTxs?: CoinTx[];
    wallPosts?: WallPost[];
    vibeGroups?: VibeGroup[];
    splits?: SplitLedger[];
    clubs?: Club[];
    cityRuns?: CityRun[];
    tribes?: TasteTribe[];
  }) => void;
  showToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  resetDemoState: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentPersonaId: FEATURE_FLAGS.defaultPersonaId,
      students: INITIAL_STUDENTS,
      clockIso: FEATURE_FLAGS.defaultClockIso,
      isBadWeather: false,
      isExamWeek: FEATURE_FLAGS.isExamWeekDefault,
      simulatedBots: FEATURE_FLAGS.simulatedBotsDefault,
      mcpTransport: FEATURE_FLAGS.mcpTransportDefault,
      messMenu: INITIAL_MESS,
      tribes: INITIAL_TRIBES,
      pools: [],
      orders: [],
      coinTxs: INITIAL_COIN_TXS,
      notifications: [],
      envelopes: [],
      envelopePrompt: "",
      outingPlans: [],
      bookedOutingId: null,
      splits: [],
      wallPosts: INITIAL_WALL_POSTS,
      vibeGroups: [],
      clubs: INITIAL_CLUBS,
      cityRuns: INITIAL_CITY_RUNS,
      traceEvents: [],
      toasts: [],
      weatherInfo: { tempC: 19, condition: "Cool Evening", source: "cached-sample" },
      lastSpeakPayQuery: "",
      liveShuttleAlertShownFor: null,

      setPersona: (id) => set({ currentPersonaId: id }),

      setClockIso: (iso, broadcast = false) => {
        set({ clockIso: iso });
        if (broadcast) broadcastSync({ type: "CLOCK_CHANGED", iso });
        const dateStr = formatDateISO(iso);
        const h = new Date(iso).getHours();
        const m = new Date(iso).getMinutes();
        // Auto-refresh mess alerts when jumping to 9 AM digest or Day+1
        if (h === 9 && m === 0) {
          get().refreshMessAlerts(dateStr);
        }
        // Auto-fire Shuttle Leave-Now alert at 6:15 PM preset
        if (h === 18 && m === 15 && get().liveShuttleAlertShownFor !== iso) {
          const booked = get().outingPlans.find((p) => p.id === get().bookedOutingId);
          set({ liveShuttleAlertShownFor: iso });
          get().pushNotification({
            studentId: get().currentPersonaId,
            kind: "shuttle_alert",
            channel: "in-app-banner",
            title: "Leave Now for 7:00 PM Shuttle!",
            body: booked
              ? `${booked.title}: Walk to CityWalk pickup bay now (45m ride back).`
              : "Outbound group alert: Leave CityWalk Mall by 6:15 PM to catch the 7:00 PM Campus Shuttle.",
            whyChips: ["Return shuttle: 7:00 PM", "Transit: 45 min + safety buffer"],
            ctaLabel: "Open Timeline",
            ctaHref: "/app/outing",
          });
          get().showToast({
            title: "Leave Now! 7:00 PM Shuttle",
            subtitle: "Synced return alert fired at 6:15 PM",
            tone: "indigo",
          });
        }
      },

      setBadWeather: (val) => set({ isBadWeather: val }),
      setExamWeek: (val) => set({ isExamWeek: val }),
      setSimulatedBots: (val) => set({ simulatedBots: val }),
      setMcpTransport: (t) => set({ mcpTransport: t }),
      setWeatherInfo: (info) => set({ weatherInfo: info }),
      setLastSpeakPayQuery: (q) => set({ lastSpeakPayQuery: q }),

      updateStudentMessRating: (studentId, dish, rating) => {
        set((state) => ({
          students: state.students.map((s) =>
            s.id === studentId
              ? { ...s, messRatings: { ...s.messRatings, [dish]: rating } }
              : s
          ),
        }));
        syncMessRating(studentId, dish, rating);
      },

      setMessMenu: (menu) => {
        set({ messMenu: menu });
        get().recomputeTribes();
      },

      updateMessCell: (date, slot, value) => {
        const items = value
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);
        set((state) => ({
          messMenu: {
            ...state.messMenu,
            days: state.messMenu.days.map((d) =>
              d.date === date ? { ...d, meals: { ...d.meals, [slot]: items } } : d
            ),
          },
        }));
      },

      recomputeTribes: () => {
        const { students, messMenu } = get();
        const topDishes = extractTopDishes(messMenu, 15).map((d) => d.dish);
        const tribes = computeTasteTribes(students, topDishes, 42);
        set({ tribes });
      },

      refreshMessAlerts: (dateArg) => {
        const state = get();
        const date = dateArg ?? formatDateISO(state.clockIso);
        const result = buildMessAlertsForDate({
          students: state.students,
          menu: state.messMenu,
          date,
          slot: "dinner",
          tribes: state.tribes,
          isBadWeather: state.isBadWeather,
          isExamWeek: state.isExamWeek,
        });

        const newAlerts: AppNotification[] = result.alerts.map((a) => ({
          id: `mess_${date}_${a.studentId}`,
          studentId: a.studentId,
          kind: "mess_alert",
          channel: "push",
          title: `Tonight's Dinner: ${a.dish}`,
          body: `${a.tribeSkippingCount} ${a.tribeName} are skipping too. Pre-join a 7:45 PM Mess-Escape Pool?`,
          whyChips: [
            a.reason,
            `pSkip = ${a.probability.toFixed(2)} (≥ ${DEFAULT_ECONOMICS.MESS_ALERT_THRESHOLD})`,
          ],
          ctaLabel: "Open Mess Radar",
          ctaHref: "/app/mess",
          ts: state.clockIso,
          read: false,
        }));

        set((prev) => {
          const filtered = prev.notifications.filter(
            (n) => !(n.kind === "mess_alert" && n.id.startsWith(`mess_${date}_`))
          );
          return { notifications: [...newAlerts, ...filtered] };
        });

        return result.totalPredictedSkips;
      },

      addPool: (pool, broadcast = true) => {
        set((s) => ({
          pools: [pool, ...s.pools.filter((p) => p.id !== pool.id)],
        }));
        if (broadcast) {
          broadcastSync({ type: "POOL_CREATED", poolId: pool.id, payload: pool });
          syncCreatePool(pool);
        }
      },

      updatePool: (pool, broadcast = true) => {
        set((s) => ({
          pools: s.pools.map((p) => (p.id === pool.id ? pool : p)),
        }));
        if (broadcast) broadcastSync({ type: "POOL_UPDATED", poolId: pool.id, payload: pool });
      },

      closePoolAndAwardCoins: (poolId) => {
        const state = get();
        const pool = state.pools.find((p) => p.id === poolId);
        if (!pool || pool.status === "closed") return;
        const n = pool.participants.length;
        const closedPool: DeliveryPool = { ...pool, status: "closed" };
        get().updatePool(closedPool, true);
        syncClosePool(poolId);

        if (n < 2) return;
        const datePrefix = formatDateISO(state.clockIso);

        for (const p of pool.participants) {
          if (p.coinsEarned > 0) {
            const already = getDailyEarnedCoins(get().coinTxs, p.studentId, datePrefix);
            const granted = computeCappedEarn(p.coinsEarned, already);
            if (granted > 0) {
              set((s) => ({
                coinTxs: [
                  {
                    // Deterministic id mirrors the server-side pool reward tx
                    // so hydration can never double-count the same credit.
                    id: `ctx_pool_${poolId}_${p.studentId}`,
                    studentId: p.studentId,
                    amount: granted,
                    reason: `${p.isAnchor ? "Pool Anchor" : "Pool Joiner"} · ${pool.restaurantName} (N=${n})`,
                    formula:
                      p.mode === "shared_bag"
                        ? `Mode A starter: 10% × ((${n}×₹42) − (₹42 + ${n - 1}×₹6))`
                        : `Mode B: 65% × (${n - 1}×₹30) split 1.5:1`,
                    refType: p.mode === "shared_bag" ? "pool_mode_a" : "pool_mode_b",
                    ts: state.clockIso,
                  },
                  ...s.coinTxs,
                ],
              }));
            }
          }
        }
      },

      placeOrder: (order, coinsUsed = 0) => {
        syncPlaceOrder(order, coinsUsed);
        set((s) => ({
          orders: [order, ...s.orders],
          coinTxs:
            coinsUsed > 0
              ? [
                  {
                    id: uid("ctx"),
                    studentId: order.studentId,
                    amount: -coinsUsed,
                    reason: `Redeemed on ${order.restaurantName}`,
                    formula: `Max 20% of order bill (1 Coin = ₹1 inside Swiggy)`,
                    refType: "order_redeem",
                    ts: order.placedAt,
                  },
                  ...s.coinTxs,
                ]
              : s.coinTxs,
          students: s.students.map((st) =>
            st.id === order.studentId
              ? {
                  ...st,
                  orderHistory: [
                    {
                      id: order.id,
                      restaurantId: order.restaurantId,
                      restaurantName: order.restaurantName,
                      itemIds: order.items.map((x) => x.itemId),
                      itemNames: order.items.map((x) => x.name),
                      total: order.total,
                      hourOfDay: new Date(order.placedAt).getHours(),
                      daysAgo: 0,
                    },
                    ...st.orderHistory,
                  ],
                  lastOrderMinutesAgo: 0,
                }
              : st
          ),
        }));
      },

      advanceOrderStatus: (orderId, status) => {
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        }));
      },

      rateOrder: (orderId, rating) => {
        const state = get();
        const order = state.orders.find((o) => o.id === orderId);
        if (!order) return;
        const student = state.students.find((st) => st.id === order.studentId);
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, rating } : o)),
        }));
        if (rating >= 4 && student && order.items[0]) {
          get().addWallPost({
            id: uid("wp"),
            authorId: student.id,
            authorName: student.name,
            authorDept: student.dept,
            type: "reorder_card",
            content: `Just rated ${order.items[0].name} from ${order.restaurantName} ${rating}★! Worth a try.`,
            likes: [],
            comments: [],
            reorderMeta: {
              restaurantId: order.restaurantId,
              restaurantName: order.restaurantName,
              itemId: order.items[0].itemId,
              itemName: order.items[0].name,
              price: order.items[0].price,
              rating,
              raterId: student.id,
              orderCountCampus: 14,
              conversions: [],
            },
            ts: state.clockIso,
          });
        }
      },

      awardCoins: (tx) => {
        const state = get();
        const datePrefix = formatDateISO(state.clockIso);
        const already = getDailyEarnedCoins(state.coinTxs, tx.studentId, datePrefix);
        const granted = tx.amount > 0 ? computeCappedEarn(tx.amount, already) : tx.amount;
        if (granted === 0) return 0;
        set((s) => ({
          coinTxs: [{ ...tx, id: uid("ctx"), amount: granted, ts: state.clockIso }, ...s.coinTxs],
        }));
        return granted;
      },

      pushNotification: (n, broadcast = false) => {
        const full: AppNotification = {
          ...n,
          id: uid("notif"),
          ts: get().clockIso,
          read: false,
        };
        set((s) => ({ notifications: [full, ...s.notifications] }));
        if (broadcast) broadcastSync({ type: "NOTIFICATION_PUSHED", payload: full });
      },

      markNotificationsRead: (studentId) => {
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.studentId === studentId ? { ...n, read: true } : n
          ),
        }));
      },

      setEnvelopes: (prompt, envelopes) => set({ envelopePrompt: prompt, envelopes }),

      voteEnvelope: (envelopeId, studentId, broadcast = true) => {
        set((s) => ({
          envelopes: s.envelopes.map((e) => {
            const without = e.votes.filter((v) => v !== studentId);
            return e.id === envelopeId ? { ...e, votes: [...without, studentId] } : { ...e, votes: without };
          }),
        }));
        if (broadcast) {
          broadcastSync({ type: "ENVELOPE_VOTE", sessionId: "current", payload: { envelopeId, studentId } });
        }
      },

      setOutingPlans: (plans) => set({ outingPlans: plans, bookedOutingId: null }),

      voteOutingPlan: (planId, studentId) => {
        set((s) => ({
          outingPlans: s.outingPlans.map((p) => {
            const without = p.votes.filter((v) => v !== studentId);
            return p.id === planId ? { ...p, votes: [...without, studentId] } : { ...p, votes: without };
          }),
        }));
      },

      bookOutingPlan: (planId) => {
        const plan = get().outingPlans.find((p) => p.id === planId);
        set({ bookedOutingId: planId });
        if (plan) syncOutingBooking(plan, get().currentPersonaId);
      },

      addSplitLedger: (ledger) => {
        syncSplitLedger(ledger);
        set((s) => ({ splits: [ledger, ...s.splits.filter((x) => x.id !== ledger.id)] }));
      },

      toggleTransferSettled: (splitId, fromId, toId) => {
        const current = get()
          .splits.find((sp) => sp.id === splitId)
          ?.transfers.find((t) => t.fromId === fromId && t.toId === toId);
        const nextSettled = !current?.settled;
        syncSplitSettle(splitId, fromId, toId);
        set((s) => ({
          splits: s.splits.map((sp) =>
            sp.id === splitId
              ? {
                  ...sp,
                  transfers: sp.transfers.map((t) =>
                    t.fromId === fromId && t.toId === toId ? { ...t, settled: nextSettled } : t
                  ),
                }
              : sp
          ),
        }));
      },

      addWallPost: (post, broadcast = true) => {
        set((s) => ({ wallPosts: [post, ...s.wallPosts] }));
        if (broadcast) {
          broadcastSync({ type: "WALL_POST_ADDED", payload: post });
          syncWallPost(post);
        }
      },

      toggleWallLike: (postId, studentId) => {
        syncWallInteract(postId, { action: "like", studentId });
        set((s) => ({
          wallPosts: s.wallPosts.map((p) => {
            if (p.id !== postId) return p;
            const has = p.likes.includes(studentId);
            return { ...p, likes: has ? p.likes.filter((x) => x !== studentId) : [...p.likes, studentId] };
          }),
        }));
      },

      voteWallPoll: (postId, optionId, studentId) => {
        syncWallInteract(postId, { action: "vote", optionId, studentId });
        set((s) => ({
          wallPosts: s.wallPosts.map((p) => {
            if (p.id !== postId || !p.pollOptions) return p;
            return {
              ...p,
              pollOptions: p.pollOptions.map((o) => {
                const clean = o.votes.filter((v) => v !== studentId);
                return o.id === optionId ? { ...o, votes: [...clean, studentId] } : { ...o, votes: clean };
              }),
            };
          }),
        }));
      },

      addWallComment: (postId, authorName, text) => {
        syncWallInteract(postId, { action: "comment", authorName, text });
        set((s) => ({
          wallPosts: s.wallPosts.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  comments: [...p.comments, { id: uid("cm"), authorName, text, ts: "Just now" }],
                }
              : p
          ),
        }));
      },

      recordNudgeConversion: (postId, buyerId, coinsAwarded, raterId) => {
        // The server recomputes the reward (rater, amount, caps, dedupe) from
        // persisted state; the client only mirrors the conversion + optimistic
        // coin credit with the SAME deterministic tx id for clean hydration.
        syncWallInteract(postId, { action: "reorder", buyerId });
        set((s) => ({
          wallPosts: s.wallPosts.map((p) =>
            p.id === postId && p.reorderMeta
              ? {
                  ...p,
                  reorderMeta: {
                    ...p.reorderMeta,
                    orderCountCampus: p.reorderMeta.orderCountCampus + 1,
                    conversions: [...p.reorderMeta.conversions, buyerId],
                  },
                }
              : p
          ),
        }));
        if (coinsAwarded > 0) {
          const state = get();
          const datePrefix = formatDateISO(state.clockIso);
          const already = getDailyEarnedCoins(state.coinTxs, raterId, datePrefix);
          const granted = computeCappedEarn(coinsAwarded, already);
          if (granted > 0) {
            set((s) => ({
              coinTxs: [
                {
                  id: `ctx_nudge_${postId}_${buyerId}`,
                  studentId: raterId,
                  amount: granted,
                  reason: "5★ Peer Reorder conversion",
                  formula: "5 Coins per verified distinct peer order (cap 20/day)",
                  refType: "nudge_conversion",
                  ts: state.clockIso,
                },
                ...s.coinTxs,
              ],
            }));
          }
        }
      },

      updateVibeDNA: (studentId, dna) => {
        set((s) => ({
          students: s.students.map((st) => (st.id === studentId ? { ...st, vibeDNA: dna } : st)),
        }));
      },

      updateTasteDNA: (studentId, dna) => {
        syncStudentTaste(studentId, dna);
        set((s) => ({
          students: s.students.map((st) => (st.id === studentId ? { ...st, tasteDNA: dna } : st)),
        }));
      },

      setVibeGroups: (groups) => set({ vibeGroups: groups }),

      bookVibeGroupOuting: (groupId) => {
        set((s) => ({
          vibeGroups: s.vibeGroups.map((g) => (g.id === groupId ? { ...g, booked: true } : g)),
        }));
      },

      toggleCityRunCommit: (runId, studentId) => {
        syncCityRunCommit(runId, studentId);
        set((s) => ({
          cityRuns: s.cityRuns.map((r) => {
            if (r.id !== runId) return r;
            const has = r.committedIds.includes(studentId);
            return {
              ...r,
              committedIds: has
                ? r.committedIds.filter((x) => x !== studentId)
                : [...r.committedIds, studentId],
            };
          }),
        }));
      },

      checkInClubEvent: (clubId, studentId) => {
        syncClubCheckIn(clubId, studentId);
        set((s) => ({
          clubs: s.clubs.map((c) => {
            if (c.id !== clubId || !c.upcomingEvent) return c;
            if (c.upcomingEvent.checkedInIds.includes(studentId)) return c;
            return {
              ...c,
              upcomingEvent: {
                ...c.upcomingEvent,
                checkedInIds: [...c.upcomingEvent.checkedInIds, studentId],
              },
            };
          }),
        }));
      },

      addTrace: (ev) => {
        set((s) => ({ traceEvents: [ev, ...s.traceEvents].slice(0, 60) }));
      },

      clearTrace: () => set({ traceEvents: [] }),

      addStudent: (student) => {
        set((s) => ({
          students: [student, ...s.students.filter((st) => st.id !== student.id)],
          currentPersonaId: student.id,
        }));
      },

      hydrateFromBackend: (snapshot) => {
        set((s) => ({
          students: snapshot.students && snapshot.students.length > 0 ? snapshot.students : s.students,
          messMenu: snapshot.messMenu ? snapshot.messMenu : s.messMenu,
          pools: snapshot.pools && snapshot.pools.length > 0 ? snapshot.pools : s.pools,
          orders: snapshot.orders && snapshot.orders.length > 0 ? snapshot.orders : s.orders,
          coinTxs: snapshot.coinTxs && snapshot.coinTxs.length > 0 ? snapshot.coinTxs : s.coinTxs,
          wallPosts: snapshot.wallPosts && snapshot.wallPosts.length > 0 ? snapshot.wallPosts : s.wallPosts,
          vibeGroups: snapshot.vibeGroups && snapshot.vibeGroups.length > 0 ? snapshot.vibeGroups : s.vibeGroups,
          splits: snapshot.splits && snapshot.splits.length > 0 ? snapshot.splits : s.splits,
          clubs: snapshot.clubs && snapshot.clubs.length > 0 ? snapshot.clubs : s.clubs,
          cityRuns: snapshot.cityRuns && snapshot.cityRuns.length > 0 ? snapshot.cityRuns : s.cityRuns,
          tribes: snapshot.tribes && snapshot.tribes.length > 0 ? snapshot.tribes : s.tribes,
        }));
      },

      showToast: (toast) => {
        const id = uid("toast");
        set((s) => ({ toasts: [...s.toasts.slice(-2), { ...toast, id }] }));
        setTimeout(() => get().dismissToast(id), 3800);
      },

      dismissToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },

      resetDemoState: () => {
        syncResetBackend();
        set({
          currentPersonaId: FEATURE_FLAGS.defaultPersonaId,
          students: INITIAL_STUDENTS,
          clockIso: FEATURE_FLAGS.defaultClockIso,
          isBadWeather: false,
          isExamWeek: false,
          messMenu: INITIAL_MESS,
          tribes: INITIAL_TRIBES,
          pools: [],
          orders: [],
          coinTxs: INITIAL_COIN_TXS,
          notifications: [],
          envelopes: [],
          envelopePrompt: "",
          outingPlans: [],
          bookedOutingId: null,
          splits: [],
          wallPosts: INITIAL_WALL_POSTS,
          vibeGroups: [],
          clubs: INITIAL_CLUBS,
          cityRuns: INITIAL_CITY_RUNS,
          traceEvents: [],
          liveShuttleAlertShownFor: null,
        });
      },
    }),
    {
      name: "team-biryani-campus-mode-v1",
      partialize: (s) => ({
        currentPersonaId: s.currentPersonaId,
        clockIso: s.clockIso,
        isBadWeather: s.isBadWeather,
        isExamWeek: s.isExamWeek,
        pools: s.pools,
        orders: s.orders,
        coinTxs: s.coinTxs,
        notifications: s.notifications,
        envelopes: s.envelopes,
        outingPlans: s.outingPlans,
        bookedOutingId: s.bookedOutingId,
        splits: s.splits,
        wallPosts: s.wallPosts,
        vibeGroups: s.vibeGroups,
        clubs: s.clubs,
        cityRuns: s.cityRuns,
      }),
    }
  )
);
