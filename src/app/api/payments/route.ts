import { NextResponse } from "next/server";
import { loadDatabase } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const db = loadDatabase();
  const studentId = new URL(req.url).searchParams.get("studentId");
  const payments = studentId
    ? db.payments.filter((p) => p.studentId === studentId)
    : db.payments;
  return NextResponse.json({
    count: payments.length,
    payments,
  });
}
