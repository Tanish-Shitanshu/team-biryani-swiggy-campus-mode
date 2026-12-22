import { NextResponse } from "next/server";
import { getVibeOverviewFromDb } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const studentId = new URL(req.url).searchParams.get("studentId") ?? "tanish";
    const overview = getVibeOverviewFromDb(studentId);
    return NextResponse.json(overview);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load Vibe matches" },
      { status: 400 }
    );
  }
}
