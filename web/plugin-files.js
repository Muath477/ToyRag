import { makeFileTree } from "/static/file-tree.js";
import { fillPreview } from "/static/file-preview.js";

function firstFile(filePaths) {
  const byName = (name) => filePaths.find((path) => path.split("/").at(-1).toLowerCase() === name);
  return byName("readme.md") || byName("plugin.json") || filePaths[0] || "";
}

function markChosen(layout, filePath) {
  for (const button of layout.querySelectorAll(".file-tree button")) {
    if (button.dataset.path === filePath) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  }
}

export function makeFilesView(details, chosenPath) {
  const layout = document.createElement("div");
  layout.className = "files-layout";
  const pane = document.createElement("section");
  pane.className = "file-preview";
  pane.setAttribute("aria-live", "polite");
  const pickFile = (filePath) => {
    markChosen(layout, filePath);
    fillPreview(pane, details.name, filePath);
  };
  const startPath = chosenPath || firstFile(details.files);
  layout.append(makeFileTree(details.files, startPath, pickFile), pane);
  if (startPath) {
    fillPreview(pane, details.name, startPath);
  }
  return [layout];
}
