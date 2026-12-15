import { getJson, sendForm, sendJson } from "./client";

export type PluginItem = { name: string; description: string; path?: string };
export type PluginCardInfo = { name: string; part?: string; title?: string; description: string; turnedOn: boolean };
export type PluginPart = {
  name: string; description: string; version: string; author: string; keywords: string[];
  skills: PluginItem[]; commands: PluginItem[]; agents: PluginItem[]; mcp: string[];
};
export type PluginDetails = {
  name: string; part: string; parts: PluginPart[]; looseSkills: PluginItem[];
  files: string[]; turnedOn: boolean; changedAt: number;
};

function pluginAddress(name: string) {
  return `/api/plugins/${encodeURIComponent(name)}`;
}

export function listPlugins() {
  return getJson<PluginCardInfo[]>("/api/plugins");
}

export function uploadPlugin(file: File) {
  const form = new FormData();
  form.append("plugin_file", file);
  return sendForm<{ name: string }>("/api/plugins", form);
}

export function getPluginDetails(name: string, part = "") {
  const query = part ? `?part=${encodeURIComponent(part)}` : "";
  return getJson<PluginDetails>(`${pluginAddress(name)}${query}`);
}

export async function readPluginFile(name: string, path: string) {
  const answer = await getJson<{ content: string }>(`${pluginAddress(name)}/file?path=${encodeURIComponent(path)}`);
  return answer.content;
}

export function switchPlugin(name: string, turnedOn: boolean) {
  return sendJson(`${pluginAddress(name)}/switch`, "PUT", { turnedOn });
}

export function deletePlugin(name: string) {
  return sendJson(pluginAddress(name), "DELETE");
}
