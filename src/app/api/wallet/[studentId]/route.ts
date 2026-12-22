import { NextResponse } from "next/server";
import { loadDatabase } from "@/lib/db/repository";
import { getDailyEarnedCoins, getStudentCoinBalance } from "@/lib/domain/coins";
import { DEFAULT_ECONOMICS } from "@/config/economics";
import { formatDateISO } from "@/lib/sim/clock";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ studentId: string }> }
) {
  const { studentId } = await context.params;
  const db = loadDatabase();
  const student = db.students.find((s) => s.id === studentId);
  if (!student) {
    return NextResponse.json({ error: `Student not found: ${studentId}` }, { status: 404 });
  }
  const txs = db.coinTxs.filter((t) => t.studentId === studentId);
  const balance = getStudentCoinBalance(db.coinTxs, studentId);
  const today = formatDateISO(new Date().toISOString());
  const earnedToday = getDailyEarnedCoins(db.coinTxs, studentId, today);

  return NextResponse.json({
    studentId,
    name: student.name,
    balance,
    dailyCap: DEFAULT_ECONOMICS.COIN_DAILY_CAP,
    earnedToday,
    redeemMaxPct: DEFAULT_ECONOMICS.COIN_REDEEM_MAX_PCT,
    txCount: txs.length,
    ledger: txs,
  });
}
