import { NextResponse } from "next/server";
import { interactWallPostInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const post = interactWallPostInDb(id, body);
    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update post" },
      { status: 400 }
    );
  }
}
