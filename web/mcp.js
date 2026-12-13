import "/static/sidebar.js";

const mcpForm = document.getElementById("mcp-form");
const serverName = document.getElementById("server-name");
const serverUrl = document.getElementById("server-url");
const serverCommand = document.getElementById("server-command");
const serverKind = document.getElementById("server-kind");
const mcpStatus = document.getElementById("mcp-status");
const serverList = document.getElementById("server-list");
const noServers = document.getElementById("no-servers");

async function removeServer(name) {
  await fetch(`/api/mcp-servers/${encodeURIComponent(name)}`, { method: "DELETE" });
  mcpStatus.textContent = `شلت ${name}.`;
  await loadServers();
}

function addServerRow(server) {
  const item = document.createElement("li");
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = server.name;
  const url = document.createElement("span");
  url.className = "server-url";
  url.dir = "ltr";
  url.textContent = server.url || [server.command, ...server.args].join(" ");
  details.append(name, url);
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-button";
  removeButton.textContent = "شيله";
  removeButton.addEventListener("click", () => removeServer(server.name));
  item.append(details, removeButton);
  serverList.append(item);
}

async function loadServers() {
  const response = await fetch("/api/mcp-servers");
  const servers = response.ok ? await response.json() : [];
  serverList.innerHTML = "";
  noServers.hidden = servers.length > 0;
  for (const server of servers) {
    addServerRow(server);
  }
}

function showKind() {
  for (const part of mcpForm.querySelectorAll("[data-kind]")) {
    part.hidden = part.dataset.kind !== serverKind.value;
  }
  serverUrl.required = serverKind.value === "url";
  serverCommand.required = serverKind.value === "command";
}

function makeServerForm() {
  if (serverKind.value === "command") {
    return { name: serverName.value, command: serverCommand.value };
  }
  return { name: serverName.value, url: serverUrl.value };
}

async function saveServer(event) {
  event.preventDefault();
  const body = JSON.stringify(makeServerForm());
  const headers = { "Content-Type": "application/json" };
  const request = { method: "POST", headers: headers, body: body };
  const response = await fetch("/api/mcp-servers", request);
  const answer = await response.json().catch(() => ({ detail: "Toyrag ما رد. تأكد إنه شغال وجرّب مرة ثانية." }));
  if (!response.ok) {
    mcpStatus.textContent = `ما انضاف: ${answer.detail}`;
    return;
  }
  mcpStatus.textContent = `انضاف ${answer.name}. أدواته تشتغل من رسالتك الجاية.`;
  mcpForm.reset();
  showKind();
  await loadServers();
}

async function addReadyServer(path, name) {
  const response = await fetch(`/api/mcp-servers/${path}`, { method: "POST" });
  if (!response.ok) {
    mcpStatus.textContent = `ما قدرت أضيف ${name}.`;
    return;
  }
  mcpStatus.textContent = `انضاف ${name}. أدواته تشتغل من رسالتك الجاية.`;
  await loadServers();
}

mcpForm.addEventListener("submit", saveServer);
serverKind.addEventListener("change", showKind);
document.getElementById("browser-button").addEventListener("click", () => addReadyServer("browser", "المتصفح"));
document.getElementById("whatsapp-button").addEventListener("click", () => addReadyServer("whatsapp", "الواتساب"));
loadServers();
