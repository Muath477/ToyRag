import type { ChatAgent } from "../api/chat";
import { categoryName } from "../words/agentWords";
import { searchText } from "./plainArabic";

export function plainText(text: string) {
  return searchText(text).replaceAll("-", " ").trim();
}

function findRank(agent: ChatAgent, typed: string) {
  const name = plainText(agent.name);
  if (name.startsWith(typed)) return 0;
  if (name.includes(typed)) return 1;
  if (plainText(`${agent.category} ${categoryName(agent.category)}`).includes(typed)) return 2;
  return 3;
}

function matchesWords(agent: ChatAgent, words: string[]) {
  const all = plainText(`${agent.name} ${agent.category} ${categoryName(agent.category)} ${agent.description}`);
  return words.every((word) => all.includes(word));
}

export function searchAgents(agents: ChatAgent[], text: string) {
  const typed = plainText(text);
  const words = typed.split(" ").filter(Boolean);
  const mine = agents.filter((agent) => agent.category === "mine");
  const others = agents.filter((agent) => agent.category !== "mine");
  const found = [...mine, ...others].filter((agent) => matchesWords(agent, words));
  return found.sort((first, second) => findRank(first, typed) - findRank(second, typed));
}

export function listCategories(agents: ChatAgent[]) {
  return [...new Set(agents.map((agent) => categoryName(agent.category)))];
}
