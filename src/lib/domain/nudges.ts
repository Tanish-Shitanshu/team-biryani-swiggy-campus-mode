import type { CoinTx, WallPost } from "./types";
import { DEFAULT_ECONOMICS } from "@/config/economics";

export function canAwardNudgeConversion(params: {
  txs: CoinTx[];
  raterId: string;
  buyerId: string;
  datePrefix: string;
  post: WallPost;
  restaurantBadFlag?: boolean;
}): { allowed: boolean; reason: string; coins: number } {
  if (params.restaurantBadFlag) {
    return { allowed: false, reason: "Restaurant currently flagged for late/bad deliveries", coins: 0 };
  }
  if (params.raterId === params.buyerId) {
    return { allowed: false, reason: "Self-order does not earn referral Coins", coins: 0 };
  }
  if (params.post.reorderMeta?.conversions.includes(params.buyerId)) {
    return { allowed: false, reason: "Already rewarded for this student", coins: 0 };
  }
  const nudgeEarnedToday = params.txs
    .filter(
      (t) =>
        t.studentId === params.raterId &&
        t.refType === "nudge_conversion" &&
        t.ts.startsWith(params.datePrefix)
    )
    .reduce((s, t) => s + t.amount, 0);
  if (nudgeEarnedToday >= DEFAULT_ECONOMICS.NUDGE_DAILY_CAP) {
    return { allowed: false, reason: `Daily nudge cap (${DEFAULT_ECONOMICS.NUDGE_DAILY_CAP} Coins) reached`, coins: 0 };
  }
  const coins = Math.min(
    DEFAULT_ECONOMICS.NUDGE_COIN_REWARD,
    DEFAULT_ECONOMICS.NUDGE_DAILY_CAP - nudgeEarnedToday
  );
  return {
    allowed: true,
    reason: `Peer converted from your 5★ card (+${coins} Coins)`,
    coins,
  };
}
