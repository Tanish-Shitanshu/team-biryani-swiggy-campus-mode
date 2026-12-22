import { NextResponse } from "next/server";
import { z } from "zod";
import { registerStudentInDb } from "@/lib/db/repository";
import type { DropZoneId } from "@/config/campus";

export const runtime = "nodejs";

const Schema = z.object({
  phone: z.string().min(10).max(16),
  name: z.string().min(2).max(60),
  collegeEmail: z.string().email().optional().or(z.literal("")),
  dept: z.string().min(2).max(40).default("CSE"),
  year: z.number().int().min(1).max(5).default(2),
  hostelId: z.string().default("hostel_b"),
  dropZone: z.string().default("block_b_gate"),
  gender: z.enum(["M", "F"]).default("M"),
  diet: z.enum(["veg", "egg", "non-veg", "jain"]).default("veg"),
  upiVpa: z.string().optional(),
  interests: z.array(z.string()).default(["coding", "music", "cinema"]),
  foodVibe: z
    .enum(["cafe_hopper", "street_food", "budget_feaster", "late_night_snacker", "high_protein"])
    .default("cafe_hopper"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid signup details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const student = registerStudentInDb({
      ...parsed.data,
      dropZone: parsed.data.dropZone as DropZoneId,
    });
    return NextResponse.json({ student }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to register student" },
      { status: 400 }
    );
  }
}
