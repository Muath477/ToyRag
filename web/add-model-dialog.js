import { loadApiModels, sendJson } from "/static/api-models.js";
import { makeSearchPicker, openPicker, setPickerGroups } from "/static/search-picker.js";

const dialog = document.getElementById("add-model-dialog");
const form = document.getElementById("add-model-form");
const keyInput = document.getElementById("add-key");
const fetchButton = document.getElementById("fetch-models");
const addButton = document.getElementById("add-confirm");
const statusLine = document.getElementById("add-status");
const choice = { provider: null, model: null };

const providerPicker = makeSearchPicker(document.getElementById("provider-picker"), {
  label: "اختر الشركة",
  placeholder: "دوّر على الشركة",
  onPick: pickProvider,
});

const modelPicker = makeSearchPicker(document.getElementById("model-picker"), {
  label: "اختر الموديل",
  placeholder: "دوّر على الموديل أو اكتب اسمه",
  allowCustom: true,
  onPick: pickModel,
});

function providerGroups(providers) {
  const asItem = (provider) => ({
    id: provider.id,
    name: provider.label,
    icon: provider.icon,
    hint: provider.saved ? "المفتاح محفوظ" : "",
    provider: provider,
  });
  return [
    { title: "الأشهر", items: providers.filter((provider) => provider.popular).map(asItem) },
    { title: "الباقي", items: providers.filter((provider) => !provider.popular).map(asItem) },
  ];
}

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

function explainCount(count) {
  if (count === 0) {
    return "الشركة ما أعطت قائمة. اكتب اسم الموديل بنفسك.";
  }
  return `لقيت ${count} موديل. اختر واحد.`;
}

async function fetchModels() {
  statusLine.textContent = `أجيب موديلات ${choice.provider.label}...`;
  fetchButton.disabled = true;
  const body = { key: keyInput.value.trim() };
  const { answer, problem } = await sendJson(`/api/providers/${choice.provider.id}/catalog`, "POST", body);
  fetchButton.disabled = false;
  const models = (answer || []).map((model) => ({ id: model.id, name: model.name, hint: model.name === model.id ? "" : model.id }));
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

async function openDialog() {
  const providers = await loadApiModels();
  choice.provider = null;
  choice.model = null;
  form.dataset.step = "provider";
  addButton.disabled = true;
  statusLine.textContent = "";
  setPickerGroups(providerPicker, providerGroups(providers), "ما لقيت شركة بهالاسم.");
  dialog.showModal();
  openPicker(providerPicker, true);
}

document.getElementById("add-model-button").addEventListener("click", openDialog);
document.getElementById("add-cancel").addEventListener("click", () => dialog.close());
fetchButton.addEventListener("click", fetchModels);
keyInput.addEventListener("change", () => {
  if (choice.provider && keyInput.value.trim() !== "") {
    fetchModels();
  }
});
form.addEventListener("submit", addModel);
