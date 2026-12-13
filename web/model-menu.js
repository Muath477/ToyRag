const modelSelect = document.getElementById("model-select");
const modelNote = document.getElementById("model-note");

function describeModel(model) {
  if (model.where === "local") {
    return `${model.model} · لوكل`;
  }
  return `${model.model} · API`;
}

function showModelPlace() {
  const chosenOption = modelSelect.selectedOptions[0];
  if (!chosenOption) {
    modelNote.textContent = "ما لقيت موديلات. نزّل موديل في Ollama أو أضف موديل API في ملف .env";
    return;
  }
  const where = chosenOption.dataset.where;
  modelSelect.dataset.where = where;
  if (where === "local") {
    modelNote.textContent = "الموديل لوكل، والمحادثة ما تطلع من جهازك إلا للأدوات اللي تربطها (MCP).";
  } else {
    modelNote.textContent = "رسالتك وسجل هذي المحادثة يروحون لخدمة API برا جهازك.";
  }
}

export async function loadModelMenu() {
  const response = await fetch("/api/models");
  const models = await response.json();
  modelSelect.innerHTML = "";
  for (const model of models) {
    const option = document.createElement("option");
    option.value = model.id;
    option.textContent = describeModel(model);
    option.dataset.where = model.where;
    modelSelect.append(option);
  }
  showModelPlace();
  modelSelect.addEventListener("change", showModelPlace);
}

export function getChosenModelId() {
  return modelSelect.value;
}
