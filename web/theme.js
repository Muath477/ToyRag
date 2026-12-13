const savedTheme = localStorage.getItem("toyrag-theme");
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}
if (localStorage.getItem("toyrag-sidebar") === "closed") {
  document.documentElement.dataset.sidebar = "closed";
}
