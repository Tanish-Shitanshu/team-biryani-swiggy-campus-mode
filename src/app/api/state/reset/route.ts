import { NextResponse } from "next/server";
import { getDbStats, resetDatabase } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function POST() {
  resetDatabase();
  return NextResponse.json({
    ok: true,
    message: "Database reset to deterministic seed state",
    database: getDbStats(),
  });
}
