import { getJson, sendJson } from "./client";

export type MyAgent = { name: string; description: string; tools: string[]; instructions: string };

export function listMyAgents() {
  return getJson<MyAgent[]>("/api/my-agents");
}

export function saveAgent(agent: MyAgent) {
  return sendJson<{ name: string }>("/api/agents", "POST", agent);
}

export function removeAgent(name: string) {
  return sendJson(`/api/agents/${encodeURIComponent(name)}`, "DELETE");
}
