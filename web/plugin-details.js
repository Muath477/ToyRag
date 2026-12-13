import { openPluginFile } from "/static/file-viewer.js";
import { makeIcon } from "/static/icon.js";
import { readableName } from "/static/menu-row.js";
import { makePluginHead, makeFileList } from "/static/plugin-parts.js";
import { makeOverview } from "/static/plugin-overview.js";
import { makeTabs } from "/static/plugin-tabs.js";

const pluginDetail = document.getElementById("plugin-detail");
const SECTIONS = [
  { key: "skills", title: "السكلز", mark: "/", icon: "plugin" },
  { key: "commands", title: "الأوامر", mark: "/", icon: "chat" },
  { key: "agents", title: "الوكلاء", mark: "@", icon: "agent" },
];
const NOT_A_PLUGIN = "ما لقيت فيه ملف .claude-plugin/plugin.json ولا سكلز، فما راح يضيف شي للمحادثة.";

function makeItemRow(pluginName, item, section) {
  const row = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  const name = document.createElement("strong");
  name.textContent = readableName(item.name);
  const command = document.createElement("code");
  command.dir = "ltr";
  command.textContent = `${section.mark}${item.name}`;
  const description = document.createElement("span");
  description.dir = "auto";
  description.textContent = item.description;
  button.append(makeIcon(section.icon), name, command, description);
  button.addEventListener("click", () => openPluginFile(pluginName, item.path));
  row.append(button);
  return row;
}

function makeItemList(pluginName, items, section) {
  const list = document.createElement("ul");
  list.className = "item-list";
  list.append(...items.map((item) => makeItemRow(pluginName, item, section)));
  return [list];
}

function makePartTabs(details, part) {
  const tabs = [{ label: "نظرة عامة", makeBody: () => makeOverview(part) }];
  for (const section of SECTIONS) {
    const items = part[section.key];
    if (items.length) {
      tabs.push({ label: section.title, count: items.length, makeBody: () => makeItemList(details.name, items, section) });
    }
  }
  tabs.push({ label: "الملفات", count: details.files.length, makeBody: () => makeFileList(details, openPluginFile) });
  return makeTabs(tabs);
}

function makePartView(details, part, afterDelete) {
  const view = document.createElement("div");
  view.className = "part-view";
  view.append(makePluginHead(details, part, afterDelete), makePartTabs(details, part));
  return view;
}

function makePartChips(details, viewHolder, afterDelete) {
  const chips = document.createElement("div");
  chips.className = "part-tabs";
  chips.setAttribute("aria-label", "أجزاء البلوقن");
  for (const part of details.parts) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.dir = "ltr";
    chip.textContent = part.name;
    chip.addEventListener("click", () => {
      chips.querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed", "false");
      chip.setAttribute("aria-pressed", "true");
      viewHolder.replaceChildren(makePartView(details, part, afterDelete));
    });
    chips.append(chip);
  }
  return chips;
}

function looseSkillsPart(details) {
  const empty = { description: "", version: "", author: "", commands: [], agents: [], mcp: [] };
  return { ...empty, name: details.name, skills: details.looseSkills };
}

function makeContent(details, afterDelete) {
  if (details.parts.length === 0 && details.looseSkills.length === 0) {
    const note = document.createElement("p");
    note.className = "not-plugin";
    note.textContent = NOT_A_PLUGIN;
    const view = makePartView(details, looseSkillsPart(details), afterDelete);
    return [note, view];
  }
  if (details.parts.length < 2) {
    const part = details.parts[0] || looseSkillsPart(details);
    return [makePartView(details, part, afterDelete)];
  }
  const viewHolder = document.createElement("div");
  const chips = makePartChips(details, viewHolder, afterDelete);
  chips.firstChild.click();
  return [chips, viewHolder];
}

export async function showPluginDetail(pluginName, afterDelete) {
  const response = await fetch(`/api/plugins/${encodeURIComponent(pluginName)}`);
  if (!response.ok) {
    pluginDetail.textContent = "ما قدرت أقرأ هذا البلوقن.";
    return;
  }
  const details = await response.json();
  pluginDetail.replaceChildren(...makeContent(details, afterDelete));
}
