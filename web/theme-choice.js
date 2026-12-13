const root = document.documentElement;
const systemDark = matchMedia("(prefers-color-scheme: dark)");

export const MODES = [
  { id: "dark", label: "داكن" },
  { id: "light", label: "فاتح" },
  { id: "system", label: "حسب الجهاز" },
];
export const ACCENTS = [
  { id: "red", label: "أحمر" },
  { id: "blue", label: "أزرق" },
  { id: "green", label: "أخضر" },
  { id: "purple", label: "بنفسجي" },
  { id: "orange", label: "برتقالي" },
];

export function currentMode() {
  return localStorage.getItem("toyrag-theme") || "dark";
}

export function currentAccent() {
  return localStorage.getItem("toyrag-accent") || "red";
}

function showMode(mode) {
  const dark = mode === "system" ? systemDark.matches : mode === "dark";
  root.dataset.theme = dark ? "dark" : "light";
}

export function pickMode(mode) {
  localStorage.setItem("toyrag-theme", mode);
  showMode(mode);
}

export function pickAccent(accent) {
  localStorage.setItem("toyrag-accent", accent);
  root.dataset.accent = accent;
}

systemDark.addEventListener("change", () => showMode(currentMode()));
