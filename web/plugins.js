const pluginFileInput = document.getElementById("plugin-file-input");
const uploadStatus = document.getElementById("upload-status");
const pluginList = document.getElementById("plugin-list");
const noPlugins = document.getElementById("no-plugins");
const fileList = document.getElementById("file-list");
const fileTitle = document.getElementById("file-title");
const fileContent = document.getElementById("file-content");

function makeListButton(label, onClick) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", () => {
    for (const other of item.parentElement.querySelectorAll("button")) {
      other.removeAttribute("aria-current");
    }
    button.setAttribute("aria-current", "true");
    onClick();
  });
  item.append(button);
  return item;
}

async function showPluginFile(pluginName, filePath) {
  fileTitle.textContent = filePath;
  const fileAddress = `/api/plugins/${encodeURIComponent(pluginName)}/file`;
  const response = await fetch(`${fileAddress}?path=${encodeURIComponent(filePath)}`);
  if (response.ok) {
    const answer = await response.json();
    fileContent.textContent = answer.content;
  } else {
    fileContent.textContent = "ما أقدر أعرض هذا الملف، غالبا مو ملف نص أو كبير مرة.";
  }
}

async function showPluginFiles(pluginName) {
  const response = await fetch(`/api/plugins/${encodeURIComponent(pluginName)}/files`);
  fileList.innerHTML = "";
  fileTitle.textContent = "اختر ملف";
  fileContent.textContent = "";
  if (!response.ok) {
    fileContent.textContent = "ما قدرت أقرأ ملفات هذا البلوقن.";
    return;
  }
  const filePaths = await response.json();
  for (const filePath of filePaths) {
    fileList.append(makeListButton(filePath, () => showPluginFile(pluginName, filePath)));
  }
}

async function loadPlugins() {
  const response = await fetch("/api/plugins");
  const plugins = await response.json();
  pluginList.innerHTML = "";
  noPlugins.hidden = plugins.length > 0;
  for (const plugin of plugins) {
    const item = makeListButton(plugin.name, () => showPluginFiles(plugin.name));
    const description = document.createElement("span");
    description.className = "plugin-description";
    description.textContent = plugin.description;
    item.querySelector("button").append(description);
    pluginList.append(item);
  }
}

async function uploadPlugin() {
  const chosenFile = pluginFileInput.files[0];
  if (!chosenFile) {
    return;
  }
  uploadStatus.textContent = "جاري الرفع...";
  const formData = new FormData();
  formData.append("plugin_file", chosenFile);
  const response = await fetch("/api/plugins", { method: "POST", body: formData });
  const answer = await response.json().catch(() => ({ detail: "Toyrag ما رد. تأكد إنه شغال وجرّب مرة ثانية." }));
  if (response.ok) {
    uploadStatus.textContent = `انرفع ${answer.name}. سكلزه الحين في قائمة /.`;
    await loadPlugins();
  } else {
    uploadStatus.textContent = `ما انرفع: ${answer.detail}`;
  }
  pluginFileInput.value = "";
}

pluginFileInput.addEventListener("change", uploadPlugin);
loadPlugins();
