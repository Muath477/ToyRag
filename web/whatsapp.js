import "/static/sidebar.js";
import { showLogin } from "/static/whatsapp-login.js";
import { loadReport } from "/static/whatsapp-report.js";

const whatsappForm = document.getElementById("whatsapp-form");
const field = (id) => document.getElementById(id);
const saveStatus = field("save-status");
const learnStatus = field("learn-status");
const checkStatus = field("check-status");

function fillHours(select) {
  for (let hour = 0; hour < 24; hour += 1) {
    const option = document.createElement("option");
    option.value = String(hour);
    option.textContent = `${String(hour).padStart(2, "0")}:00`;
    select.append(option);
  }
}

async function fillModels(chosenId) {
  const response = await fetch("/api/models");
  const models = response.ok ? await response.json() : [];
  const select = field("reply-model");
  select.replaceChildren();
  for (const model of models) {
    const option = document.createElement("option");
    option.value = model.id;
    option.textContent = model.where === "local" ? `${model.model} · على جهازك` : `${model.model} · API`;
    select.append(option);
  }
  select.value = chosenId || (models[0] ? models[0].id : "");
}

function showSettings(saved) {
  field("enabled").checked = saved.enabled;
  field("start-hour").value = String(saved.start_hour);
  field("end-hour").value = String(saved.end_hour);
  field("say-automatic").checked = saved.say_it_is_automatic;
  field("automatic-note").value = saved.automatic_note;
  field("instructions").value = saved.instructions;
  field("style-notes").value = saved.style_notes;
}

function showCheck(check) {
  if (check.problem) {
    checkStatus.textContent = `آخر محاولة ما زبطت: ${check.problem}`;
  } else {
    checkStatus.textContent = check.last_check ? "يشيّك على الرسائل كل دقيقة." : "";
  }
}

async function loadState(withForm) {
  const response = await fetch("/api/whatsapp");
  if (!response.ok) {
    return;
  }
  const state = await response.json();
  showLogin(state.login);
  showCheck(state.check);
  if (withForm) {
    showSettings(state.settings);
    await fillModels(state.settings.model);
  }
}

function readForm() {
  return {
    enabled: field("enabled").checked,
    model: field("reply-model").value,
    start_hour: Number(field("start-hour").value),
    end_hour: Number(field("end-hour").value),
    utc_offset_minutes: -new Date().getTimezoneOffset(),
    say_it_is_automatic: field("say-automatic").checked,
    automatic_note: field("automatic-note").value,
    instructions: field("instructions").value,
    style_notes: field("style-notes").value,
  };
}

async function postJson(address, body) {
  const options = { method: "POST", headers: { "Content-Type": "application/json" } };
  const response = await fetch(address, body ? { ...options, body: JSON.stringify(body) } : options);
  return { ok: response.ok, answer: await response.json() };
}

whatsappForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const { ok } = await postJson("/api/whatsapp/settings", readForm());
  saveStatus.textContent = ok ? "حفظت الإعدادات." : "ما قدرت أحفظ، تأكد من الساعات والموديل.";
});

field("learn-button").addEventListener("click", async () => {
  await postJson("/api/whatsapp/settings", readForm());
  learnStatus.textContent = "يقرأ رسائلك ويكتب الوصف، ممكن ياخذ كم دقيقة...";
  const { ok, answer } = await postJson("/api/whatsapp/learn");
  learnStatus.textContent = ok ? `تعلّم من ${answer.style_examples.length} مثال.` : answer.detail;
  if (ok) {
    field("style-notes").value = answer.style_notes;
  }
});

fillHours(field("start-hour"));
fillHours(field("end-hour"));
loadState(true);
loadReport();
setInterval(() => loadState(false), 5000);
setInterval(loadReport, 30000);
