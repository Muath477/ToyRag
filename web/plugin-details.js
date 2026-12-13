import { openPluginFile } from "/static/file-viewer.js";
import { makePluginHead, makeFileList } from "/static/plugin-parts.js";

const pluginDetail = document.getElementById("plugin-detail");
const SECTIONS = [
  { key: "skills", title: "السكلز", mark: "/" },
  { key: "commands", title: "الأوامر", mark: "/" },
  { key: "agents", title: "الوكلاء", mark: "@" },
];
const NOT_A_PLUGIN = "ما لقيت فيه ملف .claude-plugin/plugin.json ولا سكلز، فما راح يضيف شي للمحادثة.";

function makeItemRow(pluginName, item, mark) {
  const row = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  const name = document.createElement("strong");
  name.dir = "ltr";
  name.textContent = `${mark}${item.name}`;
  const description = document.createElement("span");
  description.textContent = item.description;
  button.append(name, description);
  button.addEventListener("click", () => openPluginFile(pluginName, item.path));
  row.append(button);
  return row;
}

function makeSection(title, rows) {
  const section = document.createElement("section");
  section.className = "item-section";
  const heading = document.createElement("h3");
  heading.textContent = `${title} (${rows.length})`;
  const list = document.createElement("ul");
  list.className = "item-list";
  list.append(...rows);
  section.append(heading, list);
  return section;
}

function makeMcpSection(names) {
  const rows = names.map((name) => {
    const row = document.createElement("li");
    row.className = "mcp-name";
    row.dir = "ltr";
    row.textContent = name;
    return row;
  });
  return makeSection("سيرفرات MCP", rows);
}

function makePartBody(pluginName, part) {
  const body = document.createElement("div");
  body.className = "part-body";
  const about = document.createElement("p");
  about.className = "quiet-text";
  about.textContent = [part.description, part.version && `v${part.version}`].filter(Boolean).join(" · ");
  body.append(about);
  for (const section of SECTIONS) {
    const rows = part[section.key].map((item) => makeItemRow(pluginName, item, section.mark));
    if (rows.length) {
      body.append(makeSection(section.title, rows));
    }
  }
  if (part.mcp.length) {
    body.append(makeMcpSection(part.mcp));
  }
  return body;
}

function makePartTabs(pluginName, parts, partHolder) {
  const tabs = document.createElement("div");
  tabs.className = "part-tabs";
  tabs.setAttribute("aria-label", "أجزاء البلوقن");
  for (const part of parts) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = part.name;
    tab.addEventListener("click", () => {
      tabs.querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed", "false");
      tab.setAttribute("aria-pressed", "true");
      partHolder.replaceChildren(makePartBody(pluginName, part));
    });
    tabs.append(tab);
  }
  return tabs;
}

function makeContent(details) {
  if (details.parts.length === 0 && details.looseSkills.length === 0) {
    const note = document.createElement("p");
    note.className = "not-plugin";
    note.textContent = NOT_A_PLUGIN;
    return [note];
  }
  if (details.parts.length === 0) {
    const part = { description: "", version: "", skills: details.looseSkills, commands: [], agents: [], mcp: [] };
    return [makePartBody(details.name, part)];
  }
  const partHolder = document.createElement("div");
  if (details.parts.length === 1) {
    partHolder.append(makePartBody(details.name, details.parts[0]));
    return [partHolder];
  }
  const tabs = makePartTabs(details.name, details.parts, partHolder);
  tabs.firstChild.click();
  return [tabs, partHolder];
}

export async function showPluginDetail(pluginName, afterDelete) {
  const response = await fetch(`/api/plugins/${encodeURIComponent(pluginName)}`);
  if (!response.ok) {
    pluginDetail.textContent = "ما قدرت أقرأ هذا البلوقن.";
    return;
  }
  const details = await response.json();
  pluginDetail.replaceChildren(makePluginHead(details, afterDelete), ...makeContent(details));
  pluginDetail.append(makeFileList(details, openPluginFile));
}
