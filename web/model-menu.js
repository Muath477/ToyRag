import { makeIcon } from "/static/icon.js";

const modelButton = document.getElementById("model-button");
const modelName = document.getElementById("model-name");
const modelPanel = document.getElementById("model-panel");
const modelOptions = document.getElementById("model-options");
const modelNote = document.getElementById("model-note");
const setupLink = document.getElementById("model-setup-link");
const MODEL_GROUPS = [
  { where: "local", title: "على جهازك" },
  { where: "api", title: "عن طريق API" },
];
let chosenModel = null;

function providerName(model) {
  return model.provider.replace(/^(toyrag|custom)_/, "");
}

function showModelNote() {
  setupLink.hidden = chosenModel !== null;
  if (!chosenModel) {
    modelNote.textContent = "ما فيه موديل للحين.";
    return;
  }
  if (chosenModel.where === "local") {
    modelNote.textContent = "لوكل: رسالتك ما تطلع من جهازك إلا للأدوات اللي تربطها.";
  } else {
    modelNote.textContent = `API: رسالتك وسجل المحادثة يروحون لـ ${providerName(chosenModel)}.`;
  }
}

function chooseModel(model) {
  chosenModel = model;
  modelButton.dataset.where = model ? model.where : "none";
  modelName.textContent = model ? model.model : "اختر موديل";
  if (model) {
    localStorage.setItem("toyrag-model", model.id);
  }
  for (const option of modelOptions.querySelectorAll("[role=option]")) {
    option.setAttribute("aria-selected", String(model !== null && option.dataset.id === model.id));
  }
  showModelNote();
}

function makeOption(model) {
  const option = document.createElement("li");
  option.setAttribute("role", "option");
  option.tabIndex = 0;
  option.dataset.id = model.id;
  const name = document.createElement("span");
  name.dir = "ltr";
  name.textContent = model.model;
  const provider = document.createElement("small");
  provider.textContent = model.heavy ? "ثقيل على جهازك" : providerName(model);
  option.append(name, provider, makeIcon("check"));
  option.addEventListener("click", () => pickModel(model));
  option.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pickModel(model);
    }
  });
  return option;
}

function showModelGroups(models) {
  modelOptions.innerHTML = "";
  for (const group of MODEL_GROUPS) {
    const groupModels = models.filter((model) => model.where === group.where);
    if (groupModels.length === 0) {
      continue;
    }
    const title = document.createElement("li");
    title.className = "model-group";
    title.setAttribute("role", "presentation");
    title.textContent = group.title;
    modelOptions.append(title, ...groupModels.map(makeOption));
  }
}

function setPanelOpen(isOpen) {
  modelPanel.hidden = !isOpen;
  modelButton.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    const selected = modelOptions.querySelector("[aria-selected=true], [role=option]");
    selected?.focus();
  }
}

function pickModel(model) {
  chooseModel(model);
  setPanelOpen(false);
  modelButton.focus();
}

export async function loadModelMenu() {
  const response = await fetch("/api/models");
  const models = response.ok ? await response.json() : [];
  showModelGroups(models);
  const savedId = localStorage.getItem("toyrag-model");
  chooseModel(models.find((model) => model.id === savedId) || models[0] || null);
}

export function getChosenModelId() {
  return chosenModel ? chosenModel.id : "";
}

modelButton.addEventListener("click", () => setPanelOpen(modelPanel.hidden));
document.addEventListener("click", (event) => {
  if (!modelPanel.hidden && !event.target.closest(".model-picker")) {
    setPanelOpen(false);
  }
});
modelPanel.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setPanelOpen(false);
    modelButton.focus();
  }
});
