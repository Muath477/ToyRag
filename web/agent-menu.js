const messageInput = document.getElementById("message-input");
const agentMenu = document.getElementById("agent-menu");
const agentChip = document.getElementById("agent-chip");

let agents = [];
let chosenAgent = "";

export async function loadAgentMenu() {
  const response = await fetch("/api/agents");
  agents = await response.json();
  agentChip.addEventListener("click", clearChosenAgent);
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

function addAgentToMenu(agent) {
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
  button.addEventListener("click", () => chooseAgent(agent.name));
  item.append(button);
  agentMenu.append(item);
}

export function updateAgentMenu() {
  const text = messageInput.value;
  agentMenu.innerHTML = "";
  if (!text.startsWith("@") || text.includes(" ")) {
    agentMenu.hidden = true;
    return;
  }
  const matches = findMatchingAgents();
  for (const agent of matches) {
    addAgentToMenu(agent);
  }
  agentMenu.hidden = matches.length === 0;
}

function chooseAgent(agentName) {
  chosenAgent = agentName;
  agentChip.textContent = `@${agentName} ×`;
  agentChip.hidden = false;
  messageInput.value = "";
  agentMenu.hidden = true;
  messageInput.focus();
}

export function pickFirstAgent() {
  if (agentMenu.hidden) {
    return false;
  }
  const matches = findMatchingAgents();
  chooseAgent(matches[0].name);
  return true;
}

export function getChosenAgent() {
  return chosenAgent;
}

export function clearChosenAgent() {
  chosenAgent = "";
  agentChip.hidden = true;
}
