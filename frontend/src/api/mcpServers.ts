import { getJson, sendJson } from "./client";

export type McpServer = { name: string; url?: string; command?: string; args?: string[] };
export type McpServerForm = { name: string; url?: string; command?: string };

export function listServers() {
  return getJson<McpServer[]>("/api/mcp-servers");
}

export function addServer(form: McpServerForm) {
  return sendJson<{ name: string }>("/api/mcp-servers", "POST", form);
}

export function addReadyServer(path: "browser" | "whatsapp") {
  return sendJson(`/api/mcp-servers/${path}`, "POST");
}

export function removeServer(name: string) {
  return sendJson(`/api/mcp-servers/${encodeURIComponent(name)}`, "DELETE");
}

export function serverTarget(server: McpServer) {
  return server.url || [server.command, ...(server.args || [])].join(" ");
}
