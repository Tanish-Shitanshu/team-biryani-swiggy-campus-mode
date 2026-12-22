import { NextResponse } from "next/server";
import { closePoolInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const pool = closePoolInDb(id);
    return NextResponse.json({ pool });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to close pool" },
      { status: 400 }
    );
  }
}
