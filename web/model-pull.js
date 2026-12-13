const pullBox = document.getElementById("pull-box");
const pullProgress = document.getElementById("pull-progress");
const pullStatus = document.getElementById("pull-status");

export function showPullNote(text) {
  pullBox.hidden = false;
  pullStatus.textContent = text;
}

function describeStep(progress, modelName) {
  if (progress.status === "success") {
    return `نزل ${modelName}، وتقدر تختاره من قائمة الموديلات في المحادثة.`;
  }
  if (progress.total) {
    const percent = Math.round(((progress.completed || 0) / progress.total) * 100);
    pullProgress.hidden = false;
    pullProgress.value = percent;
    return `أنزّل ${modelName}: ${percent}٪`;
  }
  if (progress.status.startsWith("verifying") || progress.status.startsWith("writing")) {
    return `أتأكد من ملف ${modelName} وأحفظه...`;
  }
  return `أجهّز تنزيل ${modelName}...`;
}

function showPullLine(line, modelName) {
  const progress = JSON.parse(line);
  if (progress.error) {
    showPullNote(`ما نزل ${modelName}: ${progress.error}`);
    return;
  }
  showPullNote(describeStep(progress, modelName));
}

async function readPullLines(response, modelName) {
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let waitingText = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      return;
    }
    const lines = (waitingText + value).split("\n");
    waitingText = lines.pop();
    lines.filter((line) => line.trim()).forEach((line) => showPullLine(line, modelName));
  }
}

async function readRefusal(response) {
  const answer = await response.json().catch(() => ({}));
  return answer.detail || "اسم الموديل غلط.";
}

export async function pullModel(modelName, whenDone) {
  const buttons = document.querySelectorAll("#local-panel button");
  buttons.forEach((button) => { button.disabled = true; });
  showPullNote(`أبدأ تنزيل ${modelName}...`);
  const headers = { "Content-Type": "application/json" };
  const body = JSON.stringify({ name: modelName });
  const response = await fetch("/api/ollama/pull", { method: "POST", headers: headers, body: body });
  if (response.ok) {
    await readPullLines(response, modelName);
  } else {
    showPullNote(await readRefusal(response));
  }
  buttons.forEach((button) => { button.disabled = false; });
  pullProgress.hidden = true;
  await whenDone();
}
