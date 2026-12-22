import { NextResponse } from "next/server";
import { updateStudentTasteInDb } from "@/lib/db/repository";
import type { TasteDNA } from "@/lib/domain/types";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as { tasteDNA?: TasteDNA };
    if (!body?.tasteDNA?.diet) {
      return NextResponse.json({ error: "Invalid TasteDNA payload" }, { status: 400 });
    }
    const student = updateStudentTasteInDb(id, body.tasteDNA);
    return NextResponse.json({ student });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update Taste DNA" },
      { status: 400 }
    );
  }
}
