import { NextResponse } from "next/server";
import { loadDatabase, saveSplitLedgerInDb } from "@/lib/db/repository";
import type { SplitLedger } from "@/lib/domain/types";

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
    const body = (await req.json()) as { ledger?: SplitLedger; actorId?: string };
    if (!body?.ledger?.id || !Array.isArray(body.ledger.transfers)) {
      return NextResponse.json({ error: "Invalid split ledger payload" }, { status: 400 });
    }
    const saved = saveSplitLedgerInDb(body.ledger, body.actorId);
    return NextResponse.json({ ledger: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save split ledger" },
      { status: 400 }
    );
  }
}
