import { getJson, sendJson } from "./client";

export type McpServer = { name: string; url?: string; command?: string; args?: string[] };
export type McpServerForm = { name: string; url?: string; command?: string; replace?: boolean };
export type McpPageInfo = { browserCommand: string; whatsappLinked: boolean };
export type ServerState = "up" | "down" | "command" | "unlinked";
export type ServerStates = Record<string, ServerState>;

export function listServers() {
  return getJson<McpServer[]>("/api/mcp-servers");
}

export function getMcpPage() {
  return getJson<McpPageInfo>("/api/mcp-servers/page");
}

export function getServerStates() {
  return getJson<ServerStates>("/api/mcp-servers/states");
}

export function addServer(form: McpServerForm) {
  return sendJson<{ name: string }>("/api/mcp-servers", "POST", form);
}

export function addReadyServer(path: "browser" | "whatsapp") {
  return sendJson<{ name: string }>(`/api/mcp-servers/${path}`, "POST");
}

export function removeServer(name: string) {
  return sendJson(`/api/mcp-servers/${encodeURIComponent(name)}`, "DELETE");
}

export function serverTarget(server: McpServer) {
  if (server.name === "whatsapp") return "من داخل Toyrag";
  return server.url || [server.command, ...(server.args || [])].join(" ");
}
