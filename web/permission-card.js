import { getMessageList } from "/static/message-view.js";

const OPTION_LABELS = {
  allow_once: "اسمح هالمرة",
  allow_always: "اسمح دايماً",
  reject_once: "ارفض",
  reject_always: "ارفض دايماً",
};

function optionLabel(option) {
  return OPTION_LABELS[option.kind] || option.name;
}

function addOptionButton(card, option, onAnswer) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = option.kind.startsWith("allow") ? "allow-button" : "reject-button";
  button.textContent = optionLabel(option);
  button.addEventListener("click", () => {
    card.querySelector(".permission-options").remove();
    card.querySelector(".permission-result").textContent = `اخترت: ${optionLabel(option)}`;
    onAnswer(card.dataset.requestId, option.id);
  });
  card.querySelector(".permission-options").append(button);
}

function makeToolInput(toolInputText) {
  if (!toolInputText) {
    return [];
  }
  const toolInput = document.createElement("pre");
  toolInput.className = "permission-input";
  toolInput.dir = "ltr";
  toolInput.textContent = toolInputText;
  return [toolInput];
}

function makeHeading(toolTitle) {
  const heading = document.createElement("p");
  heading.className = "permission-title";
  const toolName = document.createElement("code");
  toolName.dir = "ltr";
  toolName.textContent = toolTitle;
  heading.append("الموديل يبي يستخدم ", toolName);
  return heading;
}

export function showPermissionCard(permission, onAnswer) {
  const card = document.createElement("div");
  card.className = "permission-card";
  card.role = "group";
  card.dataset.requestId = permission.requestId;
  const options = document.createElement("div");
  options.className = "permission-options";
  const result = document.createElement("p");
  result.className = "permission-result";
  card.append(makeHeading(permission.title), ...makeToolInput(permission.input), options, result);
  for (const option of permission.options) {
    addOptionButton(card, option, onAnswer);
  }
  getMessageList().append(card);
  card.scrollIntoView({ block: "end" });
}

export function closeOpenPermissionCards() {
  for (const options of getMessageList().querySelectorAll(".permission-options")) {
    const card = options.closest(".permission-card");
    card.querySelector(".permission-result").textContent = "انتهى الرد قبل ما تختار.";
    options.remove();
  }
}
