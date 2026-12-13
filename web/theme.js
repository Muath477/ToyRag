const themeRoot = document.documentElement;
const savedTheme = localStorage.getItem("toyrag-theme");
const systemDark = matchMedia("(prefers-color-scheme: dark)");
if (savedTheme === "system") {
  themeRoot.dataset.theme = systemDark.matches ? "dark" : "light";
} else if (savedTheme) {
  themeRoot.dataset.theme = savedTheme;
}
if (localStorage.getItem("toyrag-accent")) {
  themeRoot.dataset.accent = localStorage.getItem("toyrag-accent");
}
if (localStorage.getItem("toyrag-sidebar") === "closed") {
  themeRoot.dataset.sidebar = "closed";
}
