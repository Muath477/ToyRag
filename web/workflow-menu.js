const messageInput = document.getElementById("message-input");
const workflowMenu = document.getElementById("workflow-menu");

let workflows = [];

function describeStepCount(count) {
  if (count === 1) {
    return "خطوة وحدة";
  }
  if (count === 2) {
    return "خطوتين";
  }
  if (count >= 3 && count <= 10) {
    return `${count} خطوات`;
  }
  return `${count} خطوة`;
}

export async function loadWorkflowMenu() {
  const response = await fetch("/api/workflows");
  workflows = response.ok ? await response.json() : [];
}

function findMatchingWorkflows() {
  const typedName = messageInput.value.slice(1).toLowerCase();
  return workflows.filter((workflow) => workflow.name.startsWith(typedName));
}

function addWorkflowToMenu(workflow) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  const nameText = document.createElement("span");
  nameText.className = "skill-name";
  nameText.dir = "ltr";
  nameText.textContent = `#${workflow.name}`;
  const stepsText = document.createElement("span");
  stepsText.className = "agent-category";
  stepsText.textContent = describeStepCount(workflow.steps.length);
  const descriptionText = document.createElement("span");
  descriptionText.className = "skill-description";
  descriptionText.textContent = workflow.description;
  button.append(nameText, stepsText, descriptionText);
  button.addEventListener("click", () => chooseWorkflow(workflow.name));
  item.append(button);
  workflowMenu.append(item);
}

export function updateWorkflowMenu() {
  const text = messageInput.value;
  workflowMenu.innerHTML = "";
  if (!text.startsWith("#") || text.includes(" ")) {
    workflowMenu.hidden = true;
    return;
  }
  const matches = findMatchingWorkflows();
  for (const workflow of matches) {
    addWorkflowToMenu(workflow);
  }
  workflowMenu.hidden = matches.length === 0;
}

function chooseWorkflow(workflowName) {
  messageInput.value = `#${workflowName} `;
  workflowMenu.hidden = true;
  messageInput.focus();
}

export function pickFirstWorkflow() {
  if (workflowMenu.hidden) {
    return false;
  }
  chooseWorkflow(findMatchingWorkflows()[0].name);
  return true;
}
