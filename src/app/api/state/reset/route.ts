import { NextResponse } from "next/server";
import { getDbStats, resetDatabase } from "@/lib/db/repository";
import { DEMO_ADMIN_TOKEN } from "@/config/flags";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // Destructive endpoint guard: only requests carrying the shared demo-admin
  // token (sent by the Judge console reset button) can wipe the database.
  const token = req.headers.get("x-campus-admin");
  if (token !== (process.env.CAMPUS_ADMIN_TOKEN ?? DEMO_ADMIN_TOKEN)) {
    return NextResponse.json({ error: "Unauthorized reset request" }, { status: 401 });
  }
  resetDatabase();
  return NextResponse.json({
    ok: true,
    message: "Database reset to deterministic seed state",
    database: getDbStats(),
  });
}
