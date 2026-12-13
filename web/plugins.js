import "/static/sidebar.js";
import { showPluginDetail } from "/static/plugin-details.js";

const pluginFileInput = document.getElementById("plugin-file-input");
const uploadStatus = document.getElementById("upload-status");
const pluginList = document.getElementById("plugin-list");
const noPlugins = document.getElementById("no-plugins");

function choosePlugin(button, pluginName) {
  for (const other of pluginList.querySelectorAll("button")) {
    other.removeAttribute("aria-current");
  }
  button.setAttribute("aria-current", "true");
  showPluginDetail(pluginName, loadPlugins);
}

function makePluginItem(plugin) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  const name = document.createElement("strong");
  name.dir = "ltr";
  name.textContent = plugin.name;
  const description = document.createElement("span");
  description.textContent = plugin.description;
  button.append(name, description);
  button.addEventListener("click", () => choosePlugin(button, plugin.name));
  item.append(button);
  return item;
}

async function loadPlugins() {
  const response = await fetch("/api/plugins");
  const plugins = response.ok ? await response.json() : [];
  pluginList.innerHTML = "";
  noPlugins.hidden = plugins.length > 0;
  pluginList.append(...plugins.map(makePluginItem));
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
    uploadStatus.textContent = `انرفع ${answer.name}.`;
    await loadPlugins();
  } else {
    uploadStatus.textContent = `ما انرفع: ${answer.detail}`;
  }
  pluginFileInput.value = "";
}

pluginFileInput.addEventListener("change", uploadPlugin);
loadPlugins();
