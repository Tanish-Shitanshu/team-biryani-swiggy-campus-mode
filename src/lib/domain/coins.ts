import { DEFAULT_ECONOMICS, type EconomicsConfig } from "@/config/economics";
import type { CoinTx } from "./types";

export function getStudentCoinBalance(txs: CoinTx[], studentId: string): number {
  return txs
    .filter((t) => t.studentId === studentId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getDailyEarnedCoins(txs: CoinTx[], studentId: string, datePrefix: string): number {
  return txs
    .filter(
      (t) =>
        t.studentId === studentId &&
        t.amount > 0 &&
        t.ts.startsWith(datePrefix)
    )
    .reduce((sum, t) => sum + t.amount, 0);
}

export function computeCappedEarn(
  requested: number,
  alreadyEarnedToday: number,
  cfg: EconomicsConfig = DEFAULT_ECONOMICS
): number {
  const remaining = Math.max(0, cfg.COIN_DAILY_CAP - alreadyEarnedToday);
  return Math.max(0, Math.min(Math.round(requested), remaining));
}

export function computeMaxRedeemable(
  billTotal: number,
  balance: number,
  cfg: EconomicsConfig = DEFAULT_ECONOMICS
): number {
  if (balance <= 0 || billTotal <= 0) return 0;
  return Math.min(balance, Math.floor(billTotal * cfg.COIN_REDEEM_MAX_PCT));
}
