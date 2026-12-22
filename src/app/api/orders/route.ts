import { NextResponse } from "next/server";
import { createOrderInDb, loadDatabase } from "@/lib/db/repository";
import { CreateOrderInputSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const db = loadDatabase();
  const studentId = new URL(req.url).searchParams.get("studentId");
  const orders = studentId
    ? db.orders.filter((o) => o.studentId === studentId)
    : db.orders;
  return NextResponse.json({
    count: orders.length,
    orders,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateOrderInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const result = createOrderInDb({ ...parsed.data, source: "rest" });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create order" },
      { status: 400 }
    );
  }
}
