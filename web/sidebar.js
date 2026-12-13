import { makeIcon, makeIconButton } from "/static/icon.js";
import { makeThemeButton } from "/static/theme-button.js";
import { addUserRow } from "/static/sidebar-user.js";
import { makeBrand, makeNewChat, makeChatHistory } from "/static/sidebar-parts.js";

const PAGE_LINKS = [
  { href: "/", page: "chat", icon: "chat", label: "المحادثة" },
  { href: "/workflows", page: "workflows", icon: "flow", label: "الورك فلو" },
  { href: "/agents", page: "agents", icon: "agent", label: "الوكلاء" },
  { href: "/plugins", page: "plugins", icon: "plugin", label: "البلوقنات" },
  { href: "/mcp", page: "mcp", icon: "server", label: "سيرفرات MCP" },
  { href: "/whatsapp", page: "whatsapp", icon: "phone", label: "وكيل الواتساب" },
];
const NARROW_SCREEN = matchMedia("(max-width: 860px)");
const currentPage = document.body.dataset.page;

function makeLink(link, className) {
  const anchor = document.createElement("a");
  anchor.href = link.href;
  anchor.className = className;
  anchor.append(makeIcon(link.icon), link.label);
  if (link.page === currentPage) {
    anchor.setAttribute("aria-current", "page");
  }
  return anchor;
}

function setSidebar(state) {
  const root = document.documentElement;
  root.dataset.sidebar = state;
  if (!NARROW_SCREEN.matches) {
    localStorage.setItem("toyrag-sidebar", state);
  }
}

function fillSidebar(sidebar) {
  const top = document.createElement("div");
  top.className = "sidebar-top";
  top.append(makeBrand(), makeIconButton("panel", "سكّر القائمة", () => setSidebar("closed")));
  const nav = document.createElement("nav");
  nav.className = "side-links";
  nav.setAttribute("aria-label", "الصفحات");
  nav.append(...PAGE_LINKS.map((link) => makeLink(link, "side-link")));
  sidebar.append(top, makeNewChat(currentPage), nav);
  if (currentPage === "chat") {
    makeChatHistory(sidebar);
  }
  const bottom = document.createElement("div");
  bottom.className = "sidebar-bottom";
  const settingsLink = { href: "/settings", page: "settings", icon: "settings", label: "الإعدادات" };
  bottom.append(makeLink(settingsLink, "side-link"), makeThemeButton());
  sidebar.append(bottom);
  addUserRow(sidebar);
}

function addTopBar() {
  const topBar = document.createElement("div");
  topBar.className = "top-bar";
  const openButton = makeIconButton("panel", "افتح القائمة", () => setSidebar("open"));
  openButton.classList.add("open-sidebar");
  topBar.append(openButton);
  document.querySelector("main").prepend(topBar);
}

function addScrim() {
  const scrim = document.createElement("div");
  scrim.className = "sidebar-scrim";
  scrim.addEventListener("click", () => setSidebar("closed"));
  document.body.append(scrim);
}

if (NARROW_SCREEN.matches) {
  document.documentElement.dataset.sidebar = "closed";
}
fillSidebar(document.getElementById("sidebar"));
addTopBar();
addScrim();
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && NARROW_SCREEN.matches) {
    setSidebar("closed");
  }
});
