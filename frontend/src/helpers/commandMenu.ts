import type { ChatAgent, SavedChat, Skill } from "../api/chat";
import type { Workflow } from "../api/workflows";
import { categoryName } from "../words/agentWords";
import { describeStepCount, readableName } from "../words/chatWords";
import { searchAgents } from "./agentSearch";

export type MenuRow = { key: string; icon: string; name: string; command: string; description: string; group?: string; pick: () => void };
export type MenuData = { skills: Skill[]; agents: ChatAgent[]; workflows: Workflow[]; chats: SavedChat[] };
export type MenuPicks = { skill: (name: string) => void; agent: (name: string) => void; team: () => void; workflow: (name: string) => void; chat: (chatId: number) => void };

export const TEAM_COMMAND = "@teams agents=3 ";

function skillGroup(skill: Skill) {
  return skill.name.includes(":") ? skill.name.split(":")[0] : "";
}

function skillRows(typed: string, skills: Skill[], picks: MenuPicks): MenuRow[] {
  const matches = skills.filter((skill) => skill.name.toLowerCase().startsWith(typed) || skill.name.toLowerCase().split(":").pop()!.startsWith(typed));
  const sorted = [...matches].sort((first, second) => skillGroup(first).localeCompare(skillGroup(second)));
  return sorted.map((skill) => ({
    key: skill.name,
    icon: "plugin",
    name: readableName(skill.name),
    command: `/${skill.name}`,
    description: skill.description,
    group: skillGroup(skill) || "سكلز Toyrag",
    pick: () => picks.skill(skill.name),
  }));
}

export function isTeamStart(text: string) {
  return text.length > 3 && "@teams".startsWith(text.toLowerCase());
}

function teamRow(picks: MenuPicks): MenuRow {
  const description = "اكتب عدد الوكلاء بعد = والتطبيق يختارهم لموضوعك";
  return { key: "teams", icon: "agent", name: "فريق وكلاء يختاره التطبيق", command: "@teams agents=", description, pick: picks.team };
}

function agentRows(typed: string, agents: ChatAgent[], picks: MenuPicks): MenuRow[] {
  return searchAgents(agents, typed).map((agent) => ({
    key: agent.name,
    icon: "agent",
    name: readableName(agent.name),
    command: `@${agent.name}`,
    description: agent.description,
    group: typed ? undefined : categoryName(agent.category),
    pick: () => picks.agent(agent.name),
  }));
}

function workflowRows(typed: string, workflows: Workflow[], picks: MenuPicks): MenuRow[] {
  return workflows.filter((workflow) => workflow.name.startsWith(typed)).map((workflow) => ({
    key: workflow.name,
    icon: "flow",
    name: readableName(workflow.name),
    command: `#${workflow.name}`,
    description: `${describeStepCount(workflow.steps.length)} · ${workflow.description}`,
    pick: () => picks.workflow(workflow.name),
  }));
}

function chatRows(typed: string, chats: SavedChat[], picks: MenuPicks): MenuRow[] {
  return chats.filter((chat) => chat.title.toLowerCase().includes(typed)).slice(0, 8).map((chat) => ({
    key: String(chat.id),
    icon: "chat",
    name: chat.title,
    command: `&${chat.id}`,
    description: "يقرأ هالمحادثة ويستخدم اللي فيها",
    group: "محادثاتك",
    pick: () => picks.chat(chat.id),
  }));
}

export function lastWord(text: string) {
  return text.split(/\s+/).pop() || "";
}

export function dropLastWord(text: string) {
  return text.slice(0, text.length - lastWord(text).length);
}

export function menuRows(text: string, data: MenuData, picks: MenuPicks): MenuRow[] {
  const word = lastWord(text);
  if (word.startsWith("&")) return chatRows(word.slice(1).toLowerCase(), data.chats, picks);
  if (word.startsWith("@")) {
    const rows = agentRows(word.slice(1), data.agents, picks);
    return isTeamStart(text) ? [teamRow(picks), ...rows] : rows;
  }
  if (!text || text.includes(" ")) return [];
  const typed = text.slice(1).toLowerCase();
  if (text.startsWith("/")) return skillRows(typed, data.skills, picks);
  if (text.startsWith("#")) return workflowRows(typed, data.workflows, picks);
  return [];
}
