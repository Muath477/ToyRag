import { getJson, sendJson } from "./client";

export type EngineName = "goose" | "hermes";
export type EngineState = { engine: EngineName; installed: Record<EngineName, boolean>; context: number };
export type LocalModel = { name: string; fits: boolean };
export type Suggestion = { name: string; use: string };
export type OllamaState = { running: boolean; models: LocalModel[]; suggested: Suggestion[] };
export type ModelSize = { tag: string; size: string; billions: number };
export type ModelFamily = { name: string; kind: string; about: string; sizes: ModelSize[] };

export const readEngine = () => getJson<EngineState>("/api/engine");

export const chooseEngine = (engine: EngineName) => sendJson<EngineState>("/api/engine", "PUT", { engine });

export const readOllama = () => getJson<OllamaState>("/api/ollama").catch(() => ({ running: false, models: [], suggested: [] }));

export const readLocalCatalog = () => getJson<ModelFamily[]>("/api/ollama/catalog").catch(() => []);

export function startPull(name: string) {
  const headers = { "Content-Type": "application/json" };
  return fetch("/api/ollama/pull", { method: "POST", headers, body: JSON.stringify({ name }) }).catch(() => null);
}

export async function pullRefusal(response: Response | null) {
  const answer = response ? await response.json().catch(() => ({})) : {};
  return typeof answer.detail === "string" ? answer.detail : "اسم الموديل غلط.";
}
