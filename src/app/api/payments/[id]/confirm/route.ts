import { NextResponse } from "next/server";
import { z } from "zod";
import { confirmPaymentIntentInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const ConfirmSchema = z.object({
  outcome: z.enum(["captured", "failed"]).default("captured"),
  failureReason: z.string().max(160).optional(),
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
    // Payments must already exist on the server (created via create-intent);
    // unknown ids are rejected instead of being fabricated from client data.
    const payment = confirmPaymentIntentInDb(id, parsed.data.outcome, parsed.data.failureReason);
    return NextResponse.json({ payment });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to confirm payment" },
      { status: 400 }
    );
  }
}
