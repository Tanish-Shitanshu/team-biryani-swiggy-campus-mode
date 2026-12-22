import type { TraceEvent } from "@/lib/domain/types";
import { uid } from "@/lib/utils";
import { swiggySimServer } from "./servers/swiggy-sim";
import { campusMcpServer } from "./servers/campus";
import { parseSseOrJson, type JsonRpcResponse } from "./jsonrpc";

type TraceListener = (event: TraceEvent) => void;
const listeners = new Set<TraceListener>();

export function subscribeMcpTrace(listener: TraceListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitMcpTrace(event: TraceEvent): void {
  for (const l of listeners) l(event);
}

export async function callMcpTool<T = unknown>(params: {
  server: "swiggy-sim" | "campus-mcp";
  tool: string;
  args?: Record<string, unknown>;
  transport?: "inprocess" | "http";
}): Promise<{ data: T; summary: string; ms: number }> {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const transport = params.transport ?? "inprocess";
  const args = params.args ?? {};

  try {
    let summary = "";
    let data: unknown = null;

    if (transport === "http" && typeof window !== "undefined") {
      const endpoint = params.server === "swiggy-sim" ? "/api/mcp/swiggy" : "/api/mcp/campus";
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: uid("rpc"),
          method: "tools/call",
          params: { name: params.tool, arguments: args },
        }),
      });
      const text = await resp.text();
      const json = parseSseOrJson(text) as JsonRpcResponse & {
        result?: { structuredContent?: unknown; summary?: string };
      };
      if (json.error) throw new Error(json.error.message);
      data = json.result?.structuredContent ?? {};
      summary = json.result?.summary ?? "OK";
    } else {
      const srv = params.server === "swiggy-sim" ? swiggySimServer : campusMcpServer;
      const out = await srv.callTool(params.tool, args);
      data = out.data;
      summary = out.summary;
    }

    const ms = Math.max(1, Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - start));
    emitMcpTrace({
      id: uid("tr"),
      server: params.server,
      tool: params.tool,
      args,
      ms,
      ok: true,
      summary,
      transport,
      ts: new Date().toISOString(),
    });
    return { data: data as T, summary, ms };
  } catch (err) {
    const ms = Math.max(1, Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - start));
    const msg = err instanceof Error ? err.message : "Failed";
    emitMcpTrace({
      id: uid("tr"),
      server: params.server,
      tool: params.tool,
      args,
      ms,
      ok: false,
      summary: msg,
      transport,
      ts: new Date().toISOString(),
    });
    throw err;
  }
}
