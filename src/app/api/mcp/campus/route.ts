import { NextResponse } from "next/server";
import { campusMcpServer } from "@/lib/mcp/servers/campus";
import type { JsonRpcRequest } from "@/lib/mcp/jsonrpc";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as JsonRpcRequest;
    const response = await campusMcpServer.handleJsonRpc(body);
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
    server: campusMcpServer.title,
    version: campusMcpServer.version,
    tools: campusMcpServer.listTools().map((t) => t.name),
  });
}
