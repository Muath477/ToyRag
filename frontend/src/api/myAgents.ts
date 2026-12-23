import { getJson, sendJson } from "./client";

export type MyAgent = { name: string; description: string; tools: string[]; instructions: string };

export function listMyAgents() {
  return getJson<MyAgent[]>("/api/my-agents");
}

export function saveAgent(agent: MyAgent, replace: boolean) {
  return sendJson<{ name: string }>("/api/agents", "POST", { ...agent, replace });
}

export function removeAgent(name: string) {
  return sendJson(`/api/agents/${encodeURIComponent(name)}`, "DELETE");
}
