const apiModels = document.getElementById("api-models");

export async function sendJson(address, method, body) {
  const headers = { "Content-Type": "application/json" };
  const sent = body === null ? null : JSON.stringify(body);
  const response = await fetch(address, { method: method, headers: headers, body: sent }).catch(() => null);
  const answer = response ? await response.json().catch(() => ({})) : {};
  if (!response || !response.ok) {
    return { problem: answer.detail || "Toyrag ما رد." };
  }
  return { answer: answer };
}

function makeModelChip(provider, model) {
  const chip = document.createElement("li");
  chip.className = "model-chip";
  const name = document.createElement("span");
  name.dir = "ltr";
  name.textContent = model;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "chip-remove";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `شيل ${model}`);
  remove.addEventListener("click", async () => {
    await sendJson(`/api/providers/${provider.id}/models/${encodeURIComponent(model)}`, "DELETE", null);
    await loadApiModels();
  });
  chip.append(name, remove);
  return chip;
}

function makeDeleteKeyButton(provider) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet-button danger-button";
  button.textContent = "احذف المفتاح";
  button.addEventListener("click", async () => {
    if (button.dataset.sure !== "yes") {
      button.dataset.sure = "yes";
      button.textContent = "متأكد؟ اضغط مرة ثانية";
      return;
    }
    await sendJson(`/api/providers/${provider.id}`, "DELETE", null);
    await loadApiModels();
  });
  return button;
}

function makeProviderTitle(provider) {
  const title = document.createElement("h3");
  const icon = document.createElement("img");
  icon.className = "provider-icon";
  icon.src = provider.icon;
  icon.alt = "";
  title.append(icon, provider.label);
  return title;
}

function makeProviderRow(provider) {
  const row = document.createElement("article");
  row.className = "api-provider";
  const head = document.createElement("div");
  head.className = "api-provider-head";
  const title = makeProviderTitle(provider);
  const keyState = document.createElement("span");
  keyState.className = "key-state";
  const keyEnd = document.createElement("span");
  keyEnd.dir = "ltr";
  keyEnd.textContent = `••••${provider.keyEnd}`;
  keyState.append("المفتاح ينتهي بـ ", keyEnd);
  head.append(title, keyState, makeDeleteKeyButton(provider));
  const chips = document.createElement("ul");
  chips.className = "model-chips";
  provider.models.forEach((model) => chips.append(makeModelChip(provider, model)));
  row.append(head, chips);
  return row;
}

function showEmptyState() {
  const empty = document.createElement("p");
  empty.className = "api-empty";
  empty.textContent = "ما أضفت موديلات API للحين. اضغط «أضف موديل» واختر الشركة.";
  apiModels.append(empty);
}

export async function loadApiModels() {
  const { answer } = await sendJson("/api/providers", "GET", null);
  const providers = answer || [];
  apiModels.innerHTML = "";
  const saved = providers.filter((provider) => provider.saved);
  saved.forEach((provider) => apiModels.append(makeProviderRow(provider)));
  if (saved.length === 0) {
    showEmptyState();
  }
  return providers;
}
