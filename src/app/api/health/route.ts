import { NextResponse } from "next/server";
import { getDbStats } from "@/lib/db/repository";
import { campusMcpServer } from "@/lib/mcp/servers/campus";
import { swiggySimServer } from "@/lib/mcp/servers/swiggy-sim";

export const runtime = "nodejs";

export async function GET() {
  const db = getDbStats();
  return NextResponse.json({
    status: "ok",
    service: "team-biryani-swiggy-campus-mode",
    timestamp: new Date().toISOString(),
    uptimeSec: Math.round(process.uptime()),
    mode: {
      swiggyMcp: process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sim",
      aiProvider: process.env.GEMINI_API_KEY ? "gemini" : "keyless-rule-engine",
      liveOrdering: false,
    },
    mcp: {
      swiggyTools: swiggySimServer.listTools().length,
      campusTools: campusMcpServer.listTools().length,
    },
    database: db,
  });
}
