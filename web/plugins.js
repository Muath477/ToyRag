import "/static/sidebar.js";
import { makePluginTile } from "/static/plugin-head.js";
import { showPluginDetail } from "/static/plugin-details.js";

const pluginFileInput = document.getElementById("plugin-file-input");
const uploadStatus = document.getElementById("upload-status");
const listView = document.getElementById("plugin-list-view");
const pluginList = document.getElementById("plugin-list");
const noPlugins = document.getElementById("no-plugins");
const pluginDetail = document.getElementById("plugin-detail");

function showList() {
  pluginDetail.hidden = true;
  pluginDetail.replaceChildren();
  listView.hidden = false;
  loadPlugins();
}

function openPlugin(plugin) {
  listView.hidden = true;
  pluginDetail.hidden = false;
  showPluginDetail(plugin.name, plugin.part, { onBack: showList, afterDelete: showList });
}

function makeCardText(plugin) {
  const text = document.createElement("span");
  text.className = "card-text";
  const name = document.createElement("strong");
  name.dir = "ltr";
  name.textContent = plugin.title || plugin.name;
  const description = document.createElement("span");
  description.dir = "auto";
  description.textContent = plugin.description || "بدون وصف";
  text.append(name, description);
  return text;
}

function makePluginCard(plugin) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "plugin-card";
  const state = document.createElement("span");
  state.className = plugin.turnedOn ? "card-state on" : "card-state";
  state.textContent = plugin.turnedOn ? "شغّال" : "مطفي";
  button.append(makePluginTile("small"), makeCardText(plugin), state);
  button.addEventListener("click", () => openPlugin(plugin));
  item.append(button);
  return item;
}

async function loadPlugins() {
  const response = await fetch("/api/plugins");
  const plugins = response.ok ? await response.json() : [];
  pluginList.replaceChildren(...plugins.map(makePluginCard));
  noPlugins.hidden = plugins.length > 0;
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
    showList();
  } else {
    uploadStatus.textContent = `ما انرفع: ${answer.detail}`;
  }
  pluginFileInput.value = "";
}

pluginFileInput.addEventListener("change", uploadPlugin);
loadPlugins();
