import { makeIcon } from "/static/icon.js";

function makeHeading(text) {
  const heading = document.createElement("h3");
  heading.textContent = text;
  return heading;
}

function makeKeywordChips(keywords) {
  const chips = document.createElement("ul");
  chips.className = "keyword-chips";
  for (const keyword of keywords) {
    const chip = document.createElement("li");
    chip.dir = "auto";
    chip.textContent = keyword;
    chips.append(chip);
  }
  return chips;
}

function makeServerRow(name) {
  const row = document.createElement("li");
  const label = document.createElement("span");
  label.dir = "ltr";
  label.textContent = name;
  row.append(makeIcon("server"), label);
  return row;
}

function makeSideBox(part) {
  const box = document.createElement("aside");
  box.className = "overview-side";
  const list = document.createElement("ul");
  list.append(...part.mcp.map(makeServerRow));
  const empty = document.createElement("p");
  empty.className = "quiet-text";
  empty.textContent = "هذا البلوقن ما فيه سيرفرات MCP.";
  box.append(makeHeading("الموصلات والأدوات"), part.mcp.length ? list : empty);
  return box;
}

export function makeOverview(part) {
  const layout = document.createElement("div");
  layout.className = "overview-layout";
  const main = document.createElement("div");
  main.className = "overview-main";
  const text = document.createElement("p");
  text.dir = "auto";
  text.textContent = part.description || "البلوقن ما كتب وصف لنفسه.";
  main.append(makeHeading("الوصف"), text);
  if (part.keywords.length) {
    main.append(makeHeading("التصنيفات"), makeKeywordChips(part.keywords));
  }
  layout.append(main, makeSideBox(part));
  return [layout];
}
