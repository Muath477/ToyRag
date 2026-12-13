import "/static/sidebar.js";

const agentForm = document.getElementById("agent-form");
const agentName = document.getElementById("agent-name");
const agentDescription = document.getElementById("agent-description");
const agentInstructions = document.getElementById("agent-instructions");
const toolBoxes = document.querySelectorAll('input[name="tool"]');
const agentStatus = document.getElementById("agent-status");
const agentList = document.getElementById("agent-list");
const noAgents = document.getElementById("no-agents");

function readChosenTools() {
  const tools = [...toolBoxes].filter((box) => box.checked).map((box) => box.value);
  if (tools.includes("any")) {
    return ["any"];
  }
  return tools.length ? tools : ["none"];
}

function fillAgentForm(agent) {
  agentName.value = agent.name;
  agentDescription.value = agent.description;
  agentInstructions.value = agent.instructions;
  for (const box of toolBoxes) {
    box.checked = agent.tools.includes(box.value);
  }
  agentForm.closest("details").open = true;
  agentName.focus();
}

async function removeAgent(name) {
  await fetch(`/api/agents/${encodeURIComponent(name)}`, { method: "DELETE" });
  agentStatus.textContent = `حذفت ${name}.`;
  await loadAgents();
}

function makeButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function addAgentRow(agent) {
  const item = document.createElement("li");
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.dir = "ltr";
  name.textContent = `@${agent.name}`;
  const description = document.createElement("span");
  description.className = "row-note";
  description.textContent = `${agent.description} · ${agent.tools.join(", ")}`;
  details.append(name, description);
  const useButton = makeButton("شغّله", "small-button", () => {
    location.href = `/?use=${encodeURIComponent(`@${agent.name}`)}`;
  });
  const editButton = makeButton("عدّله", "small-button", () => fillAgentForm(agent));
  const removeButton = makeButton("احذفه", "remove-button", () => removeAgent(agent.name));
  item.append(details, useButton, editButton, removeButton);
  agentList.append(item);
}

async function loadAgents() {
  const response = await fetch("/api/my-agents");
  const agents = response.ok ? await response.json() : [];
  agentList.innerHTML = "";
  noAgents.hidden = agents.length > 0;
  for (const agent of agents) {
    addAgentRow(agent);
  }
}

async function saveAgent(event) {
  event.preventDefault();
  const form = {
    name: agentName.value,
    description: agentDescription.value,
    tools: readChosenTools(),
    instructions: agentInstructions.value,
  };
  const headers = { "Content-Type": "application/json" };
  const request = { method: "POST", headers: headers, body: JSON.stringify(form) };
  const response = await fetch("/api/agents", request);
  const answer = await response.json().catch(() => ({ detail: "Toyrag ما رد. تأكد إنه شغال وجرّب مرة ثانية." }));
  if (!response.ok) {
    agentStatus.textContent = `ما انحفظ: ${answer.detail}`;
    return;
  }
  agentStatus.textContent = `حفظت @${answer.name}. تلقاه في قائمة @ بالمحادثة.`;
  agentForm.reset();
  await loadAgents();
}

agentForm.addEventListener("submit", saveAgent);
loadAgents();
