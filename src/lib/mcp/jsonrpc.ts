import { z } from "zod";

export interface McpToolDef<TArgs extends z.ZodTypeAny = z.ZodTypeAny> {
  name: string;
  description: string;
  inputSchema: TArgs;
  jsonSchema: Record<string, unknown>;
  handler: (args: z.infer<TArgs>) => Promise<{ summary: string; data: unknown }>;
}

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export class McpServerRegistry {
  public readonly serverId: "swiggy-sim" | "campus-mcp";
  public readonly title: string;
  public readonly version = "1.0.0";
  private readonly tools = new Map<string, McpToolDef>();

  constructor(serverId: "swiggy-sim" | "campus-mcp", title: string) {
    this.serverId = serverId;
    this.title = title;
  }

  register<TArgs extends z.ZodTypeAny>(def: McpToolDef<TArgs>): void {
    this.tools.set(def.name, def as unknown as McpToolDef);
  }

  listTools() {
    return Array.from(this.tools.values()).map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.jsonSchema,
    }));
  }

  async callTool(name: string, rawArgs: Record<string, unknown> = {}) {
    const tool = this.tools.get(name);
    if (!tool) {
      throw new Error(`Tool not found: ${name} on ${this.serverId}`);
    }
    const parsed = tool.inputSchema.safeParse(rawArgs);
    if (!parsed.success) {
      throw new Error(`Invalid arguments for ${name}: ${parsed.error.message}`);
    }
    return tool.handler(parsed.data);
  }

  async handleJsonRpc(req: JsonRpcRequest): Promise<JsonRpcResponse> {
    const id = req.id ?? null;
    try {
      if (req.method === "initialize") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: "2025-03-26",
            capabilities: { tools: {} },
            serverInfo: { name: this.title, version: this.version },
          },
        };
      }
      if (req.method === "tools/list") {
        return {
          jsonrpc: "2.0",
          id,
          result: { tools: this.listTools() },
        };
      }
      if (req.method === "tools/call") {
        const toolName = String(req.params?.name ?? "");
        const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
        const out = await this.callTool(toolName, args);
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(out.data) }],
            structuredContent: out.data,
            summary: out.summary,
          },
        };
      }
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${req.method}` },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        error: {
          code: -32000,
          message: err instanceof Error ? err.message : "MCP tool execution failed",
        },
      };
    }
  }
}

export function parseSseOrJson(text: string): unknown {
  const trimmed = text.trim();
  if (trimmed.startsWith("data:") || trimmed.includes("\ndata:")) {
    const lines = trimmed
      .split("\n")
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trim())
      .filter((l) => l && l !== "[DONE]");
    const last = lines[lines.length - 1];
    return last ? JSON.parse(last) : {};
  }
  return JSON.parse(trimmed);
}
