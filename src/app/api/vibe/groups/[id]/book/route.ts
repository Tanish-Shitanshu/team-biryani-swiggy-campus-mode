import { NextResponse } from "next/server";
import { z } from "zod";
import { bookVibeGroupInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const BookSchema = z.object({ studentId: z.string().min(1) });

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = BookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid studentId" }, { status: 400 });
    }
    const result = bookVibeGroupInDb(id, parsed.data.studentId);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to book Vibe outing" },
      { status: 400 }
    );
  }
}
