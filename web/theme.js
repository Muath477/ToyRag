const savedTheme = localStorage.getItem("toyrag-theme");
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}

function currentTheme() {
  const chosen = document.documentElement.dataset.theme;
  if (chosen) {
    return chosen;
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function themeLabel() {
  return currentTheme() === "dark" ? "الوضع الفاتح" : "الوضع الداكن";
}

function switchTheme(button) {
  const nextTheme = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("toyrag-theme", nextTheme);
  button.textContent = themeLabel();
}

function addThemeButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "theme-button";
  button.textContent = themeLabel();
  button.addEventListener("click", () => switchTheme(button));
  document.querySelector(".sidebar").append(button);
}

document.addEventListener("DOMContentLoaded", addThemeButton);
