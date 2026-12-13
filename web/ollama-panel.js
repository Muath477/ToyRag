import { pullModel } from "/static/model-pull.js";
import { showCatalog } from "/static/model-catalog.js";

const ollamaStatus = document.getElementById("ollama-status");
const localModels = document.getElementById("local-models");
const suggestedModels = document.getElementById("suggested-models");
const pullForm = document.getElementById("pull-form");
const pullName = document.getElementById("pull-name");

function makeLocalModel(model) {
  const item = document.createElement("li");
  const name = document.createElement("span");
  name.dir = "ltr";
  name.textContent = model.name;
  item.append(name);
  if (!model.fits) {
    item.classList.add("too-big");
    item.append(" · ثقيل على جهازك");
  }
  return item;
}

function makeSuggestion(model, installedNames) {
  const item = document.createElement("li");
  const name = document.createElement("code");
  name.dir = "ltr";
  name.textContent = model.name;
  const use = document.createElement("span");
  use.textContent = model.use;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet-button";
  button.textContent = installedNames.includes(model.name) ? "عندك" : "نزّله";
  button.disabled = installedNames.includes(model.name);
  button.addEventListener("click", () => pullModel(model.name, loadOllamaPanel));
  item.append(name, use, button);
  return item;
}

function showStatus(state) {
  if (!state.running) {
    ollamaStatus.textContent = "Ollama مو شغال. شغّل Toyrag بـ docker compose up وارجع لهالصفحة.";
  } else if (state.models.length) {
    ollamaStatus.textContent = "Ollama شغال. هذي الموديلات اللي عندك:";
  } else {
    ollamaStatus.textContent = "Ollama شغال، بس ما نزّلت أي موديل للحين. ابدأ بواحد من تحت.";
  }
}

export async function loadOllamaPanel() {
  const response = await fetch("/api/ollama");
  const state = response.ok ? await response.json() : { running: false, models: [], suggested: [] };
  showStatus(state);
  const installedNames = state.models.map((model) => model.name);
  localModels.replaceChildren(...state.models.map(makeLocalModel));
  suggestedModels.replaceChildren(...state.suggested.map((model) => makeSuggestion(model, installedNames)));
  await showCatalog(installedNames, loadOllamaPanel);
}

pullForm.addEventListener("submit", (event) => {
  event.preventDefault();
  pullModel(pullName.value.trim(), loadOllamaPanel);
});
