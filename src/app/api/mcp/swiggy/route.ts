import { NextResponse } from "next/server";
import { swiggySimServer } from "@/lib/mcp/servers/swiggy-sim";
import type { JsonRpcRequest } from "@/lib/mcp/jsonrpc";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as JsonRpcRequest;
    const response = await swiggySimServer.handleJsonRpc(body);
    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    server: swiggySimServer.title,
    mode: process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sim",
    liveOrdering: false,
    tools: swiggySimServer.listTools().map((t) => t.name),
  });
}
