import { NextResponse } from "next/server";
import { z } from "zod";
import { createPaymentIntentInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const CreateIntentSchema = z.object({
  studentId: z.string().min(1),
  gateway: z.enum(["razorpay_upi", "paypal_sandbox", "test_card"]),
  amountInr: z.number().positive(),
  coinsUsed: z.number().int().nonnegative().optional(),
  description: z.string().min(1).max(160),
  methodLabel: z.string().min(1).max(60),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateIntentSchema.safeParse(body);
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
