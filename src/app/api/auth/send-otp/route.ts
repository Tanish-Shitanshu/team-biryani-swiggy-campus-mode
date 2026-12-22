import { NextResponse } from "next/server";
import { z } from "zod";
import { sendOtpInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const Schema = z.object({ phone: z.string().min(10).max(16) });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid 10-digit mobile number" }, { status: 400 });
    }
    const result = sendOtpInDb(parsed.data.phone);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send OTP" },
      { status: 400 }
    );
  }
}
