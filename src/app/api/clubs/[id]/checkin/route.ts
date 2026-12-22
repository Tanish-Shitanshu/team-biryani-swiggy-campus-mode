import { NextResponse } from "next/server";
import { z } from "zod";
import { checkInClubEventInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const Schema = z.object({ studentId: z.string().min(1) });

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "studentId required" }, { status: 400 });
    }
    const club = checkInClubEventInDb(id, parsed.data.studentId);
    return NextResponse.json({ club });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Check-in failed" },
      { status: 400 }
    );
  }
}
