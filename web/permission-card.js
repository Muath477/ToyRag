import { getMessageList } from "/static/message-view.js";

function addOptionButton(card, option, onAnswer) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = option.kind.startsWith("allow") ? "allow-button" : "reject-button";
  button.textContent = option.name;
  button.addEventListener("click", () => {
    card.querySelector(".permission-options").remove();
    card.querySelector(".permission-result").textContent = `اخترت: ${option.name}`;
    onAnswer(card.dataset.requestId, option.id);
  });
  card.querySelector(".permission-options").append(button);
}

export function showPermissionCard(permission, onAnswer) {
  const card = document.createElement("div");
  card.className = "permission-card";
  card.setAttribute("role", "group");
  card.dataset.requestId = permission.requestId;
  const heading = document.createElement("p");
  heading.className = "permission-title";
  heading.textContent = `الموديل يبي يستخدم أداة: ${permission.title}`;
  const options = document.createElement("div");
  options.className = "permission-options";
  const result = document.createElement("p");
  result.className = "permission-result";
  card.append(heading, options, result);
  for (const option of permission.options) {
    addOptionButton(card, option, onAnswer);
  }
  getMessageList().append(card);
  card.scrollIntoView({ block: "end" });
}

export function closeOpenPermissionCards() {
  for (const options of getMessageList().querySelectorAll(".permission-options")) {
    const card = options.closest(".permission-card");
    card.querySelector(".permission-result").textContent = "انتهى الرد";
    options.remove();
  }
}
