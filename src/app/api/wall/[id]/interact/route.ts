import { NextResponse } from "next/server";
import { interactWallPostInDb } from "@/lib/db/repository";
import { WallInteractInputSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = WallInteractInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid wall interaction payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const post = interactWallPostInDb(id, parsed.data);
    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update post" },
      { status: 400 }
    );
  }
}
