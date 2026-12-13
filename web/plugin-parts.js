import { makeIcon } from "/static/icon.js";

function describeMeta(details, part) {
  const pieces = [
    part.author && `من ${part.author}`,
    part.version && `v${part.version}`,
    `${part.skills.length} سكل`,
    `${part.agents.length} وكيل`,
    `${details.files.length} ملف`,
  ];
  return pieces.filter(Boolean);
}

function makeMeta(details, part) {
  const meta = document.createElement("p");
  meta.className = "quiet-text";
  for (const piece of describeMeta(details, part)) {
    const text = document.createElement("bdi");
    text.textContent = piece;
    meta.append(meta.childElementCount ? " · " : "", text);
  }
  return meta;
}

function makeDeleteButton(details, afterDelete) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet-button danger-button";
  button.textContent = "احذف البلوقن";
  button.addEventListener("click", async () => {
    if (button.dataset.sure !== "yes") {
      button.dataset.sure = "yes";
      button.textContent = "متأكد؟ اضغط مرة ثانية";
      return;
    }
    await fetch(`/api/plugins/${encodeURIComponent(details.name)}`, { method: "DELETE" });
    button.closest("section").textContent = `حذفت ${details.name}.`;
    await afterDelete();
  });
  return button;
}

function makeTryLink() {
  const link = document.createElement("a");
  link.className = "block-button";
  link.href = "/";
  link.textContent = "جرّبه في المحادثة";
  return link;
}

export function makePluginHead(details, part, afterDelete) {
  const head = document.createElement("header");
  head.className = "plugin-hero";
  const tile = document.createElement("div");
  tile.className = "plugin-tile";
  tile.append(makeIcon("plugin"));
  const title = document.createElement("h2");
  title.dir = "ltr";
  title.textContent = part.name;
  const actions = document.createElement("div");
  actions.className = "hero-actions";
  actions.append(makeTryLink(), makeDeleteButton(details, afterDelete));
  head.append(tile, title, makeMeta(details, part), actions);
  return head;
}

export function makeFileList(details, openFile) {
  const list = document.createElement("ul");
  list.className = "file-list";
  for (const filePath of details.files) {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dir = "ltr";
    button.textContent = filePath;
    button.addEventListener("click", () => openFile(details.name, filePath));
    row.append(button);
    list.append(row);
  }
  return [list];
}
