import { DEFAULT_ECONOMICS, type EconomicsConfig } from "@/config/economics";
import type { Coupon, PoolMode } from "./types";

export interface ModeACalc {
  mode: "shared_bag";
  n: number;
  riderCost: number;
  totalFee: number;
  perPersonFee: number;
  cashSavedPerStudent: number;
  surplus: number;
  anchorBonusCoins: number;
  swiggyDeliveryNet: number;
  soloCounterfactual: number;
  formulaLabel: string;
}

export interface ModeBCalc {
  mode: "ride_along";
  n: number;
  riderCost: number;
  surplus: number;
  studentPool: number;
  anchorCoins: number;
  joinerCoins: number;
  swiggyDeliveryNet: number;
  soloCounterfactual: number;
  formulaLabel: string;
}

export interface ModeRecommendation {
  recommended: PoolMode;
  advantageA: number;
  advantageB: number;
  couponShareA: number;
  reason: string;
  modeA: ModeACalc;
  modeB: ModeBCalc;
}

/**
 * Mode A — Shared Bag: 1 combined order, 1 pickup, 1 drop.
 * Direct delivery fee split + pro-rata coupon unlock + small Anchor starter bonus in Swiggy Coins.
 */
export function computeModeA(
  nRaw: number,
  cfg: EconomicsConfig = DEFAULT_ECONOMICS
): ModeACalc {
  const n = Math.max(2, Math.min(cfg.POOL_MAX, Math.round(nRaw)));
  const riderCost = cfg.RIDER_SOLO + (n - 1) * cfg.RIDER_ADD_SHARED;
  const totalFee = cfg.F_SOLO + (n - 1) * cfg.SHARED_FEE_ADD;
  const perPersonFee = Math.ceil(totalFee / n);
  const cashSavedPerStudent = Math.max(0, cfg.F_SOLO - perPersonFee);
  const surplus = n * cfg.RIDER_SOLO - riderCost;
  const anchorBonusCoins = Math.min(cfg.COIN_DAILY_CAP, Math.round(0.1 * surplus));
  const swiggyDeliveryNet = totalFee - riderCost - anchorBonusCoins * cfg.REDEMPTION_RATE;
  const soloCounterfactual = n * (cfg.F_SOLO - cfg.RIDER_SOLO);

  return {
    mode: "shared_bag",
    n,
    riderCost,
    totalFee,
    perPersonFee,
    cashSavedPerStudent,
    surplus,
    anchorBonusCoins,
    swiggyDeliveryNet,
    soloCounterfactual,
    formulaLabel: `Fee: ceil((₹${cfg.F_SOLO} + ${n - 1}×₹${cfg.SHARED_FEE_ADD}) / ${n}) = ₹${perPersonFee} | Anchor bonus: 10% of ₹${surplus} surplus = ${anchorBonusCoins} Coins`,
  };
}

/**
 * Mode B — Ride Along: Separate private orders, same rider trip to the gate cluster.
 * 65% of real rider logistics surplus credited back as Swiggy Campus Coins
 * weighted 1.5x Anchor / 1.0x Joiner (ZERO arbitrary numbers!).
 */
export function computeModeB(
  nRaw: number,
  cfg: EconomicsConfig = DEFAULT_ECONOMICS
): ModeBCalc {
  const n = Math.max(2, Math.min(cfg.POOL_MAX, Math.round(nRaw)));
  const riderCost = cfg.RIDER_SOLO + (n - 1) * cfg.RIDER_ADD_RIDE;
  const surplus = (n - 1) * (cfg.RIDER_SOLO - cfg.RIDER_ADD_RIDE);
  const studentPool = Math.floor(cfg.STUDENT_SURPLUS_SHARE * surplus);
  const totalWeight = cfg.ANCHOR_WEIGHT + (n - 1) * 1.0;
  const anchorCoins = Math.min(
    cfg.COIN_DAILY_CAP,
    Math.round(studentPool * (cfg.ANCHOR_WEIGHT / totalWeight))
  );
  const joinerCoins = Math.min(
    cfg.COIN_DAILY_CAP,
    Math.round(studentPool * (1.0 / totalWeight))
  );
  const totalCoinLiability = (anchorCoins + (n - 1) * joinerCoins) * cfg.REDEMPTION_RATE;
  const swiggyDeliveryNet = n * cfg.F_SOLO - riderCost - totalCoinLiability;
  const soloCounterfactual = n * (cfg.F_SOLO - cfg.RIDER_SOLO);

  return {
    mode: "ride_along",
    n,
    riderCost,
    surplus,
    studentPool,
    anchorCoins,
    joinerCoins,
    swiggyDeliveryNet,
    soloCounterfactual,
    formulaLabel: `Surplus: (${n}-1)×(₹${cfg.RIDER_SOLO}-₹${cfg.RIDER_ADD_RIDE}) = ₹${surplus} | 65% Pool: ₹${studentPool} split 1.5:1 → Anchor ${anchorCoins} / Joiner ${joinerCoins} Coins`,
  };
}

export function computeCouponShare(
  userSubtotal: number,
  combinedSubtotal: number,
  coupons: Coupon[]
): number {
  if (combinedSubtotal <= 0 || coupons.length === 0) return 0;
  const eligible = coupons
    .filter((c) => combinedSubtotal >= c.minOrder)
    .sort((a, b) => b.discount - a.discount);
  if (eligible.length === 0) return 0;
  const best = eligible[0];
  return Math.round(best.discount * (userSubtotal / combinedSubtotal));
}

export function recommendPoolMode(params: {
  n: number;
  sameRestaurant: boolean;
  isFriend: boolean;
  openToSharedBag: boolean;
  userSubtotal: number;
  combinedSubtotal: number;
  minOrder: number;
  coupons: Coupon[];
  cfg?: EconomicsConfig;
}): ModeRecommendation {
  const cfg = params.cfg ?? DEFAULT_ECONOMICS;
  const modeA = computeModeA(params.n, cfg);
  const modeB = computeModeB(params.n, cfg);
  const couponShareA = params.sameRestaurant
    ? computeCouponShare(params.userSubtotal, params.combinedSubtotal, params.coupons)
    : 0;
  const advantageA = modeA.cashSavedPerStudent + couponShareA;
  const advantageB = modeB.joinerCoins;

  const canShare = params.sameRestaurant && (params.isFriend || params.openToSharedBag);
  const preferA = canShare && (advantageA >= advantageB || params.userSubtotal < params.minOrder);

  const recommended: PoolMode = preferA ? "shared_bag" : "ride_along";
  const reason = preferA
    ? couponShareA > 0
      ? `Shared Bag saves ₹${advantageA} total (₹${modeA.cashSavedPerStudent} delivery + ₹${couponShareA} coupon share) vs. ${advantageB} Coins on Ride Along.`
      : `Shared Bag saves ₹${advantageA} cash right at checkout vs. ${advantageB} Coins back on Ride Along.`
    : !params.sameRestaurant
    ? `Different restaurant — Ride Along keeps separate invoices & earns ${advantageB} Swiggy Coins.`
    : `Ride Along keeps your order 100% private and earns ${advantageB} Swiggy Campus Coins.`;

  return {
    recommended,
    advantageA,
    advantageB,
    couponShareA,
    reason,
    modeA,
    modeB,
  };
}

export interface MacroEconomicsInput {
  campuses: number;
  studentsPerCampus: number;
  adoptionPct: number; // 0..100
  ordersPerStudentMonth: number;
  avgAov: number;
  poolSharePct: number; // 0..100
  avgPoolSize: number; // 2..6
  commissionPct: number; // e.g. 23
  adPerOrder: number; // e.g. 6
  redemptionRate: number; // 0..1
  dineoutLiftPct: number; // 0..100
}

export function computeMacroEconomics(
  input: MacroEconomicsInput,
  baseCfg: EconomicsConfig = DEFAULT_ECONOMICS
) {
  const cfg: EconomicsConfig = { ...baseCfg, REDEMPTION_RATE: input.redemptionRate };
  const activeStudents = Math.round(input.campuses * input.studentsPerCampus * (input.adoptionPct / 100));
  const activeMonths = 8.5; // realistic academic calendar
  const monthlyOrders = activeStudents * input.ordersPerStudentMonth;
  const annualOrders = monthlyOrders * activeMonths;
  const pooledOrders = annualOrders * (input.poolSharePct / 100);
  const soloOrders = annualOrders - pooledOrders;

  const avgModeA = computeModeA(input.avgPoolSize, cfg);
  const avgModeB = computeModeB(input.avgPoolSize, cfg);

  // 55% Mode A / 45% Mode B blend
  const blendedSavingsPerPooledOrder =
    0.55 * ((avgModeA.surplus / avgModeA.n) - (avgModeA.anchorBonusCoins * cfg.REDEMPTION_RATE) / avgModeA.n) +
    0.45 * ((avgModeB.surplus / avgModeB.n) - ((avgModeB.anchorCoins + (avgModeB.n - 1) * avgModeB.joinerCoins) * cfg.REDEMPTION_RATE) / avgModeB.n);

  const deliveryGovCr = (annualOrders * input.avgAov) / 1e7;
  const dineoutGovCr = deliveryGovCr * 0.19 * (1 + input.dineoutLiftPct / 100);
  const totalGovCr = deliveryGovCr + dineoutGovCr;

  const deliveryCostSavedCr =
    (pooledOrders * (0.55 * (avgModeA.surplus / avgModeA.n) + 0.45 * (avgModeB.surplus / avgModeB.n))) / 1e7;
  const coinLiabilityCr =
    (pooledOrders *
      (0.55 * ((avgModeA.anchorBonusCoins * cfg.REDEMPTION_RATE) / avgModeA.n) +
        0.45 * (((avgModeB.anchorCoins + (avgModeB.n - 1) * avgModeB.joinerCoins) * cfg.REDEMPTION_RATE) / avgModeB.n))) /
    1e7;

  const soloNetPerOrder = input.avgAov * (input.commissionPct / 100) + input.adPerOrder + cfg.F_SOLO - cfg.RIDER_SOLO - 8; // 8 promo/PG
  const pooledNetPerOrder =
    input.avgAov * (input.commissionPct / 100) +
    input.adPerOrder +
    blendedSavingsPerPooledOrder +
    (cfg.F_SOLO - cfg.RIDER_SOLO) -
    5; // lower promo/refunds

  const netContributionCr =
    (soloOrders * soloNetPerOrder + pooledOrders * pooledNetPerOrder) / 1e7 + dineoutGovCr * 0.055;

  return {
    activeStudents,
    annualOrders: Math.round(annualOrders),
    deliveryGovCr: Number(deliveryGovCr.toFixed(1)),
    dineoutGovCr: Number(dineoutGovCr.toFixed(1)),
    totalGovCr: Number(totalGovCr.toFixed(1)),
    deliveryCostSavedCr: Number(deliveryCostSavedCr.toFixed(2)),
    coinLiabilityCr: Number(coinLiabilityCr.toFixed(2)),
    netContributionCr: Number(netContributionCr.toFixed(1)),
    perOrderSwingInr: Number((pooledNetPerOrder - soloNetPerOrder).toFixed(2)),
  };
}
