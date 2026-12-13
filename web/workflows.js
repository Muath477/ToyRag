import "/static/sidebar.js";
import { setStepChoices, addStepRow, readSteps, showSteps } from "./workflow-steps.js";

const workflowForm = document.getElementById("workflow-form");
const workflowName = document.getElementById("workflow-name");
const workflowDescription = document.getElementById("workflow-description");
const addStepButton = document.getElementById("add-step-button");
const workflowStatus = document.getElementById("workflow-status");
const workflowList = document.getElementById("workflow-list");
const emptyStep = { agent: "", model: "", mcp: [], task: "" };

async function readJson(address) {
  const response = await fetch(address);
  return response.ok ? response.json() : [];
}

async function loadChoices() {
  const agents = await readJson("/api/agents");
  const models = await readJson("/api/models");
  const servers = await readJson("/api/mcp-servers");
  setStepChoices({ agents: agents, models: models, servers: servers });
}

function fillWorkflowForm(workflow, name) {
  workflowName.value = name;
  workflowDescription.value = workflow.description;
  showSteps(workflow.steps);
  workflowForm.closest("details").open = true;
  workflowName.focus();
}

async function removeWorkflow(name) {
  await fetch(`/api/workflows/${encodeURIComponent(name)}`, { method: "DELETE" });
  workflowStatus.textContent = `حذفت #${name}.`;
  await loadWorkflows();
}

function makeButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function writeStepsSummary(steps) {
  return steps.map((step) => `@${step.agent}`).join(" ← ");
}

function addWorkflowRow(workflow) {
  const item = document.createElement("li");
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.dir = "ltr";
  name.textContent = `#${workflow.name}`;
  const description = document.createElement("span");
  description.className = "row-note";
  description.textContent = `${workflow.description} · ${writeStepsSummary(workflow.steps)}`;
  details.append(name, description);
  item.append(details);
  addWorkflowButtons(item, workflow);
  workflowList.append(item);
}

function addWorkflowButtons(item, workflow) {
  if (workflow.mine) {
    const editWorkflow = () => fillWorkflowForm(workflow, workflow.name);
    item.append(makeButton("عدّله", "small-button", editWorkflow));
    item.append(makeButton("احذفه", "remove-button", () => removeWorkflow(workflow.name)));
  } else {
    const copyWorkflow = () => fillWorkflowForm(workflow, `${workflow.name}-mine`);
    item.append(makeButton("انسخه", "small-button", copyWorkflow));
  }
}

async function loadWorkflows() {
  const workflows = await readJson("/api/workflows");
  workflowList.innerHTML = "";
  for (const workflow of workflows) {
    addWorkflowRow(workflow);
  }
}

async function saveWorkflow(event) {
  event.preventDefault();
  const form = {
    name: workflowName.value,
    description: workflowDescription.value,
    steps: readSteps(),
  };
  const headers = { "Content-Type": "application/json" };
  const request = { method: "POST", headers: headers, body: JSON.stringify(form) };
  const response = await fetch("/api/workflows", request);
  const answer = await response.json().catch(() => ({ detail: "Toyrag ما رد. تأكد إنه شغال وجرّب مرة ثانية." }));
  if (!response.ok) {
    workflowStatus.textContent = `ما انحفظ: ${answer.detail}`;
    return;
  }
  workflowStatus.textContent = `حفظت #${answer.name}. اكتبه في المحادثة عشان تشغله.`;
  workflowForm.reset();
  showSteps([emptyStep]);
  await loadWorkflows();
}

async function startPage() {
  await loadChoices();
  showSteps([emptyStep]);
  await loadWorkflows();
}

addStepButton.addEventListener("click", () => addStepRow(emptyStep));
workflowForm.addEventListener("submit", saveWorkflow);
startPage();
