import { NextResponse } from "next/server";
import { createPoolInDb, loadDatabase } from "@/lib/db/repository";
import { CreatePoolInputSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const db = loadDatabase();
  const status = new URL(req.url).searchParams.get("status");
  const pools = status ? db.pools.filter((p) => p.status === status) : db.pools;
  return NextResponse.json({
    count: pools.length,
    pools,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreatePoolInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid pool payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const result = createPoolInDb({ ...parsed.data, source: "rest" });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create pool" },
      { status: 400 }
    );
  }
}
