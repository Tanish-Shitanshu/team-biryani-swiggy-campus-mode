import { NextResponse } from "next/server";
import { z } from "zod";
import { confirmPaymentIntentInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const ConfirmSchema = z.object({
  outcome: z.enum(["captured", "failed"]).default("captured"),
  failureReason: z.string().optional(),
  fallbackIntent: z
    .object({
      gateway: z.enum(["razorpay_upi", "paypal_sandbox", "test_card"]).optional(),
      gatewayOrderId: z.string().optional(),
      studentId: z.string().optional(),
      amountInr: z.number().optional(),
      amountUsd: z.number().optional(),
      coinsUsed: z.number().optional(),
      description: z.string().optional(),
      methodLabel: z.string().optional(),
      createdAt: z.string().optional(),
    })
    .optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({ outcome: "captured" }));
    const parsed = ConfirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid confirmation payload" }, { status: 400 });
    }
    const payment = confirmPaymentIntentInDb(
      id,
      parsed.data.outcome,
      parsed.data.failureReason,
      parsed.data.fallbackIntent
    );
    return NextResponse.json({ payment });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to confirm payment" },
      { status: 400 }
    );
  }
}
