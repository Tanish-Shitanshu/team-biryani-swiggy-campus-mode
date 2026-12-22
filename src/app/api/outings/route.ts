import { NextResponse } from "next/server";
import { z } from "zod";
import { loadDatabase, recordOutingBookingInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const BookOutingSchema = z.object({
  planId: z.string().min(1),
  title: z.string().min(1),
  studentId: z.string().min(1),
  groupSize: z.number().int().positive(),
  perHeadCost: z.number().nonnegative(),
  leaveNowAt: z.string().min(1),
});

export async function GET() {
  const db = loadDatabase();
  return NextResponse.json({
    count: db.outingBookings.length,
    bookings: db.outingBookings,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = BookOutingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid outing booking payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const booking = recordOutingBookingInDb(parsed.data);
    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to book outing" },
      { status: 400 }
    );
  }
}
