import { makeBackButton, makePluginHead } from "/static/plugin-head.js";
import { makeFilesView } from "/static/plugin-files.js";
import { makePluginFooter } from "/static/plugin-footer.js";
import { makeItemList } from "/static/plugin-items.js";
import { makeOverview } from "/static/plugin-overview.js";
import { makeTabs } from "/static/plugin-tabs.js";

const pluginDetail = document.getElementById("plugin-detail");
const SECTIONS = [
  { key: "skills", title: "السكلز", mark: "/", icon: "plugin" },
  { key: "commands", title: "الأوامر", mark: "/", icon: "chat" },
  { key: "mcp", title: "الموصلات", mark: "", icon: "server" },
  { key: "agents", title: "الوكلاء", mark: "@", icon: "agent" },
];
const NOT_A_PLUGIN = "ما لقيت فيه ملف .claude-plugin/plugin.json ولا سكلز، فما راح يضيف شي للمحادثة.";

function sectionItems(details, part, section) {
  const items = part[section.key];
  if (section.key !== "mcp") {
    return items;
  }
  const mcpFile = details.files.find((path) => path.endsWith(".mcp.json"));
  return items.map((name) => ({ name, description: "سيرفر MCP يشتغل مع البلوقن", path: mcpFile }));
}

function makePartTabs(details, part) {
  let tabs = null;
  const openFile = (filePath) => tabs.openTab("files", filePath);
  const list = [
    { key: "overview", label: "نظرة عامة", makeBody: () => makeOverview(part) },
    { key: "files", label: "الملفات", count: details.files.length, makeBody: (path) => makeFilesView(details, path) },
  ];
  for (const section of SECTIONS) {
    const items = sectionItems(details, part, section);
    if (items.length) {
      list.push({ key: section.key, label: section.title, count: items.length, makeBody: () => makeItemList(items, section, openFile) });
    }
  }
  tabs = makeTabs(list);
  return tabs;
}

function makePartView(details, part) {
  const view = document.createElement("div");
  view.className = "part-view";
  view.append(makePluginHead(details, part), makePartTabs(details, part));
  return view;
}

function makePartChips(details, viewHolder) {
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
      viewHolder.replaceChildren(makePartView(details, part));
    });
    chips.append(chip);
  }
  return chips;
}

function looseSkillsPart(details) {
  const empty = { description: "", version: "", author: "", keywords: [], commands: [], agents: [], mcp: [] };
  return { ...empty, name: details.name, skills: details.looseSkills };
}

function makeContent(details) {
  if (details.parts.length < 2) {
    const part = details.parts[0] || looseSkillsPart(details);
    const view = makePartView(details, part);
    if (details.parts.length === 0 && details.looseSkills.length === 0) {
      const note = document.createElement("p");
      note.className = "not-plugin";
      note.textContent = NOT_A_PLUGIN;
      return [note, view];
    }
    return [view];
  }
  const viewHolder = document.createElement("div");
  const chips = makePartChips(details, viewHolder);
  chips.firstChild.click();
  return [chips, viewHolder];
}

export async function showPluginDetail(pluginName, actions) {
  const response = await fetch(`/api/plugins/${encodeURIComponent(pluginName)}`);
  const back = makeBackButton(actions.onBack);
  if (!response.ok) {
    pluginDetail.replaceChildren(back, "ما قدرت أقرأ هذا البلوقن.");
    return;
  }
  const details = await response.json();
  const footer = makePluginFooter(details, actions.afterDelete);
  pluginDetail.replaceChildren(back, ...makeContent(details), footer);
  back.focus();
}
