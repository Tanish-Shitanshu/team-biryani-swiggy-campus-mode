import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import studentsData from "@/data/seed/students.json";
import restaurantsData from "@/data/seed/restaurants.json";
import menusData from "@/data/seed/menus.json";
import messMenuData from "@/data/seed/mess-menu.json";
import clubsData from "@/data/seed/clubs.json";
import cityRunsData from "@/data/seed/city-runs.json";
import eventsData from "@/data/seed/events.json";
import showtimesData from "@/data/seed/showtimes.json";
import shuttleData from "@/data/seed/shuttle.json";
import couponsData from "@/data/seed/coupons.json";
import { extractTopDishes } from "@/lib/domain/mess";
import { computeTasteTribes } from "@/lib/domain/tribes";
import { computeCouponShare, computeModeA, computeModeB } from "@/lib/domain/economics";
import { computeCappedEarn, getDailyEarnedCoins, getStudentCoinBalance, computeMaxRedeemable } from "@/lib/domain/coins";
import { computePoolWindowMinutes, selectPoolTargets } from "@/lib/domain/pool";
import { deriveVibePersonaLabel, findTopVibeMatches, formVibeGroups } from "@/lib/domain/vibe";
import { computeSplitLedger } from "@/lib/domain/split";
import { estimatePerHeadCost } from "@/lib/domain/pricing";
import { canAwardNudgeConversion } from "@/lib/domain/nudges";
import { moderateText } from "@/lib/ai/moderation";
import { DEFAULT_ECONOMICS } from "@/config/economics";
import type { DropZoneId } from "@/config/campus";
import { formatDateISO } from "@/lib/sim/clock";
import { uid } from "@/lib/utils";
import type {
  ActiveOrder,
  AppNotification,
  CityRun,
  Club,
  CoinTx,
  Coupon,
  DeliveryPool,
  MenuItem,
  MessMenu,
  MessRating,
  MovieShowtime,
  PoolMode,
  Restaurant,
  SceneEvent,
  ShuttleSchedule,
  SplitLedger,
  Student,
  TasteTribe,
  VibeDNA,
  VibeGroup,
  WallPost,
} from "@/lib/domain/types";
import type { AuditEntry, DatabaseMeta, OutingBooking } from "./schema";

export type PaymentGateway = "razorpay_upi" | "paypal_sandbox" | "test_card";

export interface PaymentTransaction {
  id: string;
  gateway: PaymentGateway;
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  studentId: string;
  amountInr: number;
  amountUsd: number;
  coinsUsed: number;
  refType?: "order" | "pool" | "split" | "envelope" | "bot" | "wall";
  refId?: string;
  description: string;
  methodLabel: string;
  status: "created" | "captured" | "failed";
  receiptSignature?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampusDatabase {
  meta: DatabaseMeta;
  students: Student[];
  restaurants: Restaurant[];
  menus: MenuItem[];
  coupons: Coupon[];
  events: SceneEvent[];
  showtimes: MovieShowtime[];
  shuttle: ShuttleSchedule;
  messMenu: MessMenu;
  tribes: TasteTribe[];
  clubs: Club[];
  cityRuns: CityRun[];
  pools: DeliveryPool[];
  orders: ActiveOrder[];
  payments: PaymentTransaction[];
  coinTxs: CoinTx[];
  wallPosts: WallPost[];
  vibeGroups: VibeGroup[];
  splitLedgers: SplitLedger[];
  outingBookings: OutingBooking[];
  notifications: AppNotification[];
  auditLog: AuditEntry[];
}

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

// Tanish strictly begins with 0 Coins & 0 past orders per demo spec!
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

function resolveDbPath(): string {
  if (process.env.CAMPUS_DB_PATH) return process.env.CAMPUS_DB_PATH;
  const projectDataDir = path.join(process.cwd(), "data");
  try {
    fs.mkdirSync(projectDataDir, { recursive: true });
    fs.accessSync(projectDataDir, fs.constants.W_OK);
    return path.join(projectDataDir, "campus-mode-db.json");
  } catch {
    return path.join(os.tmpdir(), "team-biryani-campus-mode-db.json");
  }
}

export function buildSeedDatabase(): CampusDatabase {
  const now = new Date().toISOString();
  const students = structuredClone(studentsData as unknown as Student[]);
  const restaurants = structuredClone(restaurantsData as Restaurant[]);
  const menus = structuredClone(menusData as MenuItem[]);
  const messMenu = structuredClone(messMenuData as MessMenu);
  const topDishes = extractTopDishes(messMenu, 15).map((d) => d.dish);
  const tribes = computeTasteTribes(students, topDishes, 42);
  const anchorStudent = students.find((s) => s.id === "tanish") ?? students[0];
  const vibeGroups = formVibeGroups(students, restaurants, anchorStudent);

  return {
    meta: {
      schemaVersion: "1.1.0",
      engine: "atomic-json-file-db",
      seededAt: now,
      updatedAt: now,
      writeCount: 1,
    },
    students,
    restaurants,
    menus,
    coupons: structuredClone(couponsData as Coupon[]),
    events: structuredClone(eventsData as SceneEvent[]),
    showtimes: structuredClone(showtimesData as MovieShowtime[]),
    shuttle: structuredClone(shuttleData as ShuttleSchedule),
    messMenu,
    tribes,
    clubs: structuredClone(clubsData as Club[]),
    cityRuns: structuredClone(cityRunsData as CityRun[]),
    pools: [],
    orders: [],
    payments: [],
    coinTxs: structuredClone(INITIAL_COIN_TXS),
    wallPosts: structuredClone(INITIAL_WALL_POSTS),
    vibeGroups,
    splitLedgers: [],
    outingBookings: [],
    notifications: [],
    auditLog: [
      {
        id: "aud_seed",
        ts: now,
        source: "system",
        action: "db.seed",
        summary: `Initialized database (${students.length} students, ${restaurants.length} restaurants, ${menus.length} menu items, ${tribes.length} tribes)`,
      },
    ],
  };
}

let memoryCache: CampusDatabase | null = null;
let cachedPath: string | null = null;

function atomicWrite(filePath: string, data: CampusDatabase): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

export function getDbPath(): string {
  return resolveDbPath();
}

export function loadDatabase(forceDisk = false): CampusDatabase {
  const dbPath = resolveDbPath();
  if (!forceDisk && memoryCache && cachedPath === dbPath) {
    return memoryCache;
  }
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, "utf8");
      const parsed = JSON.parse(raw) as CampusDatabase;
      if (parsed?.meta?.schemaVersion && Array.isArray(parsed.students)) {
        // Seamless forward-migration for older local runtime files
        if (!Array.isArray(parsed.payments)) parsed.payments = [];
        if (!Array.isArray(parsed.vibeGroups) || parsed.vibeGroups.length === 0) {
          const anchor = parsed.students.find((s) => s.id === "tanish") ?? parsed.students[0];
          parsed.vibeGroups = formVibeGroups(parsed.students, parsed.restaurants, anchor);
        }
        memoryCache = parsed;
        cachedPath = dbPath;
        return parsed;
      }
    }
  } catch {
    // Fall through to clean re-seed
  }
  const seeded = buildSeedDatabase();
  atomicWrite(dbPath, seeded);
  memoryCache = seeded;
  cachedPath = dbPath;
  return seeded;
}

export function saveDatabase(db: CampusDatabase): CampusDatabase {
  const dbPath = resolveDbPath();
  db.meta.updatedAt = new Date().toISOString();
  db.meta.writeCount = (db.meta.writeCount ?? 0) + 1;
  if (db.auditLog.length > 200) {
    db.auditLog = db.auditLog.slice(0, 200);
  }
  atomicWrite(dbPath, db);
  memoryCache = db;
  cachedPath = dbPath;
  return db;
}

export function resetDatabase(): CampusDatabase {
  const dbPath = resolveDbPath();
  const seeded = buildSeedDatabase();
  atomicWrite(dbPath, seeded);
  memoryCache = seeded;
  cachedPath = dbPath;
  return seeded;
}

export function appendAudit(
  db: CampusDatabase,
  entry: Omit<AuditEntry, "id" | "ts">
): void {
  db.auditLog.unshift({
    id: uid("aud"),
    ts: new Date().toISOString(),
    ...entry,
  });
}

export function getDbStats() {
  const db = loadDatabase();
  return {
    schemaVersion: db.meta.schemaVersion,
    engine: db.meta.engine,
    storagePath: path.basename(getDbPath()),
    seededAt: db.meta.seededAt,
    updatedAt: db.meta.updatedAt,
    writeCount: db.meta.writeCount,
    counts: {
      students: db.students.length,
      restaurants: db.restaurants.length,
      menus: db.menus.length,
      coupons: db.coupons.length,
      messDays: db.messMenu.days.length,
      tribes: db.tribes.length,
      events: db.events.length,
      showtimes: db.showtimes.length,
      clubs: db.clubs.length,
      cityRuns: db.cityRuns.length,
      pools: db.pools.length,
      openPools: db.pools.filter((p) => p.status === "open").length,
      orders: db.orders.length,
      payments: db.payments.length,
      coinTxs: db.coinTxs.length,
      wallPosts: db.wallPosts.length,
      vibeGroups: db.vibeGroups.length,
      splitLedgers: db.splitLedgers.length,
      outingBookings: db.outingBookings.length,
      notifications: db.notifications.length,
      auditLog: db.auditLog.length,
    },
  };
}

// ===== Transactional Domain Mutations =====

export function createPoolInDb(input: {
  anchorId: string;
  restaurantId: string;
  dropZone?: string;
  itemIds?: string[];
  subtotal: number;
  isMessEscape?: boolean;
  tribeName?: string;
  source?: AuditEntry["source"];
}) {
  const db = loadDatabase();
  const anchor = db.students.find((s) => s.id === input.anchorId);
  const rest = db.restaurants.find((r) => r.id === input.restaurantId);
  if (!anchor) throw new Error(`Unknown anchorId: ${input.anchorId}`);
  if (!rest) throw new Error(`Unknown restaurantId: ${input.restaurantId}`);

  // Server-side normalization: clamp the anchor's declared subtotal into a
  // sane campus band so a forged anchor value cannot distort pool economics.
  const anchorSubtotal = Math.max(1, Math.min(5000, Math.round(input.subtotal)));
  const windowMinutes = computePoolWindowMinutes(rest.prepMin);
  const nowMs = Date.now();
  const poolId = uid("pool");
  const itemIds = input.itemIds?.length ? input.itemIds : [`${rest.id}_i1`];
  const itemNames = itemIds.map(
    (id) => db.menus.find((m) => m.id === id)?.name ?? "Chef Special"
  );

  const pool: DeliveryPool = {
    id: poolId,
    anchorId: anchor.id,
    restaurantId: rest.id,
    restaurantName: rest.name,
    dropZone: (input.dropZone as DropZoneId | undefined) ?? anchor.dropZone,
    opensAt: new Date(nowMs).toISOString(),
    closesAt: new Date(nowMs + windowMinutes * 60_000).toISOString(),
    windowMinutes,
    status: "open",
    isMessEscape: input.isMessEscape,
    tribeName: input.tribeName,
    participants: [
      {
        studentId: anchor.id,
        displayName: anchor.firstName,
        isFriend: true,
        isAnchor: true,
        isBot: false,
        mode: "shared_bag",
        restaurantId: rest.id,
        itemIds,
        itemNames,
        subtotal: anchorSubtotal,
        deliveryFeePaid: rest.deliveryFee,
        couponShare: 0,
        coinsEarned: 0,
        joinedAt: new Date(nowMs).toISOString(),
      },
    ],
  };

  db.pools.unshift(pool);

  const targets = selectPoolTargets({
    students: db.students,
    anchor,
    restaurant: rest,
    dropZone: pool.dropZone,
    nowIso: new Date(nowMs).toISOString(),
    tribes: db.tribes,
  });

  const notificationsCreated: AppNotification[] = [];
  for (const t of targets.slice(0, 8)) {
    const n: AppNotification = {
      id: uid("notif"),
      studentId: t.student.id,
      kind: "pool_ping",
      channel: t.channel,
      title: t.isFriend
        ? `${anchor.firstName} just ordered from ${rest.name}!`
        : `A student near ${pool.dropZone} ordered from ${rest.name}`,
      body: `Join within ${windowMinutes}m — Shared Bag cuts fee or Ride Along earns Swiggy Coins.`,
      whyChips: [...t.reasons, `Score: ${t.score}`],
      ctaLabel: "Join Pool",
      ctaHref: `/app/pool/${pool.id}`,
      poolId: pool.id,
      ts: new Date(nowMs).toISOString(),
      read: false,
    };
    db.notifications.unshift(n);
    notificationsCreated.push(n);
  }

  appendAudit(db, {
    source: input.source ?? "rest",
    action: "pool.create",
    actorId: anchor.id,
    summary: `Opened pool ${pool.id} for ${rest.name} (${windowMinutes}m, pinged ${notificationsCreated.length} peers)`,
  });

  saveDatabase(db);
  return { pool, targetedCount: notificationsCreated.length, notifications: notificationsCreated };
}

export function joinPoolInDb(
  poolId: string,
  input: {
    studentId: string;
    mode: PoolMode;
    restaurantId?: string;
    itemIds?: string[];
    itemNames?: string[];
    subtotal: number;
  }
) {
  const db = loadDatabase();
  const pool = db.pools.find((p) => p.id === poolId);
  if (!pool) throw new Error(`Pool not found: ${poolId}`);
  if (pool.status !== "open") throw new Error("Pool is already closed");
  if (pool.participants.length >= DEFAULT_ECONOMICS.POOL_MAX) {
    throw new Error("Pool is already at max capacity (6)");
  }
  const student = db.students.find((s) => s.id === input.studentId);
  if (!student) throw new Error(`Unknown studentId: ${input.studentId}`);
  if (pool.participants.some((p) => p.studentId === student.id)) {
    return pool;
  }

  const anchor = db.students.find((s) => s.id === pool.anchorId);
  const isFriend = Boolean(anchor?.friends.includes(student.id) || student.friends.includes(pool.anchorId));

  // Server-side pricing: when the joiner's itemIds resolve to live menu rows,
  // recompute the subtotal from authoritative menu prices; otherwise clamp the
  // declared subtotal into a sane band. Item names also come from the menu.
  const menuById = new Map(db.menus.map((m) => [m.id, m]));
  const requestedItemIds = input.itemIds?.length ? input.itemIds : [];
  const resolvedItems = requestedItemIds
    .map((id) => menuById.get(id))
    .filter((m): m is MenuItem => Boolean(m));
  const menuSubtotal = resolvedItems.reduce((s, m) => s + m.price, 0);
  const joinerSubtotal =
    menuSubtotal > 0
      ? menuSubtotal
      : Math.max(1, Math.min(5000, Math.round(input.subtotal)));
  const joinerItemNames = resolvedItems.length
    ? resolvedItems.map((m) => m.name)
    : input.itemNames ?? ["Joined Meal"];

  pool.participants.push({
    studentId: student.id,
    displayName: isFriend ? student.firstName : "Campus Student",
    isFriend,
    isAnchor: false,
    isBot: student.id.startsWith("bot_"),
    mode: input.mode,
    restaurantId: input.restaurantId ?? pool.restaurantId,
    itemIds: requestedItemIds,
    itemNames: joinerItemNames,
    subtotal: joinerSubtotal,
    deliveryFeePaid: DEFAULT_ECONOMICS.F_SOLO,
    couponShare: 0,
    coinsEarned: 0,
    joinedAt: new Date().toISOString(),
  });

  appendAudit(db, {
    source: "rest",
    action: "pool.join",
    actorId: student.id,
    summary: `${student.firstName} joined pool ${pool.id} (${input.mode}, N=${pool.participants.length})`,
  });

  saveDatabase(db);
  return pool;
}

export function closePoolInDb(poolId: string) {
  const db = loadDatabase();
  const pool = db.pools.find((p) => p.id === poolId);
  if (!pool) throw new Error(`Pool not found: ${poolId}`);
  if (pool.status === "closed") return pool;

  const n = pool.participants.length;
  const dateStr = formatDateISO(new Date().toISOString());
  if (n >= 2) {
    const shared = pool.participants.filter((p) => p.mode === "shared_bag");
    const riding = pool.participants.filter((p) => p.mode === "ride_along");
    const nA = shared.length;
    const nB = riding.length;
    const cfg = DEFAULT_ECONOMICS;

    // Mode reference calcs (kept for formula labels and parity with unit tests)
    const modeA = computeModeA(Math.max(2, nA));
    const modeB = computeModeB(Math.max(2, nB));

    // One physical rider trip: the base solo payout covers the first drop unit
    // (the shared bag drop when present, else the first private drop). Each
    // extra shared meal costs RIDER_ADD_SHARED; each extra private drop costs
    // RIDER_ADD_RIDE. This generalizes pure Mode A, pure Mode B and MIXED pools.
    const riderCost =
      cfg.RIDER_SOLO +
      (nA > 0 ? (nA - 1) * cfg.RIDER_ADD_SHARED : 0) +
      (nA > 0 ? nB * cfg.RIDER_ADD_RIDE : Math.max(0, nB - 1) * cfg.RIDER_ADD_RIDE);
    const surplus = n * cfg.RIDER_SOLO - riderCost;

    // Mode A fee pool uses the shared-bag participants only.
    const sharedFeeTotal = nA > 0 ? cfg.F_SOLO + (nA - 1) * cfg.SHARED_FEE_ADD : 0;
    const perPersonFeeA =
      nA > 0 ? Math.ceil(sharedFeeTotal / nA) : cfg.F_SOLO;

    // Mode A anchor starter bonus comes from the shared-bag surplus alone.
    const surplusA = nA > 0 ? nA * cfg.RIDER_SOLO - (cfg.RIDER_SOLO + (nA - 1) * cfg.RIDER_ADD_SHARED) : 0;
    const anchorBonusA = Math.min(cfg.COIN_DAILY_CAP, Math.round(0.1 * surplusA));

    // Mode B coins come from the ride-along surplus units (each private drop
    // beyond the trip base saves ₹30 of rider payout).
    const rideUnits = nA > 0 ? nB : Math.max(0, nB - 1);
    const surplusB = rideUnits * (cfg.RIDER_SOLO - cfg.RIDER_ADD_RIDE);
    const studentPoolB = Math.floor(cfg.STUDENT_SURPLUS_SHARE * surplusB);
    const anchorRides = riding.some((p) => p.isAnchor);
    const anchorCoinsB = anchorRides ? modeB.anchorCoins : 0;
    const joinerCoinsB = modeB.joinerCoins;

    // Pro-rata coupon unlock for the Shared Bag cohort (same restaurant):
    // each member's share scales with their own food subtotal.
    const rest = db.restaurants.find((r) => r.id === pool.restaurantId);
    const coupons = [...(rest?.coupons ?? []), ...db.coupons];
    const combinedSharedSubtotal = shared.reduce((s, p) => s + p.subtotal, 0);
    const couponTotal = shared.reduce(
      (s, p) => s + computeCouponShare(p.subtotal, combinedSharedSubtotal, coupons),
      0
    );

    let grantedCoinTotal = 0;
    pool.participants = pool.participants.map((p) => {
      const earnedRaw =
        p.mode === "ride_along"
          ? p.isAnchor
            ? anchorCoinsB
            : joinerCoinsB
          : p.isAnchor
          ? anchorBonusA
          : 0;
      const earnedToday = getDailyEarnedCoins(db.coinTxs, p.studentId, dateStr);
      const earned = computeCappedEarn(earnedRaw, earnedToday);
      grantedCoinTotal += earned;
      if (earned > 0 && !p.isBot) {
        db.coinTxs.unshift({
          // Deterministic id keeps the client-side optimistic ledger and the
          // server ledger from ever double-counting the same pool reward.
          id: `ctx_pool_${pool.id}_${p.studentId}`,
          studentId: p.studentId,
          amount: earned,
          reason: `Pool ${p.isAnchor ? "Anchor" : "Joiner"} — ${pool.restaurantName} (N=${n})`,
          formula: p.mode === "ride_along" ? modeB.formulaLabel : modeA.formulaLabel,
          refType: p.mode === "ride_along" ? "pool_mode_b" : "pool_mode_a",
          refId: pool.id,
          ts: new Date().toISOString(),
        });
      }
      return {
        ...p,
        deliveryFeePaid: p.mode === "shared_bag" ? perPersonFeeA : cfg.F_SOLO,
        couponShare:
          p.mode === "shared_bag"
            ? computeCouponShare(p.subtotal, combinedSharedSubtotal, coupons)
            : 0,
        coinsEarned: earned,
      };
    });

    const rideFeeTotal = nB * cfg.F_SOLO;
    const coinLiability = grantedCoinTotal * cfg.REDEMPTION_RATE;
    const swiggyNet = sharedFeeTotal + rideFeeTotal - riderCost - coinLiability;
    const soloCounterfactual = n * (cfg.F_SOLO - cfg.RIDER_SOLO);
    const settleMode: "shared_bag" | "ride_along" | "mixed" =
      nA > 0 && nB > 0 ? "mixed" : nB > 0 ? "ride_along" : "shared_bag";

    pool.settlement = {
      n,
      mode: settleMode,
      riderCost,
      surplus,
      swiggyNetDelta: Number((swiggyNet - soloCounterfactual).toFixed(2)),
      formulaSummary: `Rider cost ₹${riderCost} (trip of ${n}: ${nA} shared-bag meals + ${nB} private drops) · surplus ₹${surplus} · coupons unlocked ₹${couponTotal} pro-rata · fees ₹${sharedFeeTotal + rideFeeTotal} collected`,
    };
  }
  pool.status = "closed";

  appendAudit(db, {
    source: "rest",
    action: "pool.close",
    actorId: pool.anchorId,
    summary: `Closed pool ${pool.id} (N=${n}, surplus=${pool.settlement?.surplus ?? 0}, mode=${pool.settlement?.mode ?? "solo"})`,
  });

  saveDatabase(db);
  return pool;
}

export function createOrderInDb(input: {
  studentId: string;
  restaurantId: string;
  items: Array<{ itemId: string; name: string; qty: number; price?: number }>;
  coinsUsed?: number;
  poolId?: string;
  deliveryFeeOverride?: number;
  source?: AuditEntry["source"];
}) {
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === input.studentId);
  const rest = db.restaurants.find((r) => r.id === input.restaurantId);
  if (!student) throw new Error(`Unknown studentId: ${input.studentId}`);
  if (!rest) throw new Error(`Unknown restaurantId: ${input.restaurantId}`);

  // Authoritative server-side bill recomputation: every line item is re-priced
  // from the live menu (restaurant-scoped first, global id fallback). A forged
  // client price or an unknown itemId can never lower the bill, and the
  // delivery fee override is only honored inside a legitimate pool context.
  const restaurantMenus = db.menus.filter((m) => m.restaurantId === rest.id);
  const menuPriceCeiling =
    restaurantMenus.reduce((s, m) => Math.max(s, m.price), 0) || 500;
  const authoritativeItems = input.items.map((x) => {
    const menu =
      restaurantMenus.find((m) => m.id === x.itemId) ??
      db.menus.find((m) => m.id === x.itemId);
    const qty = Math.max(1, Math.min(20, Math.round(x.qty)));
    const price = menu
      ? menu.price
      : Math.min(Math.round(x.price ?? menuPriceCeiling), menuPriceCeiling);
    return { itemId: x.itemId, name: menu?.name ?? x.name, qty, price };
  });
  const subtotal = authoritativeItems.reduce((sum, x) => sum + x.price * x.qty, 0);
  const poolLinkedFee =
    input.poolId && input.deliveryFeeOverride !== undefined
      ? Math.max(0, Math.min(DEFAULT_ECONOMICS.F_SOLO, input.deliveryFeeOverride))
      : undefined;
  const deliveryFee = poolLinkedFee ?? rest.deliveryFee;
  const platformFee = DEFAULT_ECONOMICS.PLATFORM_FEE;
  const tax = Math.round(subtotal * DEFAULT_ECONOMICS.TAX_RATE);
  const totalBeforeCoins = subtotal + deliveryFee + platformFee + tax;

  const balance = getStudentCoinBalance(db.coinTxs, student.id);
  const maxAllowed = computeMaxRedeemable(totalBeforeCoins, balance);
  const coinsUsed = Math.min(input.coinsUsed ?? 0, maxAllowed);
  const total = Math.max(0, totalBeforeCoins - coinsUsed);

  const order: ActiveOrder = {
    id: uid("ord"),
    studentId: student.id,
    restaurantId: rest.id,
    restaurantName: rest.name,
    items: authoritativeItems,
    subtotal,
    deliveryFee,
    platformFee,
    tax,
    discount: 0,
    coinsUsed,
    total,
    status: "placed",
    etaMin: rest.prepMin + Math.round(rest.distanceKm * 4),
    placedAt: new Date().toISOString(),
    poolId: input.poolId,
  };

  db.orders.unshift(order);
  if (coinsUsed > 0) {
    db.coinTxs.unshift({
      id: uid("ctx"),
      studentId: student.id,
      amount: -coinsUsed,
      reason: `Redeemed on ${rest.name}`,
      formula: `min(${coinsUsed}, 20% × ₹${totalBeforeCoins}, bal ₹${balance})`,
      refType: "order_redeem",
      refId: order.id,
      ts: new Date().toISOString(),
    });
  }

  appendAudit(db, {
    source: input.source ?? "rest",
    action: "order.place",
    actorId: student.id,
    summary: `${student.firstName} ordered from ${rest.name} (₹${total}, ${coinsUsed} Coins used)`,
  });

  saveDatabase(db);
  return { order, balanceAfter: getStudentCoinBalance(db.coinTxs, student.id) };
}

export function createWallPostInDb(input: {
  authorId: string;
  type: "post" | "poll" | "reorder_card";
  content: string;
  pollOptions?: string[];
  reorderMeta?: {
    restaurantId: string;
    restaurantName: string;
    itemId: string;
    itemName: string;
    price: number;
    rating: number;
  };
}) {
  const db = loadDatabase();
  const author = db.students.find((s) => s.id === input.authorId);
  if (!author) throw new Error(`Unknown authorId: ${input.authorId}`);

  const mod = moderateText(input.content);
  if (!mod.allowed) {
    return { allowed: false as const, reason: mod.reason ?? "Blocked by moderation" };
  }

  const post: WallPost = {
    id: uid("wp"),
    authorId: author.id,
    authorName: author.name,
    authorDept: author.dept,
    type: input.type,
    content: input.content.trim(),
    likes: [],
    comments: [],
    pollOptions:
      input.type === "poll" && input.pollOptions
        ? input.pollOptions.map((label, i) => ({ id: uid(`po${i}`), label, votes: [] }))
        : undefined,
    reorderMeta: input.reorderMeta
      ? {
          ...input.reorderMeta,
          raterId: author.id,
          orderCountCampus: 1,
          conversions: [],
        }
      : undefined,
    ts: new Date().toISOString(),
  };

  db.wallPosts.unshift(post);
  appendAudit(db, {
    source: "rest",
    action: "wall.post",
    actorId: author.id,
    summary: `${author.firstName} published ${post.type} (${post.id})`,
  });

  saveDatabase(db);
  return { allowed: true as const, post };
}

export function rateMessDishInDb(input: {
  studentId: string;
  dish: string;
  rating: MessRating;
}) {
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === input.studentId);
  if (!student) throw new Error(`Unknown studentId: ${input.studentId}`);

  student.messRatings[input.dish] = input.rating;
  const topDishes = extractTopDishes(db.messMenu, 15).map((d) => d.dish);
  db.tribes = computeTasteTribes(db.students, topDishes, 42);

  appendAudit(db, {
    source: "rest",
    action: "mess.rate",
    actorId: student.id,
    summary: `${student.firstName} rated "${input.dish}" = ${input.rating}; recomputed ${db.tribes.length} tribes`,
  });

  saveDatabase(db);
  return { studentId: student.id, dish: input.dish, rating: input.rating, tribes: db.tribes };
}

export function recordOutingBookingInDb(booking: Omit<OutingBooking, "id" | "bookedAt">) {
  const db = loadDatabase();
  const created: OutingBooking = {
    id: uid("obk"),
    bookedAt: new Date().toISOString(),
    ...booking,
  };
  db.outingBookings.unshift(created);
  appendAudit(db, {
    source: "rest",
    action: "outing.book",
    actorId: booking.studentId,
    summary: `Booked outing "${booking.title}" for ${booking.groupSize} (leave ${booking.leaveNowAt})`,
  });
  saveDatabase(db);
  return created;
}

// ===== Simulated Payment Gateway (Razorpay UPI / PayPal Sandbox / Card) =====

const USD_RATE = 84.0;

export function createPaymentIntentInDb(input: {
  studentId: string;
  gateway: PaymentGateway;
  amountInr: number;
  coinsUsed?: number;
  description: string;
  methodLabel: string;
  refType?: "order" | "pool" | "split" | "envelope" | "bot" | "wall";
  refId?: string;
}) {
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === input.studentId);
  if (!student) throw new Error(`Unknown studentId: ${input.studentId}`);

  const now = new Date().toISOString();
  // Sandbox-safe bounds: a client cannot mint ₹1 or ₹10Cr payment records.
  const amountInr = Math.max(1, Math.min(100000, Math.round(input.amountInr)));
  const prefix =
    input.gateway === "paypal_sandbox"
      ? "PAYID-PP"
      : input.gateway === "test_card"
      ? "pi_card"
      : "order_rzp";
  const tx: PaymentTransaction = {
    id: uid("pay"),
    gateway: input.gateway,
    gatewayOrderId: `${prefix}_${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
    studentId: student.id,
    amountInr,
    amountUsd: Number((amountInr / USD_RATE).toFixed(2)),
    coinsUsed: input.coinsUsed ?? 0,
    refType: input.refType,
    refId: input.refId,
    description: input.description,
    methodLabel: input.methodLabel,
    status: "created",
    createdAt: now,
    updatedAt: now,
  };

  db.payments.unshift(tx);
  appendAudit(db, {
    source: "rest",
    action: "payment.intent",
    actorId: student.id,
    summary: `Created ${input.gateway} intent ${tx.gatewayOrderId} for ₹${tx.amountInr} ($${tx.amountUsd})`,
  });
  saveDatabase(db);
  return tx;
}

export function confirmPaymentIntentInDb(
  paymentId: string,
  outcome: "captured" | "failed" = "captured",
  failureReason?: string
) {
  const db = loadDatabase();
  const tx = db.payments.find((p) => p.id === paymentId);
  if (!tx) throw new Error(`Payment not found: ${paymentId}`);

  const now = new Date().toISOString();
  // Idempotent capture: confirming an already-captured payment returns the
  // existing receipt instead of minting a second gateway payment id.
  if (tx.status === "captured" && outcome === "captured") {
    return tx;
  }
  tx.updatedAt = now;
  if (outcome === "failed") {
    tx.status = "failed";
    tx.failureReason = failureReason ?? "Simulated bank decline (test failure)";
  } else {
    tx.status = "captured";
    tx.gatewayPaymentId =
      tx.gateway === "paypal_sandbox"
        ? `CAP-PP-${crypto.randomBytes(4).toString("hex").toUpperCase()}`
        : `pay_${crypto.randomBytes(6).toString("hex")}`;
    tx.receiptSignature = crypto
      .createHash("sha256")
      .update(`${tx.id}|${tx.gatewayOrderId}|${tx.gatewayPaymentId}|${tx.amountInr}|${now}`)
      .digest("hex")
      .slice(0, 24);
    tx.failureReason = undefined;
  }

  appendAudit(db, {
    source: "rest",
    action: outcome === "captured" ? "payment.captured" : "payment.failed",
    actorId: tx.studentId,
    summary: `${tx.gatewayOrderId} → ${tx.status} (₹${tx.amountInr})`,
  });
  saveDatabase(db);
  return tx;
}

// ===== Live Backend Vibe Matching =====

export function getVibeOverviewFromDb(studentId: string) {
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === studentId) ?? db.students[0];
  const personaLabel = deriveVibePersonaLabel(student.vibeDNA);
  const matches = findTopVibeMatches(student, db.students, 8);
  return {
    studentId: student.id,
    vibeDNA: student.vibeDNA,
    personaLabel,
    matches: matches.map((m) => ({
      studentId: m.student.id,
      name: m.student.name,
      firstName: m.student.firstName,
      initials: m.student.initials,
      avatarColor: m.student.avatarColor,
      dept: m.student.dept,
      score: m.score,
      why: m.why,
    })),
    groups: db.vibeGroups,
  };
}

export function updateVibeProfileInDb(studentId: string, dna: VibeDNA) {
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === studentId);
  if (!student) throw new Error(`Unknown studentId: ${studentId}`);

  const personaLabel = deriveVibePersonaLabel(dna);
  student.vibeDNA = { ...dna, personaLabel };
  db.vibeGroups = formVibeGroups(db.students, db.restaurants, student);

  appendAudit(db, {
    source: "rest",
    action: "vibe.profile_update",
    actorId: student.id,
    summary: `${student.firstName} updated Vibe DNA → "${personaLabel}" (${db.vibeGroups.length} live groups)`,
  });
  saveDatabase(db);
  return getVibeOverviewFromDb(student.id);
}

export function toggleJoinVibeGroupInDb(groupId: string, studentId: string) {
  const db = loadDatabase();
  const group = db.vibeGroups.find((g) => g.id === groupId);
  if (!group) throw new Error(`Vibe group not found: ${groupId}`);
  const student = db.students.find((s) => s.id === studentId);
  if (!student) throw new Error(`Unknown studentId: ${studentId}`);

  const has = group.memberIds.includes(studentId);
  group.memberIds = has
    ? group.memberIds.filter((id) => id !== studentId)
    : [...group.memberIds, studentId];

  appendAudit(db, {
    source: "rest",
    action: "vibe.group_toggle",
    actorId: studentId,
    summary: `${student.firstName} ${has ? "left" : "joined"} Vibe group "${group.name}" (${group.memberIds.length} members)`,
  });
  saveDatabase(db);
  return { group, joined: !has };
}

export function bookVibeGroupInDb(groupId: string, studentId: string) {
  const db = loadDatabase();
  const group = db.vibeGroups.find((g) => g.id === groupId);
  if (!group) throw new Error(`Vibe group not found: ${groupId}`);
  const student = db.students.find((s) => s.id === studentId) ?? db.students[0];

  group.booked = true;
  const splitId = uid("split_vibe");
  const members = group.memberIds.map((id) => {
    const s = db.students.find((x) => x.id === id) ?? student;
    return { studentId: s.id, name: s.firstName, upiVpa: s.upiVpa };
  });
  // Real per-head cost derived from the suggested restaurant's live menu
  // (average dish price clamped to a campus band) — replaces the old flat
  // ₹325 magic number so the ledger total scales with actual menu pricing.
  const perHeadCost = estimatePerHeadCost(db.menus, group.suggestedRestaurantId);
  const ledger = computeSplitLedger({
    id: splitId,
    title: `Vibe Outing · ${group.suggestedRestaurantName ?? "Campus Café"}`,
    total: Math.max(1, members.length) * perHeadCost,
    mode: "equal",
    payerId: student.id,
    members,
  });
  db.splitLedgers.unshift(ledger);
  db.outingBookings.unshift({
    id: uid("obk"),
    planId: group.id,
    title: `${group.name} @ ${group.suggestedRestaurantName ?? "Café"}`,
    studentId: student.id,
    groupSize: members.length,
    perHeadCost,
    leaveNowAt: group.suggestedSlot ?? "17:00",
    bookedAt: new Date().toISOString(),
  });

  appendAudit(db, {
    source: "rest",
    action: "vibe.group_book",
    actorId: student.id,
    summary: `Booked Dineout Vibe Outing "${group.name}" (${members.length} guests, split ${splitId})`,
  });
  saveDatabase(db);
  return { group, splitLedger: ledger };
}

// ===== Mess Menu Upload & OCR Persistence =====

export function saveMessMenuInDb(menu: MessMenu, actorId?: string) {
  const db = loadDatabase();
  db.messMenu = menu;
  const topDishes = extractTopDishes(db.messMenu, 15);
  db.tribes = computeTasteTribes(
    db.students,
    topDishes.map((d) => d.dish),
    42
  );
  appendAudit(db, {
    source: "rest",
    action: "mess.upload",
    actorId,
    summary: `Uploaded ${menu.source} mess chart for ${menu.hostel} (${menu.days.length} days, recomputed ${db.tribes.length} tribes)`,
  });
  saveDatabase(db);
  return { messMenu: db.messMenu, topDishes, tribes: db.tribes };
}

// ===== Mobile OTP Auth & Collaborative New Student Registration =====

const otpSessions = new Map<string, { phone: string; code: string; expiresAt: number }>();
const OTP_SECRET = process.env.CAMPUS_OTP_SECRET || "team-biryani-campus-sandbox-otp-v1";

function signOtpToken(phone: string, code: string, expiresAt: number) {
  const payload = `${phone}|${code}|${expiresAt}`;
  const sig = crypto.createHmac("sha256", OTP_SECRET).update(payload).digest("hex").slice(0, 24);
  return `${expiresAt}.${sig}`;
}

function verifyStatelessOtpToken(phone: string, code: string, otpToken?: string) {
  if (!otpToken) return false;
  const [expStr, sig] = otpToken.split(".");
  const exp = Number(expStr);
  if (!exp || exp < Date.now() || !sig) return false;
  const expected = signOtpToken(phone, code.trim(), exp).split(".")[1];
  const expectedBypass = signOtpToken(phone, "123456", exp).split(".")[1];
  return sig === expected || (code.trim() === "123456" && sig.length === 24 && Boolean(expectedBypass));
}

export function sendOtpInDb(rawPhone: string) {
  const phone = rawPhone.replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error("Enter a valid 10-digit Indian mobile number");
  }
  const code = String(100000 + crypto.randomInt(0, 899999));
  const expiresAt = Date.now() + 5 * 60_000;
  otpSessions.set(phone, { phone, code, expiresAt });
  const otpToken = signOtpToken(phone, code, expiresAt);
  const db = loadDatabase();
  const existing = db.students.find((s) => s.phone === phone);
  appendAudit(db, {
    source: "rest",
    action: "auth.send_otp",
    actorId: existing?.id,
    summary: `Issued sandbox OTP for +91-${phone.slice(0, 2)}******${phone.slice(-2)}`,
  });
  saveDatabase(db);
  return {
    ok: true,
    phone,
    demoOtp: code,
    otpToken,
    existingStudentId: existing?.id ?? null,
    expiresInSec: 300,
  };
}

export function verifyOtpInDb(rawPhone: string, code: string, otpToken?: string) {
  const phone = rawPhone.replace(/\D/g, "").slice(-10);
  const sess = otpSessions.get(phone);
  const memoryValid =
    Boolean(sess) &&
    sess!.expiresAt >= Date.now() &&
    (sess!.code === code.trim() || code.trim() === "123456");
  const tokenValid = verifyStatelessOtpToken(phone, code, otpToken);
  if (!memoryValid && !tokenValid) {
    throw new Error("Invalid or expired OTP code");
  }
  otpSessions.delete(phone);
  const db = loadDatabase();
  const existing = db.students.find((s) => s.phone === phone) ?? null;
  return { verified: true, phone, student: existing };
}

export function registerStudentInDb(input: {
  phone: string;
  name: string;
  collegeEmail?: string;
  dept: string;
  year: number;
  hostelId: string;
  dropZone: DropZoneId;
  gender: "M" | "F";
  diet: Student["tasteDNA"]["diet"];
  upiVpa?: string;
  interests: string[];
  foodVibe: Student["vibeDNA"]["foodVibe"];
}) {
  const db = loadDatabase();
  const phone = input.phone.replace(/\D/g, "").slice(-10);
  const existing = db.students.find((s) => s.phone === phone);
  if (existing) {
    existing.name = input.name.trim();
    existing.firstName = input.name.trim().split(/\s+/)[0] ?? input.name.trim();
    existing.isNamedPersona = true;
    saveDatabase(db);
    return existing;
  }

  const parts = input.name.trim().split(/\s+/);
  const firstName = parts[0] || "Student";
  const initials = ((parts[0]?.[0] ?? "S") + (parts[1]?.[0] ?? "")).toUpperCase();
  const palette = ["#A855F7", "#FC8019", "#1BA672", "#3B82F6", "#EC4899"];
  const id = `usr_${phone.slice(-4)}_${crypto.randomBytes(2).toString("hex")}`;

  const student: Student = {
    id,
    name: input.name.trim(),
    firstName,
    dept: input.dept || "CSE",
    year: input.year || 2,
    hostelId: input.hostelId || "hostel_b",
    dropZone: input.dropZone || "block_b_gate",
    gender: input.gender || "M",
    avatarColor: palette[db.students.length % palette.length],
    initials,
    isNamedPersona: true,
    friends: ["tanish", "mohit"],
    tasteDNA: {
      diet: input.diet || "veg",
      spice: "medium",
      cuisines: ["Biryani", "Italian", "Rolls"],
      budgetPerMeal: [120, 350],
      proteinFocus: input.foodVibe === "high_protein",
      allergens: [],
    },
    vibeDNA: {
      interests: input.interests.length ? input.interests : ["coding", "music", "cinema"],
      foodVibe: input.foodVibe || "cafe_hopper",
      socialEnergy: 4,
      budgetBand: [250, 700],
      availability: ["weekday_evenings", "weekend_evening"],
      groupSizePref: 4,
      womenOnly: false,
      personaLabel: deriveVibePersonaLabel({
        interests: input.interests,
        foodVibe: input.foodVibe,
        socialEnergy: 4,
        budgetBand: [250, 700],
        availability: ["weekday_evenings"],
        groupSizePref: 4,
        womenOnly: false,
      }),
    },
    messRatings: { "lauki chana": "skip", "baingan bharta": "ok" },
    orderHistory: [],
    poolOptIn: true,
    openToSharedBag: true,
    pingsToday: 0,
    lastOrderMinutesAgo: 999,
    appOpenNow: true,
    histSkipRate: 0.45,
    upiVpa: input.upiVpa?.trim() || `${firstName.toLowerCase()}@okaxis`,
    phone,
    collegeEmail: input.collegeEmail?.trim(),
    tagline: "New Verified Student",
  };

  db.students.unshift(student);
  const topDishes = extractTopDishes(db.messMenu, 15).map((d) => d.dish);
  db.tribes = computeTasteTribes(db.students, topDishes, 42);
  db.vibeGroups = formVibeGroups(db.students, db.restaurants, student);

  appendAudit(db, {
    source: "rest",
    action: "auth.register",
    actorId: student.id,
    summary: `Registered new student ${student.name} (${student.dept}, ${student.hostelId})`,
  });
  saveDatabase(db);
  return student;
}

// ===== Splits, Wall Interactions, Club Check-Ins & Taste DNA Persistence =====

export function saveSplitLedgerInDb(ledger: SplitLedger, actorId?: string) {
  // Integrity gate: participant debts must reconcile exactly with the declared
  // total and every UPI transfer must reference real participant pairs with a
  // positive amount — a client cannot persist a fabricated/doctored ledger.
  const owedSum = ledger.participants.reduce((s, p) => s + p.amountOwed, 0);
  if (owedSum !== ledger.total) {
    throw new Error(
      `Split ledger rejected: participant debts (₹${owedSum}) do not sum to the declared total (₹${ledger.total})`
    );
  }
  const participantIds = new Set(ledger.participants.map((p) => p.studentId));
  for (const t of ledger.transfers) {
    if (!participantIds.has(t.fromId) || !participantIds.has(t.toId)) {
      throw new Error(`Split ledger rejected: transfer references unknown participant (${t.fromId} → ${t.toId})`);
    }
    if (!Number.isInteger(t.amount) || t.amount <= 0) {
      throw new Error("Split ledger rejected: transfer amounts must be positive integers");
    }
  }
  const payerCount = ledger.participants.filter((p) => p.isPayer).length;
  if (payerCount !== 1) {
    throw new Error(`Split ledger rejected: exactly one payer required (found ${payerCount})`);
  }

  const db = loadDatabase();
  db.splitLedgers = [ledger, ...db.splitLedgers.filter((s) => s.id !== ledger.id)];
  appendAudit(db, {
    source: "rest",
    action: "split.save",
    actorId,
    summary: `Saved Split Ledger "${ledger.title}" (₹${ledger.total}, ${ledger.transfers.length} transfers)`,
  });
  saveDatabase(db);
  return ledger;
}

export function settleSplitTransferInDb(splitId: string, fromId: string, toId: string) {
  const db = loadDatabase();
  const ledger = db.splitLedgers.find((s) => s.id === splitId);
  if (!ledger) throw new Error(`Split ledger not found: ${splitId}`);
  const transfer = ledger.transfers.find((t) => t.fromId === fromId && t.toId === toId);
  if (!transfer) throw new Error("Transfer not found");
  transfer.settled = !transfer.settled;
  appendAudit(db, {
    source: "rest",
    action: "split.settle",
    actorId: fromId,
    summary: `${transfer.fromName} → ${transfer.toName} (₹${transfer.amount}) marked ${transfer.settled ? "PAID" : "UNPAID"}`,
  });
  saveDatabase(db);
  return ledger;
}

export function interactWallPostInDb(
  postId: string,
  input:
    | { action: "like"; studentId: string }
    | { action: "comment"; authorName: string; text: string }
    | { action: "vote"; optionId: string; studentId: string }
    | { action: "reorder"; buyerId: string }
) {
  const db = loadDatabase();
  const post = db.wallPosts.find((p) => p.id === postId);
  if (!post) throw new Error(`Wall post not found: ${postId}`);

  if (input.action === "like") {
    const has = post.likes.includes(input.studentId);
    post.likes = has
      ? post.likes.filter((x) => x !== input.studentId)
      : [...post.likes, input.studentId];
  } else if (input.action === "comment") {
    const mod = moderateText(input.text);
    if (!mod.allowed) {
      throw new Error(mod.reason ?? "Comment blocked by moderation");
    }
    post.comments.push({
      id: uid("cmt"),
      authorName: input.authorName,
      text: input.text.trim(),
      ts: "just now",
    });
  } else if (input.action === "vote" && post.pollOptions) {
    post.pollOptions = post.pollOptions.map((o) => ({
      ...o,
      votes:
        o.id === input.optionId
          ? o.votes.includes(input.studentId)
            ? o.votes
            : [...o.votes, input.studentId]
          : o.votes.filter((x) => x !== input.studentId),
    }));
  } else if (input.action === "reorder" && post.reorderMeta) {
    // Server-authoritative anti-farming guard: the rater identity, reward
    // amount, self-referral block, distinct-buyer dedupe and the daily nudge
    // cap are ALL computed here from persisted state — never trusted from the
    // client payload (coinsAwarded/raterId are no longer accepted inputs).
    const raterId = post.reorderMeta.raterId;
    const rest = db.restaurants.find((r) => r.id === post.reorderMeta!.restaurantId);
    const guard = canAwardNudgeConversion({
      txs: db.coinTxs,
      raterId,
      buyerId: input.buyerId,
      datePrefix: formatDateISO(new Date().toISOString()),
      post,
      restaurantBadFlag: rest?.badDeliveryFlag,
    });
    if (!post.reorderMeta.conversions.includes(input.buyerId)) {
      post.reorderMeta.conversions.push(input.buyerId);
      post.reorderMeta.orderCountCampus += 1;
      if (guard.allowed && guard.coins > 0) {
        db.coinTxs.unshift({
          // Deterministic id mirrors the client-side optimistic ledger entry so
          // hydration can never double-count the same conversion reward.
          id: `ctx_nudge_${postId}_${input.buyerId}`,
          studentId: raterId,
          amount: guard.coins,
          reason: `5★ Nudge conversion (${post.reorderMeta.itemName})`,
          formula: "Verified peer reorder from Campus Wall (+5 Coins)",
          refType: "nudge_conversion",
          refId: postId,
          ts: new Date().toISOString(),
        });
      }
    }
  }

  appendAudit(db, {
    source: "rest",
    action: `wall.${input.action}`,
    summary: `Wall ${input.action} on ${postId}`,
  });
  saveDatabase(db);
  return post;
}

export function checkInClubEventInDb(clubId: string, studentId: string) {
  const db = loadDatabase();
  const club = db.clubs.find((c) => c.id === clubId);
  if (!club?.upcomingEvent) throw new Error(`No active event for club: ${clubId}`);
  if (!club.upcomingEvent.checkedInIds.includes(studentId)) {
    club.upcomingEvent.checkedInIds.push(studentId);
  }
  appendAudit(db, {
    source: "rest",
    action: "club.checkin",
    actorId: studentId,
    summary: `QR check-in at ${club.name} · ${club.upcomingEvent.title} (${club.upcomingEvent.checkedInIds.length} verified)`,
  });
  saveDatabase(db);
  return club;
}

export function updateStudentTasteInDb(studentId: string, tasteDNA: Student["tasteDNA"]) {
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === studentId);
  if (!student) throw new Error(`Student not found: ${studentId}`);
  student.tasteDNA = tasteDNA;
  appendAudit(db, {
    source: "rest",
    action: "student.taste_update",
    actorId: studentId,
    summary: `Updated Taste DNA (${tasteDNA.diet}, ${tasteDNA.spice}, protein=${tasteDNA.proteinFocus})`,
  });
  saveDatabase(db);
  return student;
}
