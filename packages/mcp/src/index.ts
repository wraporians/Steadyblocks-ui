#!/usr/bin/env node
/**
 * Steadyblocks MCP server: minimal Model Context Protocol server over stdio
 * (newline-delimited JSON-RPC 2.0), Node stdlib only — no MCP SDK dependency.
 * Tool logic lives in ./tools.js as pure functions; this file only speaks
 * the protocol: initialize, ping, tools/list, tools/call.
 */
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { SteadyblocksError, version } from "@steadyblocks/cli/lib";
import { callTool, toolDefinitions, tools } from "./tools.js";

export * from "./tools.js";
export { tools };

export const serverInfo = { name: "steadyblocks", version };
const defaultProtocolVersion = "2025-03-26";

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

function result(id: JsonRpcRequest["id"], value: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, result: value };
}

function error(id: JsonRpcRequest["id"], code: number, message: string) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

/**
 * Handle one JSON-RPC message. Returns the response object, or null for
 * notifications (no id / notifications/*), which get no response.
 */
export function handleJsonRpc(message: unknown): Record<string, unknown> | null {
  if (!message || typeof message !== "object") {
    return error(null, -32600, "Invalid Request: expected a JSON-RPC object.");
  }
  const req = message as JsonRpcRequest;
  const isNotification = req.id === undefined || (req.method ?? "").startsWith("notifications/");
  if (!req.method) {
    return isNotification ? null : error(req.id, -32600, "Invalid Request: missing method.");
  }
  switch (req.method) {
    case "initialize": {
      const requested = req.params?.protocolVersion;
      return result(req.id, {
        protocolVersion: typeof requested === "string" ? requested : defaultProtocolVersion,
        capabilities: { tools: {} },
        serverInfo,
        instructions:
          "Steadyblocks: detect_framework first, then list_components/get_component/install_component. " +
          "All 67 components are in React, Vue and React Native; Svelte/Angular/Solid are detected but have no adapter yet. migration_plan/upgrade_diff are not implemented yet and say so.",
      });
    }
    case "ping":
      return result(req.id, {});
    case "tools/list":
      return result(req.id, { tools: toolDefinitions });
    case "tools/call": {
      const name = String(req.params?.name ?? "");
      const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
      try {
        const value = callTool(name, args);
        return result(req.id, {
          content: [{ type: "text", text: JSON.stringify(value, null, 2) }],
          structuredContent: value,
          isError: false,
        });
      } catch (err) {
        // Tool execution errors are reported in-band (isError), per MCP.
        const message = err instanceof Error ? err.message : String(err);
        const code = err instanceof SteadyblocksError ? err.code : "tool_error";
        return result(req.id, {
          content: [{ type: "text", text: JSON.stringify({ error: code, message }, null, 2) }],
          structuredContent: { error: code, message },
          isError: true,
        });
      }
    }
    default:
      return isNotification ? null : error(req.id, -32601, `Method not found: ${req.method}`);
  }
}

/** Parse and handle one newline-delimited stdio line. */
export function handleLine(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return JSON.stringify(error(null, -32700, "Parse error: line is not valid JSON."));
  }
  const response = handleJsonRpc(parsed);
  return response ? JSON.stringify(response) : null;
}

export function startStdioServer(): void {
  const rl = createInterface({ input: process.stdin, terminal: false });
  rl.on("line", (line) => {
    const out = handleLine(line);
    if (out) process.stdout.write(`${out}\n`);
  });
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  startStdioServer();
}
