import { NextResponse } from "next/server";
import { createPaymentIntentInDb } from "@/lib/db/repository";
import { CreatePaymentIntentInputSchema } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreatePaymentIntentInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment intent payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const intent = createPaymentIntentInDb(parsed.data);
    return NextResponse.json({ intent }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create payment intent" },
      { status: 400 }
    );
  }
}
