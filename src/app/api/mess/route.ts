import { NextResponse } from "next/server";
import { loadDatabase } from "@/lib/db/repository";
import { buildMessAlertsForDate, extractTopDishes } from "@/lib/domain/mess";
import { formatDateISO } from "@/lib/sim/clock";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const db = loadDatabase();
  const url = new URL(req.url);
  const date = url.searchParams.get("date") ?? formatDateISO("2026-12-22T09:00:00+05:30");
  const studentId = url.searchParams.get("studentId");

  const topDishes = extractTopDishes(db.messMenu, 15);
  const digest = buildMessAlertsForDate({
    students: db.students,
    menu: db.messMenu,
    date,
    slot: "dinner",
    tribes: db.tribes,
    isBadWeather: url.searchParams.get("rain") === "true",
    isExamWeek: url.searchParams.get("exam") === "true",
  });

  return NextResponse.json({
    hostel: db.messMenu.hostel,
    date,
    topDishes,
    tribes: db.tribes,
    totalPredictedSkips: digest.totalPredictedSkips,
    day: digest.day,
    myAlert: studentId ? digest.alerts.find((a) => a.studentId === studentId) ?? null : undefined,
    alertsCount: digest.alerts.length,
  });
}
