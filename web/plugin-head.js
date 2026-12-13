import { makeIcon } from "/static/icon.js";
import { describeAge } from "/static/plugin-time.js";

function describeMeta(details, part) {
  const pieces = [
    part.author && `من ${part.author}`,
    part.version && part.version,
    `${part.skills.length} سكل`,
    details.changedAt && describeAge(details.changedAt),
  ];
  return pieces.filter(Boolean);
}

function makeMeta(details, part) {
  const meta = document.createElement("p");
  meta.className = "plugin-meta";
  for (const piece of describeMeta(details, part)) {
    const text = document.createElement("bdi");
    text.textContent = piece;
    meta.append(meta.childElementCount ? " · " : "", text);
  }
  return meta;
}

export function makePluginTile(size) {
  const tile = document.createElement("span");
  tile.className = `plugin-tile ${size}`;
  tile.append(makeIcon("plugin"));
  return tile;
}

export function makePluginHead(details, part) {
  const head = document.createElement("header");
  head.className = "plugin-hero";
  const title = document.createElement("h2");
  title.dir = "ltr";
  title.textContent = part.name;
  head.append(makePluginTile("big"), title, makeMeta(details, part));
  return head;
}

export function makeBackButton(onBack) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "back-button";
  button.append(makeIcon("back"), "رجوع للبلوقنات");
  button.addEventListener("click", onBack);
  return button;
}
