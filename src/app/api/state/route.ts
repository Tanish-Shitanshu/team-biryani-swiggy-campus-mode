import { NextResponse } from "next/server";
import { getDbStats, loadDatabase } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function GET() {
  const db = loadDatabase();
  return NextResponse.json({
    database: getDbStats(),
    students: db.students,
    messMenu: db.messMenu,
    pools: db.pools,
    orders: db.orders,
    payments: db.payments,
    coinTxs: db.coinTxs,
    wallPosts: db.wallPosts,
    vibeGroups: db.vibeGroups,
    splits: db.splitLedgers,
    clubs: db.clubs,
    cityRuns: db.cityRuns,
    outingBookings: db.outingBookings,
    tribes: db.tribes,
    notifications: db.notifications.slice(0, 50),
  });
}
