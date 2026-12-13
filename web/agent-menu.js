import { addChosenAgent } from "/static/agent-chips.js";
import { makeMenuRow, readableName } from "/static/menu-row.js";

const messageInput = document.getElementById("message-input");
const agentMenu = document.getElementById("agent-menu");
const TEAM_COMMAND = "@teams agents=3 ";

let agents = [];

export async function loadAgentMenu() {
  const response = await fetch("/api/agents");
  agents = await response.json();
}

function findMatchingAgents() {
  const typedText = messageInput.value.slice(1).toLowerCase();
  const matches = [];
  for (const agent of agents) {
    const name = agent.name.toLowerCase();
    if (name.includes(typedText) || agent.category.toLowerCase().startsWith(typedText)) {
      matches.push(agent);
    }
  }
  return matches;
}

function addAgentToMenu(agent, onChoose) {
  agentMenu.append(makeMenuRow({
    icon: "agent",
    name: agent.label || readableName(agent.name),
    command: `@${agent.name}`,
    description: `${agent.category} · ${agent.description}`,
    onPick: onChoose,
  }));
}

function isTeamCommandStart(text) {
  return text.length > 3 && "@teams".startsWith(text.toLowerCase());
}

function useTeamCommand() {
  messageInput.value = TEAM_COMMAND;
  agentMenu.hidden = true;
  messageInput.focus();
}

function addTeamCommandToMenu() {
  addAgentToMenu({
    name: "teams agents=",
    label: "فريق وكلاء يختاره التطبيق",
    category: "team",
    description: "اكتب عدد الوكلاء بعد = والتطبيق يختارهم لموضوعك",
  }, useTeamCommand);
}

export function updateAgentMenu() {
  const text = messageInput.value;
  agentMenu.innerHTML = "";
  if (!text.startsWith("@") || text.includes(" ")) {
    agentMenu.hidden = true;
    return;
  }
  if (isTeamCommandStart(text)) {
    addTeamCommandToMenu();
  }
  for (const agent of findMatchingAgents()) {
    addAgentToMenu(agent, () => chooseAgent(agent.name));
  }
  agentMenu.hidden = agentMenu.childElementCount === 0;
}

function chooseAgent(agentName) {
  addChosenAgent(agentName);
  messageInput.value = "";
  agentMenu.hidden = true;
  messageInput.focus();
}

export function pickFirstAgent() {
  if (agentMenu.hidden) {
    return false;
  }
  if (isTeamCommandStart(messageInput.value)) {
    useTeamCommand();
    return true;
  }
  const matches = findMatchingAgents();
  chooseAgent(matches[0].name);
  return true;
}
