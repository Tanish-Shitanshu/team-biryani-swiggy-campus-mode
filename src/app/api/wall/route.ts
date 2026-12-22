import { NextResponse } from "next/server";
import { createWallPostInDb, loadDatabase } from "@/lib/db/repository";
import { CreateWallPostInputSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function GET() {
  const db = loadDatabase();
  return NextResponse.json({
    count: db.wallPosts.length,
    posts: db.wallPosts,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateWallPostInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid wall post payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const res = createWallPostInDb(parsed.data);
    if (!res.allowed) {
      return NextResponse.json({ error: res.reason }, { status: 422 });
    }
    return NextResponse.json({ post: res.post }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to publish post" },
      { status: 400 }
    );
  }
}
