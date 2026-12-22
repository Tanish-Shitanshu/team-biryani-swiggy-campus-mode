import { NextResponse } from "next/server";
import { joinPoolInDb } from "@/lib/db/repository";
import { JoinPoolInputSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = JoinPoolInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid join payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const pool = joinPoolInDb(id, parsed.data);
    return NextResponse.json({ pool });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to join pool" },
      { status: 400 }
    );
  }
}
