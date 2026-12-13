import { judgeFit, watchDevice } from "/static/fit-calculator.js";
import { fitMessage, kindName, makeCatalogRow } from "/static/catalog-row.js";
import { pullModel } from "/static/model-pull.js";

const catalogList = document.getElementById("model-catalog");
const catalogCount = document.getElementById("catalog-count");
const searchInput = document.getElementById("catalog-search");
const kindFilter = document.getElementById("catalog-kind");
const fitFilter = document.getElementById("catalog-fit");
const pullStatus = document.getElementById("pull-status");
let families = [];
let installedNames = [];
let whenPulled = () => {};

function matchesSearch(family, words) {
  const text = `${family.name} ${family.about} ${kindName(family.kind)}`.toLowerCase();
  return words.every((word) => text.includes(word));
}

function fittingSizes(family) {
  if (fitFilter.value === "") {
    return family.sizes;
  }
  const allowed = fitFilter.value === "good" ? ["good"] : ["good", "slow"];
  return family.sizes.filter((size) => allowed.includes(judgeFit(size.billions).level));
}

function shownFamilies() {
  const words = searchInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const picked = families.filter((family) => !kindFilter.value || family.kind === kindFilter.value);
  return picked
    .filter((family) => matchesSearch(family, words))
    .map((family) => ({ ...family, sizes: fittingSizes(family) }))
    .filter((family) => family.sizes.length > 0);
}

function pickSize(size, fit, button) {
  if (fit.level !== "good" && button.dataset.confirm !== "yes") {
    button.dataset.confirm = "yes";
    pullStatus.textContent = `${fitMessage(size, fit)} اضغط عليه مرة ثانية إذا تبي تنزّله.`;
    return;
  }
  pullModel(size.tag, whenPulled);
}

function drawCatalog() {
  const shown = shownFamilies();
  catalogCount.textContent = shown.length
    ? `${shown.length} من ${families.length} موديل`
    : "ما لقيت موديل بهالبحث. جرّب كلمة ثانية أو اختر كل الأنواع.";
  catalogList.replaceChildren(...shown.map((family) => makeCatalogRow(family, installedNames, pickSize)));
}

export async function showCatalog(installed, afterPull) {
  installedNames = installed;
  whenPulled = afterPull;
  if (families.length === 0) {
    const response = await fetch("/api/ollama/catalog");
    families = response.ok ? await response.json() : [];
  }
  drawCatalog();
}

for (const control of [searchInput, kindFilter, fitFilter]) {
  control.addEventListener("input", drawCatalog);
}
watchDevice(drawCatalog);
