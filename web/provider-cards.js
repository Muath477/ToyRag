const providerList = document.getElementById("provider-list");

function makeField(labelText, input) {
  const label = document.createElement("label");
  label.className = "field";
  const caption = document.createElement("span");
  caption.textContent = labelText;
  label.append(caption, input);
  return label;
}

function makeInput(type, value, placeholder) {
  const input = document.createElement("input");
  input.type = type;
  input.dir = "ltr";
  input.value = value;
  input.placeholder = placeholder;
  input.autocomplete = "off";
  return input;
}

async function sendProvider(provider, method, body) {
  const headers = { "Content-Type": "application/json" };
  const address = `/api/providers/${provider.id}`;
  const response = await fetch(address, { method: method, headers: headers, body: body });
  const answer = await response.json().catch(() => ({ detail: "Toyrag ما رد." }));
  return response.ok ? "" : answer.detail;
}

function makeDeleteButton(provider, statusLine) {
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
    statusLine.textContent = (await sendProvider(provider, "DELETE", null)) || "حذفته.";
    await loadProviders();
  });
  return button;
}

function makeCardHead(provider) {
  const head = document.createElement("div");
  head.className = "provider-head";
  const title = document.createElement("h3");
  title.textContent = provider.label;
  const state = document.createElement("span");
  state.className = provider.saved ? "key-state saved" : "key-state";
  state.textContent = provider.saved ? `محفوظ ••••${provider.keyEnd}` : "ما فيه مفتاح";
  head.append(title, state);
  return head;
}

function makeActions(provider, statusLine) {
  const actions = document.createElement("div");
  actions.className = "provider-actions";
  const saveButton = document.createElement("button");
  saveButton.className = "block-button";
  saveButton.textContent = "احفظ";
  actions.append(saveButton);
  if (provider.saved) {
    actions.append(makeDeleteButton(provider, statusLine));
  }
  return actions;
}

function makeProviderCard(provider) {
  const card = document.createElement("form");
  card.className = "provider-card";
  const keyPlaceholder = provider.saved ? "اتركه فاضي عشان يبقى المفتاح القديم" : "الصق المفتاح هنا";
  const keyInput = makeInput("password", "", keyPlaceholder);
  const modelsInput = makeInput("text", provider.models.join(", "), provider.example || "model-name");
  const statusLine = document.createElement("p");
  statusLine.className = "quiet-text";
  statusLine.setAttribute("role", "status");
  card.append(makeCardHead(provider), makeField("المفتاح", keyInput));
  card.append(makeField("أسماء الموديلات، افصل بينها بفاصلة", modelsInput));
  card.append(makeActions(provider, statusLine), statusLine);
  card.addEventListener("submit", (event) => saveProvider(event, provider, keyInput, modelsInput, statusLine));
  return card;
}

async function saveProvider(event, provider, keyInput, modelsInput, statusLine) {
  event.preventDefault();
  const body = JSON.stringify({ key: keyInput.value.trim(), models: modelsInput.value });
  const problem = await sendProvider(provider, "PUT", body);
  if (problem) {
    statusLine.textContent = `ما انحفظ: ${problem}`;
    return;
  }
  await loadProviders();
  const savedCard = providerList.querySelector(`[data-provider="${provider.id}"] [role=status]`);
  savedCard.textContent = "انحفظ. تلقى موديلاته في المحادثة تحت «عن طريق API».";
}

export async function loadProviders() {
  const response = await fetch("/api/providers");
  const providers = response.ok ? await response.json() : [];
  providerList.innerHTML = "";
  for (const provider of providers) {
    const card = makeProviderCard(provider);
    card.dataset.provider = provider.id;
    providerList.append(card);
  }
}
