import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyOtpInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const Schema = z.object({
  phone: z.string().min(10).max(16),
  code: z.string().min(4).max(8),
  otpToken: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Phone and OTP code required" }, { status: 400 });
    }
    const result = verifyOtpInDb(parsed.data.phone, parsed.data.code, parsed.data.otpToken);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "OTP verification failed" },
      { status: 401 }
    );
  }
}
