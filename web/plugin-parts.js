function countItems(details) {
  const parts = details.parts.length ? details.parts : [{ skills: details.looseSkills, agents: [] }];
  const skills = parts.reduce((total, part) => total + part.skills.length, 0);
  const agents = parts.reduce((total, part) => total + part.agents.length, 0);
  return `${skills} سكل · ${agents} وكيل · ${details.files.length} ملف`;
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

export function makePluginHead(details, afterDelete) {
  const head = document.createElement("div");
  head.className = "plugin-head";
  const titles = document.createElement("div");
  const title = document.createElement("h2");
  title.dir = "ltr";
  title.textContent = details.name;
  const counts = document.createElement("p");
  counts.className = "quiet-text";
  counts.textContent = countItems(details);
  titles.append(title, counts);
  head.append(titles, makeDeleteButton(details, afterDelete));
  return head;
}

export function makeFileList(details, openFile) {
  const box = document.createElement("details");
  box.className = "all-files";
  const summary = document.createElement("summary");
  summary.textContent = `كل الملفات (${details.files.length})`;
  const list = document.createElement("ul");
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
  box.append(summary, list);
  return box;
}
