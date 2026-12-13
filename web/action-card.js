import { getMessageList } from "/static/message-view.js";

export function makeLine(text, className) {
  const line = document.createElement("p");
  line.className = className;
  line.dir = "auto";
  line.textContent = text;
  return line;
}

function makeButton(action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = action.primary ? "action-button primary" : "action-button";
  button.textContent = action.label;
  button.addEventListener("click", action.run);
  return button;
}

export function showActionCard(lines, makeActions) {
  const card = document.createElement("div");
  card.className = "action-card";
  const row = document.createElement("div");
  row.className = "action-row";
  row.append(...makeActions(card).map(makeButton));
  card.append(...lines, row);
  getMessageList().append(card);
  card.scrollIntoView({ block: "nearest" });
  return card;
}

export function lockCard(card, text) {
  card.setAttribute("aria-busy", "true");
  card.querySelector(".action-row").replaceChildren(makeLine(text, "action-note"));
}

export function closeCard(card, text) {
  card.removeAttribute("aria-busy");
  card.querySelector(".action-row").replaceChildren(makeLine(text, "action-note"));
}
