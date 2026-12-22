import { NextResponse } from "next/server";
import { z } from "zod";
import { updateVibeProfileInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const VibeProfileSchema = z.object({
  studentId: z.string().min(1),
  vibeDNA: z.object({
    interests: z.array(z.string()).min(1).max(8),
    foodVibe: z.enum([
      "high_protein",
      "cafe_hopper",
      "late_night_snacker",
      "street_food",
      "budget_feaster",
    ]),
    socialEnergy: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).default(3),
    budgetBand: z.tuple([z.number(), z.number()]).default([200, 600]),
    availability: z.array(z.string()).min(1),
    groupSizePref: z.union([z.literal(4), z.literal(5), z.literal(6)]).default(4),
    womenOnly: z.boolean().default(false),
    personaLabel: z.string().optional(),
  }),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = VibeProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Vibe DNA payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const overview = updateVibeProfileInDb(parsed.data.studentId, parsed.data.vibeDNA);
    return NextResponse.json(overview);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save Vibe DNA" },
      { status: 400 }
    );
  }
}
