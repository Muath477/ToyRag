const stepList = document.getElementById("step-list");

let choices = { agents: [], models: [], servers: [] };

export function setStepChoices(newChoices) {
  choices = newChoices;
}

function makeSelect(label, options, chosenValue) {
  const field = document.createElement("label");
  field.textContent = label;
  const select = document.createElement("select");
  for (const [value, text] of options) {
    select.append(new Option(text, value, false, value === chosenValue));
  }
  field.append(select);
  return field;
}

function makeServerBoxes(chosenServers) {
  const row = document.createElement("div");
  row.className = "choice-row";
  row.textContent = choices.servers.length ? "MCP:" : "MCP: ما أضفت سيرفرات";
  for (const server of choices.servers) {
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = server.name;
    box.checked = chosenServers.includes(server.name);
    const boxLabel = document.createElement("label");
    boxLabel.append(box, ` ${server.name}`);
    row.append(boxLabel);
  }
  return row;
}

function makeTaskField(task) {
  const field = document.createElement("label");
  field.textContent = "وش دورها";
  const input = document.createElement("input");
  input.value = task;
  input.placeholder = "Check the facts from the previous step";
  field.append(input);
  return field;
}

function listModelOptions() {
  const modelOptions = [["", "موديل المحادثة"]];
  for (const model of choices.models) {
    modelOptions.push([model.id, `${model.id} (${model.where === "local" ? "لوكل" : "API"})`]);
  }
  return modelOptions;
}

export function addStepRow(step) {
  const item = document.createElement("li");
  item.className = "step-row";
  const agentOptions = choices.agents.map((agent) => [agent.name, `@${agent.name}`]);
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-button";
  removeButton.textContent = "شيل الخطوة";
  removeButton.addEventListener("click", () => item.remove());
  item.append(
    makeSelect("الوكيل", agentOptions, step.agent),
    makeSelect("الموديل", listModelOptions(), step.model),
    makeServerBoxes(step.mcp),
    makeTaskField(step.task),
    removeButton,
  );
  stepList.append(item);
}

export function readSteps() {
  return [...stepList.children].map((item) => ({
    agent: item.querySelectorAll("select")[0].value,
    model: item.querySelectorAll("select")[1].value,
    mcp: [...item.querySelectorAll("input:checked")].map((box) => box.value),
    task: item.querySelector("input:not([type])").value,
  }));
}

export function showSteps(steps) {
  stepList.innerHTML = "";
  for (const step of steps) {
    addStepRow(step);
  }
}
