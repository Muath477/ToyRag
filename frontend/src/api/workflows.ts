import { getJson, sendJson } from "./client";

export type WorkflowStep = { agent: string; model: string; mcp: string[]; task: string };
export type Workflow = { name: string; description: string; steps: WorkflowStep[]; mine?: boolean };
export type StepChoices = { agents: { name: string }[]; models: { id: string; where: string }[]; servers: { name: string }[] };

export function listWorkflows() {
  return getJson<Workflow[]>("/api/workflows");
}

export function saveWorkflow(workflow: Workflow, replace: boolean) {
  return sendJson<{ name: string }>("/api/workflows", "POST", { ...workflow, replace });
}

export function removeWorkflow(name: string) {
  return sendJson(`/api/workflows/${encodeURIComponent(name)}`, "DELETE");
}

export async function listStepChoices(): Promise<StepChoices> {
  const [agents, models, servers] = await Promise.all([
    getJson<StepChoices["agents"]>("/api/agents"),
    getJson<StepChoices["models"]>("/api/models").catch(() => []),
    getJson<StepChoices["servers"]>("/api/mcp-servers").catch(() => []),
  ]);
  return { agents, models, servers };
}
