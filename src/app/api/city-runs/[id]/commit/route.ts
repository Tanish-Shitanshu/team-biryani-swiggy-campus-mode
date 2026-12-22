import { NextResponse } from "next/server";
import { z } from "zod";
import { appendAudit, loadDatabase, saveDatabase } from "@/lib/db/repository";

export const runtime = "nodejs";

const CommitSchema = z.object({
  studentId: z.string().min(1),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = CommitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid studentId" }, { status: 400 });
    }
    const db = loadDatabase();
    const run = db.cityRuns.find((c) => c.id === id);
    if (!run) {
      return NextResponse.json({ error: `City Run not found: ${id}` }, { status: 404 });
    }
    const has = run.committedIds.includes(parsed.data.studentId);
    run.committedIds = has
      ? run.committedIds.filter((x) => x !== parsed.data.studentId)
      : [...run.committedIds, parsed.data.studentId];

    appendAudit(db, {
      source: "rest",
      action: "cityrun.commit",
      actorId: parsed.data.studentId,
      summary: `${has ? "Left" : "Committed to"} City Run ${run.restaurantName} (${run.committedIds.length}/${run.targetCount})`,
    });
    saveDatabase(db);
    return NextResponse.json({ cityRun: run, committed: !has });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update City Run" },
      { status: 400 }
    );
  }
}
