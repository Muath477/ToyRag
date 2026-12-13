import { makeIcon } from "./icon.js";

export function readableName(name) {
  const words = name.split(":").pop().replaceAll("-", " ").replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function makeMenuRow(row) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "menu-row";
  button.title = row.description || "";
  const nameText = document.createElement("span");
  nameText.className = "row-name";
  nameText.textContent = row.name;
  const commandText = document.createElement("span");
  commandText.className = "row-command";
  commandText.dir = "ltr";
  commandText.textContent = row.command;
  button.append(makeIcon(row.icon), nameText, commandText);
  button.addEventListener("click", row.onPick);
  item.append(button);
  return item;
}
