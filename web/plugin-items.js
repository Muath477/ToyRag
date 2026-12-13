import { makeIcon } from "/static/icon.js";

const HINTS = {
  skills: "اكتب / في المحادثة وبتطلع لك هذي السكلز تختار منها.",
  commands: "اكتب / في المحادثة وبتطلع لك هذي الأوامر.",
  agents: "اكتب @ في المحادثة واختر الوكيل اللي تبيه يشتغل معك.",
  mcp: "هذي سيرفرات MCP اللي يجيبها البلوقن معه.",
};

function makeItemTile(iconName) {
  const tile = document.createElement("span");
  tile.className = "item-tile";
  tile.append(makeIcon(iconName));
  return tile;
}

function makeItemText(item, mark) {
  const text = document.createElement("span");
  text.className = "item-text";
  const name = document.createElement("strong");
  name.dir = "ltr";
  name.textContent = `${mark}${item.name}`;
  const description = document.createElement("span");
  description.dir = "auto";
  description.textContent = item.description || "بدون وصف";
  text.append(name, description);
  return text;
}

function makeItemRow(item, section, openFile) {
  const row = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.append(makeItemTile(section.icon), makeItemText(item, section.mark));
  if (item.path) {
    button.addEventListener("click", () => openFile(item.path));
  } else {
    button.disabled = true;
  }
  row.append(button);
  return row;
}

export function makeItemList(items, section, openFile) {
  const hint = document.createElement("p");
  hint.className = "items-hint";
  hint.textContent = HINTS[section.key];
  const list = document.createElement("ul");
  list.className = "item-list";
  list.append(...items.map((item) => makeItemRow(item, section, openFile)));
  return [hint, list];
}
