import { makeIcon } from "/static/icon.js";

function buildTree(filePaths) {
  const root = { folders: {}, files: [] };
  for (const filePath of filePaths) {
    const pieces = filePath.split("/");
    let folder = root;
    for (const piece of pieces.slice(0, -1)) {
      folder.folders[piece] ??= { folders: {}, files: [] };
      folder = folder.folders[piece];
    }
    folder.files.push({ name: pieces.at(-1), path: filePath });
  }
  return root;
}

function makeFileButton(file, chosenPath, onPick) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.path = file.path;
  const label = document.createElement("span");
  label.textContent = file.name;
  button.append(makeIcon("file"), label);
  if (file.path === chosenPath) {
    button.setAttribute("aria-current", "true");
  }
  button.addEventListener("click", () => onPick(file.path));
  return button;
}

function makeFolder(name, folder, prefix, context) {
  const box = document.createElement("details");
  box.open = prefix.split("/").length < 3 || context.chosenPath.startsWith(prefix);
  const summary = document.createElement("summary");
  const label = document.createElement("span");
  label.textContent = name;
  summary.append(makeIcon("folder"), label);
  box.append(summary, makeLevel(folder, prefix, context));
  return box;
}

function makeLevel(folder, prefix, context) {
  const list = document.createElement("ul");
  for (const name of Object.keys(folder.folders).sort()) {
    const row = document.createElement("li");
    row.append(makeFolder(name, folder.folders[name], `${prefix}${name}/`, context));
    list.append(row);
  }
  for (const file of folder.files.sort((first, second) => first.name.localeCompare(second.name))) {
    const row = document.createElement("li");
    row.append(makeFileButton(file, context.chosenPath, context.onPick));
    list.append(row);
  }
  return list;
}

export function makeFileTree(filePaths, chosenPath, onPick) {
  const tree = document.createElement("nav");
  tree.className = "file-tree";
  tree.dir = "ltr";
  tree.setAttribute("aria-label", "ملفات البلوقن");
  tree.append(makeLevel(buildTree(filePaths), "", { chosenPath, onPick }));
  return tree;
}
