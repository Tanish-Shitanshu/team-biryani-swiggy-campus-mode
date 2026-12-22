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
import { computeModeA, computeModeB } from "@/lib/domain/economics";
import { computeCappedEarn, getDailyEarnedCoins, getStudentCoinBalance, computeMaxRedeemable } from "@/lib/domain/coins";
import { computePoolWindowMinutes, selectPoolTargets } from "@/lib/domain/pool";
import { deriveVibePersonaLabel, findTopVibeMatches, formVibeGroups } from "@/lib/domain/vibe";
import { computeSplitLedger } from "@/lib/domain/split";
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
        subtotal: input.subtotal,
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

  pool.participants.push({
    studentId: student.id,
    displayName: isFriend ? student.firstName : "Campus Student",
    isFriend,
    isAnchor: false,
    isBot: student.id.startsWith("bot_"),
    mode: input.mode,
    restaurantId: input.restaurantId ?? pool.restaurantId,
    itemIds: input.itemIds ?? [],
    itemNames: input.itemNames ?? ["Joined Meal"],
    subtotal: input.subtotal,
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
    const modeA = computeModeA(n);
    const modeB = computeModeB(n);
    const anyRideAlong = pool.participants.some((p) => p.mode === "ride_along");
    const calc = anyRideAlong ? modeB : modeA;

    pool.participants = pool.participants.map((p) => {
      const earnedRaw =
        p.mode === "ride_along"
          ? p.isAnchor
            ? modeB.anchorCoins
            : modeB.joinerCoins
          : p.isAnchor
          ? modeA.anchorBonusCoins
          : 0;
      const earnedToday = getDailyEarnedCoins(db.coinTxs, p.studentId, dateStr);
      const earned = computeCappedEarn(earnedRaw, earnedToday);
      if (earned > 0 && !p.isBot) {
        db.coinTxs.unshift({
          id: uid("ctx"),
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
        deliveryFeePaid: p.mode === "shared_bag" ? modeA.perPersonFee : DEFAULT_ECONOMICS.F_SOLO,
        coinsEarned: earned,
      };
    });

    pool.settlement = {
      n,
      mode: anyRideAlong ? "ride_along" : "shared_bag",
      riderCost: calc.riderCost,
      surplus: calc.surplus,
      swiggyNetDelta: Number((calc.swiggyDeliveryNet - calc.soloCounterfactual).toFixed(2)),
      formulaSummary: calc.formulaLabel,
    };
  }
  pool.status = "closed";

  appendAudit(db, {
    source: "rest",
    action: "pool.close",
    actorId: pool.anchorId,
    summary: `Closed pool ${pool.id} (N=${n}, surplus=${pool.settlement?.surplus ?? 0})`,
  });

  saveDatabase(db);
  return pool;
}

export function createOrderInDb(input: {
  studentId: string;
  restaurantId: string;
  items: Array<{ itemId: string; name: string; qty: number; price: number }>;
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

  // Authoritative server-side bill recomputation
  const subtotal = input.items.reduce((sum, x) => sum + x.price * x.qty, 0);
  const deliveryFee = input.deliveryFeeOverride ?? rest.deliveryFee;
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
    items: input.items,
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
}) {
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === input.studentId);
  if (!student) throw new Error(`Unknown studentId: ${input.studentId}`);

  const now = new Date().toISOString();
  const amountInr = Math.max(1, Math.round(input.amountInr));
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
  const ledger = computeSplitLedger({
    id: splitId,
    title: `Vibe Outing · ${group.suggestedRestaurantName ?? "Campus Café"}`,
    total: Math.max(1, members.length) * 325,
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
    perHeadCost: 325,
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
