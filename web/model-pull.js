const pullProgress = document.getElementById("pull-progress");
const pullStatus = document.getElementById("pull-status");

function showPullLine(line) {
  const progress = JSON.parse(line);
  if (progress.error) {
    pullStatus.textContent = `ما نزل: ${progress.error}`;
    return;
  }
  pullStatus.textContent = progress.status;
  if (progress.total) {
    pullProgress.hidden = false;
    pullProgress.value = Math.round(((progress.completed || 0) / progress.total) * 100);
  }
}

async function readPullLines(response) {
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let waitingText = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      return;
    }
    const lines = (waitingText + value).split("\n");
    waitingText = lines.pop();
    lines.filter((line) => line.trim()).forEach(showPullLine);
  }
}

async function readRefusal(response) {
  const answer = await response.json().catch(() => ({}));
  return answer.detail || "اسم الموديل غلط.";
}

export async function pullModel(modelName, whenDone) {
  const buttons = document.querySelectorAll("#local-panel button");
  buttons.forEach((button) => { button.disabled = true; });
  pullStatus.textContent = `أبدأ تنزيل ${modelName}...`;
  const headers = { "Content-Type": "application/json" };
  const body = JSON.stringify({ name: modelName });
  const response = await fetch("/api/ollama/pull", { method: "POST", headers: headers, body: body });
  if (response.ok) {
    await readPullLines(response);
  } else {
    pullStatus.textContent = await readRefusal(response);
  }
  buttons.forEach((button) => { button.disabled = false; });
  pullProgress.hidden = true;
  await whenDone();
}
