import { NextResponse } from "next/server";
import { loadDatabase, saveSplitLedgerInDb } from "@/lib/db/repository";
import { SplitLedgerSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function GET() {
  const db = loadDatabase();
  return NextResponse.json({
    count: db.splitLedgers.length,
    splits: db.splitLedgers,
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { ledger?: unknown; actorId?: string };
    const parsed = SplitLedgerSchema.safeParse(body?.ledger);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid split ledger payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const saved = saveSplitLedgerInDb(parsed.data, body.actorId);
    return NextResponse.json({ ledger: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save split ledger" },
      { status: 400 }
    );
  }
}
