import { NextResponse } from "next/server";
import { getDbStats, loadDatabase } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function GET() {
  const db = loadDatabase();
  return NextResponse.json({
    database: getDbStats(),
    pools: db.pools,
    orders: db.orders,
    coinTxs: db.coinTxs,
    wallPosts: db.wallPosts,
    cityRuns: db.cityRuns,
    outingBookings: db.outingBookings,
    tribes: db.tribes,
    notifications: db.notifications.slice(0, 50),
  });
}
