import type { PluginDetails, PluginItem, PluginPart } from "../api/plugins";
import type { PluginSection } from "../words/pluginWords";

export function sectionItems(details: PluginDetails, part: PluginPart, section: PluginSection): PluginItem[] {
  if (section.key !== "mcp") return part[section.key];
  const mcpFile = details.files.find((path) => path.endsWith(".mcp.json"));
  return part.mcp.map((name) => ({ name, description: "سيرفر MCP يشتغل مع البلوقن", path: mcpFile }));
}

export function mainPart(details: PluginDetails): PluginPart {
  if (details.parts[0]) return details.parts[0];
  const empty = { description: "", version: "", author: "", keywords: [], commands: [], agents: [], mcp: [] };
  return { ...empty, name: details.name, skills: details.looseSkills };
}

export function firstFile(filePaths: string[]) {
  const byName = (name: string) => filePaths.find((path) => path.split("/").at(-1)?.toLowerCase() === name);
  return byName("readme.md") || byName("plugin.json") || filePaths[0] || "";
}

export function describeMeta(part: PluginPart, ageText: string) {
  const pieces = [part.author && `من ${part.author}`, part.version, `${part.skills.length} سكل`, ageText];
  return pieces.filter(Boolean) as string[];
}

export function chatCommand(details: PluginDetails) {
  if (!details.turnedOn) return "";
  const part = mainPart(details);
  if (part.skills[0]) return `/${details.name}:${part.skills[0].name}`;
  return part.agents[0] ? `@${details.name}:${part.agents[0].name}` : "";
}
