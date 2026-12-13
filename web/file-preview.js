import { makeIcon } from "/static/icon.js";
import { showMarkdown } from "/static/markdown-view.js";

const CANT_SHOW = "ما أقدر أعرض هذا الملف، غالبا مو ملف نص أو كبير مرة.";

async function readFile(pluginName, filePath) {
  const fileAddress = `/api/plugins/${encodeURIComponent(pluginName)}/file`;
  const response = await fetch(`${fileAddress}?path=${encodeURIComponent(filePath)}`);
  return response.ok ? (await response.json()).content : null;
}

function makeViewSwitch(onChoose) {
  const group = document.createElement("div");
  group.className = "view-switch";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "طريقة العرض");
  for (const [mode, label] of [["read", "اعرضه مرتب"], ["code", "اعرض النص الخام"]]) {
    const button = document.createElement("button");
    button.type = "button";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(mode === "read"));
    button.append(makeIcon(mode === "read" ? "eye" : "code"));
    button.addEventListener("click", () => onChoose(mode, group, button));
    group.append(button);
  }
  return group;
}

function showReadable(body, content) {
  const parts = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const text = document.createElement("div");
  showMarkdown(text, parts ? parts[2] : content);
  if (parts) {
    const facts = document.createElement("pre");
    facts.className = "front-facts";
    facts.dir = "auto";
    facts.textContent = parts[1];
    body.append(facts);
  }
  body.className = "preview-body markdown-body";
  body.append(...text.childNodes);
}

function tidyJson(content) {
  try {
    return JSON.stringify(JSON.parse(content), null, 2);
  } catch {
    return content;
  }
}

function showContent(body, content, mode) {
  body.replaceChildren();
  if (mode === "read") {
    showReadable(body, content);
    return;
  }
  const code = document.createElement("pre");
  code.dir = "auto";
  code.textContent = tidyJson(content);
  body.className = "preview-body";
  body.append(code);
}

function makePreviewHead(filePath, switcher) {
  const head = document.createElement("div");
  head.className = "preview-head";
  const title = document.createElement("span");
  title.dir = "ltr";
  title.textContent = filePath;
  head.append(title);
  if (switcher) {
    head.append(switcher);
  }
  return head;
}

export async function fillPreview(pane, pluginName, filePath) {
  let content = "";
  const body = document.createElement("div");
  body.className = "preview-body";
  body.textContent = "جاري القراءة...";
  const isMarkdown = filePath.toLowerCase().endsWith(".md");
  const switcher = isMarkdown && makeViewSwitch((mode, group, button) => {
    group.querySelector("[aria-pressed=true]").setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    showContent(body, content, mode);
  });
  pane.replaceChildren(makePreviewHead(filePath, switcher), body);
  content = await readFile(pluginName, filePath);
  if (content === null) {
    body.textContent = CANT_SHOW;
    return;
  }
  showContent(body, content, isMarkdown ? "read" : "code");
}
