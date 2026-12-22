import { NextResponse } from "next/server";
import { z } from "zod";
import { settleSplitTransferInDb } from "@/lib/db/repository";

export const runtime = "nodejs";

const Schema = z.object({
  fromId: z.string().min(1),
  toId: z.string().min(1),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "fromId and toId required" }, { status: 400 });
    }
    const ledger = settleSplitTransferInDb(id, parsed.data.fromId, parsed.data.toId);
    return NextResponse.json({ ledger });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to settle transfer" },
      { status: 400 }
    );
  }
}
