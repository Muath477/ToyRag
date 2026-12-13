const agentChips = document.getElementById("agent-chips");

let chosenAgents = [];

function addAgentChip(agentName) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "skill-chip agent-chip";
  chip.textContent = `@${agentName} ×`;
  chip.setAttribute("aria-label", `شيل ${agentName}`);
  chip.addEventListener("click", () => removeAgent(agentName));
  agentChips.append(chip);
}

function showAgentChips() {
  agentChips.innerHTML = "";
  for (const agentName of chosenAgents) {
    addAgentChip(agentName);
  }
  agentChips.hidden = chosenAgents.length === 0;
}

function removeAgent(agentName) {
  chosenAgents = chosenAgents.filter((name) => name !== agentName);
  showAgentChips();
}

export function addChosenAgent(agentName) {
  if (!chosenAgents.includes(agentName)) {
    chosenAgents.push(agentName);
  }
  showAgentChips();
}

export function getChosenAgents() {
  return [...chosenAgents];
}

export function clearChosenAgents() {
  chosenAgents = [];
  showAgentChips();
}
