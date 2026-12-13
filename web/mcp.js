import "/static/sidebar.js";

const mcpForm = document.getElementById("mcp-form");
const serverName = document.getElementById("server-name");
const serverUrl = document.getElementById("server-url");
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
  url.textContent = server.url;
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

async function saveServer(event) {
  event.preventDefault();
  const body = JSON.stringify({ name: serverName.value, url: serverUrl.value });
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
  await loadServers();
}

async function addBrowser() {
  const response = await fetch("/api/mcp-servers/browser", { method: "POST" });
  if (!response.ok) {
    mcpStatus.textContent = "ما قدرت أضيف المتصفح.";
    return;
  }
  mcpStatus.textContent = "انضاف المتصفح. أدواته تشتغل من رسالتك الجاية.";
  await loadServers();
}

mcpForm.addEventListener("submit", saveServer);
document.getElementById("browser-button").addEventListener("click", addBrowser);
loadServers();
