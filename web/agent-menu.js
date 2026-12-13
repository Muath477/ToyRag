import { addChosenAgent } from "/static/agent-chips.js";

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
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  const nameText = document.createElement("span");
  nameText.className = "skill-name";
  nameText.dir = "ltr";
  nameText.textContent = `@${agent.name}`;
  const categoryText = document.createElement("span");
  categoryText.className = "agent-category";
  categoryText.dir = "ltr";
  categoryText.textContent = agent.category;
  const descriptionText = document.createElement("span");
  descriptionText.className = "skill-description";
  descriptionText.textContent = agent.description;
  button.append(nameText, categoryText, descriptionText);
  button.addEventListener("click", onChoose);
  item.append(button);
  agentMenu.append(item);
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
