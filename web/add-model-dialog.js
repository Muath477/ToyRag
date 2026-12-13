import { loadApiModels, sendJson } from "/static/api-models.js";
import { makeIcon } from "/static/icon.js";
import { explainCount, providerGroups } from "/static/provider-groups.js";
import { makeSearchPicker, openPicker, setPickerGroups } from "/static/search-picker.js";

const dialog = document.getElementById("add-model-dialog");
const form = document.getElementById("add-model-form");
const keyInput = document.getElementById("add-key");
const fetchButton = document.getElementById("fetch-models");
const addButton = document.getElementById("add-confirm");
const statusLine = document.getElementById("add-status");
const choice = { provider: null, model: null, providers: [] };

const providerPicker = makeSearchPicker(document.getElementById("provider-picker"), {
  label: "اختر المزود",
  placeholder: "دوّر على المزود",
  onPick: pickProvider,
});

const modelPicker = makeSearchPicker(document.getElementById("model-picker"), {
  label: "اختر الموديل",
  placeholder: "دوّر على الموديل أو اكتب اسمه",
  allowCustom: true,
  onPick: pickModel,
});

function pickProvider(item) {
  choice.provider = item.provider;
  choice.model = null;
  addButton.disabled = true;
  keyInput.value = "";
  keyInput.placeholder = item.provider.saved ? "اتركه فاضي عشان يبقى المفتاح المحفوظ" : "الصق المفتاح هنا";
  form.dataset.step = "key";
  setPickerGroups(modelPicker, [], "اضغط «جيب الموديلات» أو اكتب اسم الموديل بنفسك.");
  if (item.provider.saved || item.provider.id === "openrouter") {
    fetchModels();
  } else {
    keyInput.focus();
  }
}

function pickModel(item) {
  choice.model = item.id;
  addButton.disabled = false;
  statusLine.textContent = `اخترت ${item.id}`;
}

async function fetchModels() {
  statusLine.textContent = `أجيب موديلات ${choice.provider.label}...`;
  fetchButton.disabled = true;
  const body = { key: keyInput.value.trim() };
  const { answer, problem } = await sendJson(`/api/providers/${choice.provider.id}/catalog`, "POST", body);
  fetchButton.disabled = false;
  const icon = choice.provider.icon;
  const models = (answer || []).map((model) => ({ id: model.id, name: model.name, icon: icon, hint: model.name === model.id ? "" : model.id }));
  setPickerGroups(modelPicker, [{ title: "", items: models }], "ما لقيت موديل بهالاسم. اكتب اسمه كامل عشان تستخدمه.");
  statusLine.textContent = problem || explainCount(models.length);
  openPicker(modelPicker, true);
}

async function addModel(event) {
  event.preventDefault();
  if (!choice.provider || !choice.model) {
    return;
  }
  const body = { key: keyInput.value.trim(), model: choice.model };
  const { problem } = await sendJson(`/api/providers/${choice.provider.id}/models`, "POST", body);
  if (problem) {
    statusLine.textContent = `ما انضاف: ${problem}`;
    return;
  }
  dialog.close();
  await loadApiModels();
}

function showAllProviders() {
  form.dataset.step = "provider";
  addButton.disabled = true;
  setPickerGroups(providerPicker, providerGroups(choice.providers, true), "ما لقيت مزود بهالاسم.");
  openPicker(providerPicker, true);
}

async function openDialog() {
  choice.providers = await loadApiModels();
  choice.provider = null;
  choice.model = null;
  form.dataset.step = "provider";
  addButton.disabled = true;
  statusLine.textContent = "";
  setPickerGroups(providerPicker, providerGroups(choice.providers, false), "ما لقيت مزود بهالاسم.");
  setPickerGroups(modelPicker, [], "");
  dialog.showModal();
}

document.getElementById("add-model-button").addEventListener("click", openDialog);
document.getElementById("add-cancel").addEventListener("click", () => dialog.close());
document.getElementById("add-close").append(makeIcon("close"));
document.getElementById("add-close").addEventListener("click", () => dialog.close());
document.getElementById("show-all-providers").addEventListener("click", showAllProviders);
fetchButton.addEventListener("click", fetchModels);
keyInput.addEventListener("change", () => {
  if (choice.provider && keyInput.value.trim() !== "") {
    fetchModels();
  }
});
form.addEventListener("submit", addModel);
