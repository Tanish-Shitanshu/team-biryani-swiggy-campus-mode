import { NextResponse } from "next/server";
import { rateMessDishInDb } from "@/lib/db/repository";
import { RateMessDishInputSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RateMessDishInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid rating payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const result = rateMessDishInDb(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save rating" },
      { status: 400 }
    );
  }
}
