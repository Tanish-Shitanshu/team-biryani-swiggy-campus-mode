import { NextResponse } from "next/server";
import { getDbStats, loadDatabase } from "@/lib/db/repository";
import { buildMessAlertsForDate } from "@/lib/domain/mess";

export const runtime = "nodejs";

export async function GET() {
  const db = loadDatabase();
  const stats = getDbStats();
  const totalOrderGov = db.orders.reduce((s, o) => s + o.total, 0);
  const totalCoinsIssued = db.coinTxs.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalCoinsRedeemed = db.coinTxs.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const pooledOrdersSavings = db.pools.reduce((s, p) => s + (p.settlement?.surplus ?? 0), 0);

  const messForecast = buildMessAlertsForDate({
    students: db.students,
    menu: db.messMenu,
    date: "2026-12-22",
    slot: "dinner",
    tribes: db.tribes,
    isBadWeather: false,
    isExamWeek: false,
  });

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    database: stats,
    metrics: {
      totalOrderGovInr: totalOrderGov,
      totalCoinsIssued,
      totalCoinsRedeemed,
      outstandingCoinLiabilityInr: Number(((totalCoinsIssued - totalCoinsRedeemed) * 0.7).toFixed(2)),
      pooledRiderSurplusInr: pooledOrdersSavings,
      predictedDinnerSkipsToday: messForecast.totalPredictedSkips,
      wallEngagementTotal: db.wallPosts.reduce((s, p) => s + p.likes.length + p.comments.length, 0),
    },
    recentAudit: db.auditLog.slice(0, 15),
  });
}
