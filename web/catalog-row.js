import { downloadGigabytes, judgeFit, showGigabytes } from "/static/fit-calculator.js";

const KIND_NAMES = {
  chat: "محادثة",
  code: "كود",
  think: "تفكير",
  vision: "صور",
  embed: "بحث في النصوص",
  other: "ثاني",
};
const FIT_NAMES = { good: "يناسب جهازك", slow: "بطيء على جهازك", off: "ما يشتغل على جهازك" };

export function kindName(kind) {
  return KIND_NAMES[kind] || KIND_NAMES.other;
}

function describeSize(size, fit) {
  const download = showGigabytes(downloadGigabytes(size.billions));
  const ram = showGigabytes(fit.ramNeeded);
  return `${size.tag}: تنزيل تقريبًا ${download}، يحتاج تقريبًا ${ram} رام. ${FIT_NAMES[fit.level]}.`;
}

function makeSizeButton(size, installedNames, whenPicked) {
  const fit = judgeFit(size.billions);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "size-chip";
  button.dataset.fit = fit.level;
  button.title = describeSize(size, fit);
  const label = document.createElement("span");
  label.dir = "ltr";
  label.textContent = size.size;
  const weight = document.createElement("small");
  weight.textContent = installedNames.includes(size.tag) ? "عندك" : showGigabytes(downloadGigabytes(size.billions));
  button.disabled = installedNames.includes(size.tag);
  button.setAttribute("aria-label", button.title);
  button.append(label, weight);
  button.addEventListener("click", () => whenPicked(size, fit, button));
  return button;
}

export function makeCatalogRow(family, installedNames, whenPicked) {
  const row = document.createElement("li");
  row.className = "catalog-row";
  const name = document.createElement("code");
  name.dir = "ltr";
  name.textContent = family.name;
  const kind = document.createElement("span");
  kind.className = "kind-tag";
  kind.textContent = kindName(family.kind);
  const about = document.createElement("p");
  about.textContent = family.about;
  const sizes = document.createElement("div");
  sizes.className = "size-list";
  sizes.append(...family.sizes.map((size) => makeSizeButton(size, installedNames, whenPicked)));
  row.append(name, kind, about, sizes);
  return row;
}

export function fitMessage(size, fit) {
  return describeSize(size, fit);
}
