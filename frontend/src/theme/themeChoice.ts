const root = document.documentElement;
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

export function currentMode() {
  return localStorage.getItem("toyrag-theme") || "dark";
}

export function currentAccent() {
  return localStorage.getItem("toyrag-accent") || "red";
}

function showMode(mode: string) {
  const dark = mode === "system" ? systemDark.matches : mode === "dark";
  root.dataset.theme = dark ? "dark" : "light";
}

export function pickMode(mode: string) {
  localStorage.setItem("toyrag-theme", mode);
  showMode(mode);
}

export function pickAccent(accent: string) {
  localStorage.setItem("toyrag-accent", accent);
  root.dataset.accent = accent;
}

export function isLight() {
  return root.dataset.theme === "light";
}

systemDark.addEventListener("change", () => showMode(currentMode()));
