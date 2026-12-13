import { makeIcon } from "/static/icon.js";

function currentTheme() {
  return document.documentElement.dataset.theme || "dark";
}

function showThemeChoice(button) {
  const isDark = currentTheme() === "dark";
  const label = isDark ? "الوضع الفاتح" : "الوضع الداكن";
  button.replaceChildren(makeIcon(isDark ? "sun" : "moon"));
  button.setAttribute("aria-label", label);
  button.title = label;
}

function switchTheme(button) {
  const nextTheme = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("toyrag-theme", nextTheme);
  showThemeChoice(button);
}

export function makeThemeButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button";
  showThemeChoice(button);
  button.addEventListener("click", () => switchTheme(button));
  return button;
}
