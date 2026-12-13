import { makeIcon } from "/static/icon.js";
import { makeItemName, makeOption } from "/static/picker-option.js";

const SHOWN_LIMIT = 200;

function isMatch(item, words) {
  return `${item.name} ${item.id}`.toLowerCase().includes(words);
}

function addOption(picker, item) {
  picker.list.append(makeOption(item, picker.picked?.id === item.id, (picked) => pickItem(picker, picked)));
}

function drawGroup(picker, group, items) {
  if (group.title) {
    const title = document.createElement("p");
    title.className = "picker-group";
    title.textContent = group.title;
    picker.list.append(title);
  }
  items.forEach((item) => addOption(picker, item));
}

function drawCustomOption(picker, typed, shown) {
  const known = picker.groups.some((group) => group.items.some((item) => item.id === typed));
  if (picker.settings.allowCustom && typed !== "" && !known) {
    addOption(picker, { id: typed, name: typed, custom: true });
    return;
  }
  if (shown === 0) {
    const empty = document.createElement("p");
    empty.className = "picker-empty";
    empty.textContent = picker.settings.emptyText;
    picker.list.append(empty);
  }
}

function drawPicker(picker) {
  const typed = picker.search.value.trim();
  picker.list.innerHTML = "";
  let shown = 0;
  for (const group of picker.groups) {
    const items = group.items.filter((item) => isMatch(item, typed.toLowerCase())).slice(0, SHOWN_LIMIT - shown);
    if (items.length > 0) {
      drawGroup(picker, group, items);
      shown += items.length;
    }
  }
  drawCustomOption(picker, typed, shown);
}

function showPicked(picker) {
  const label = document.createElement("span");
  label.className = "picker-placeholder";
  label.textContent = picker.settings.label;
  const shown = picker.picked ? makeItemName(picker.picked) : label;
  picker.trigger.replaceChildren(shown, makeIcon("updown"));
}

export function openPicker(picker, isOpen) {
  picker.holder.dataset.open = String(isOpen);

  picker.trigger.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    picker.search.focus();
  }
}

function pickItem(picker, item) {
  picker.picked = item;
  showPicked(picker);
  openPicker(picker, false);
  picker.settings.onPick(item);
}

export function setPickerGroups(picker, groups, emptyText) {
  picker.groups = groups;
  picker.picked = null;
  picker.search.value = "";
  picker.settings.emptyText = emptyText;
  showPicked(picker);
  drawPicker(picker);
}

function makeTrigger(picker) {
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "picker-trigger";
  trigger.addEventListener("click", () => openPicker(picker, picker.holder.dataset.open !== "true"));
  return trigger;
}

function makePanel(picker, placeholder) {
  picker.search = document.createElement("input");
  picker.search.type = "search";
  picker.search.className = "picker-search";
  picker.search.placeholder = placeholder;
  picker.search.autocomplete = "off";
  picker.search.setAttribute("aria-label", placeholder);
  picker.list = document.createElement("div");
  picker.list.className = "picker-list";
  const panel = document.createElement("div");
  panel.className = "picker-panel";
  panel.append(picker.search, picker.list);
  return panel;
}

export function makeSearchPicker(holder, settings) {
  const picker = { holder: holder, groups: [], picked: null, settings: settings };
  picker.trigger = makeTrigger(picker);
  holder.innerHTML = "";
  holder.append(picker.trigger, makePanel(picker, settings.placeholder));
  picker.search.addEventListener("input", () => drawPicker(picker));
  document.addEventListener("pointerdown", (event) => {
    if (!holder.contains(event.target)) {
      openPicker(picker, false);
    }
  });
  return picker;
}
