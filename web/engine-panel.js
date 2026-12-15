const engineChoices = document.getElementById("engine-choices");
const engineStatus = document.getElementById("engine-status");
const ramInput = document.getElementById("device-ram");

const engineNames = { goose: "goose", hermes: "Hermes" };
const engineNotes = {
  goose: "الأخف. يمشي مع الموديلات الصغيرة على جهازك بذاكرة 16K.",
  hermes: "أقوى بالأدوات والمهارات، بس يحتاج موديل يقرأ 64K على الأقل.",
};
let currentState = null;

function hermesFitText(ramGigabytes) {
  if (ramGigabytes < 16) {
    return "على جهازك: ثقيل مع موديل لوكل. استخدمه مع موديل API، أو خلك على goose.";
  }
  if (ramGigabytes < 32) {
    return "على جهازك: يمشي مع موديل لوكل صغير زي qwen2.5:3b بس أبطأ من goose، ومع موديل API أسرع.";
  }
  return "على جهازك: يمشي مع موديل لوكل متوسط، ومع موديل API أسرع.";
}

function engineNote(engine) {
  if (!currentState.installed[engine]) {
    return "مو مثبّت هنا. شغّل Toyrag من Docker عشان ينزل معه.";
  }
  return engineNotes[engine];
}

function engineButton(engine) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "engine-option";
  button.setAttribute("role", "radio");
  button.setAttribute("aria-checked", String(currentState.engine === engine));
  const name = document.createElement("strong");
  name.textContent = engineNames[engine];
  const note = document.createElement("span");
  note.textContent = engineNote(engine);
  button.append(name, note);
  if (engine === "hermes") {
    const fit = document.createElement("span");
    fit.textContent = hermesFitText(Number(ramInput.value) || 16);
    button.append(fit);
  }
  button.addEventListener("click", () => chooseEngine(engine));
  return button;
}

function showEngines() {
  engineChoices.replaceChildren(...Object.keys(engineNames).map(engineButton));
  engineStatus.textContent = `المحرّك الحالي: ${engineNames[currentState.engine]}. التغيير يبدأ من رسالتك الجاية.`;
}

async function chooseEngine(engine) {
  const response = await fetch("/api/engine", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ engine }),
  });
  if (!response.ok) {
    engineStatus.textContent = "ما قدرت أغيّر المحرّك، جرّب مرة ثانية.";
    return;
  }
  currentState = await response.json();
  showEngines();
}

export async function loadEnginePanel() {
  const response = await fetch("/api/engine");
  if (!response.ok) {
    engineStatus.textContent = "ما قدرت أقرأ المحرّك الحالي.";
    return;
  }
  currentState = await response.json();
  showEngines();
  ramInput.addEventListener("input", showEngines);
}
