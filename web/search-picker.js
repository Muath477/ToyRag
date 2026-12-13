const SHOWN_LIMIT = 200;

function makeOption(picker, item) {
  const option = document.createElement("button");
  option.type = "button";
  option.className = "picker-option";
  option.setAttribute("aria-pressed", String(picker.picked?.id === item.id));
  const name = document.createElement("span");
  name.textContent = item.name;
  option.append(name);
  if (item.hint) {
    const hint = document.createElement("span");
    hint.className = "picker-hint";
    hint.dir = "auto";
    hint.textContent = item.hint;
    option.append(hint);
  }
  option.addEventListener("click", () => pickItem(picker, item));
  return option;
}

function pickItem(picker, item) {
  picker.picked = item;
  drawPicker(picker);
  picker.settings.onPick(item);
}

function isMatch(item, words) {
  return `${item.name} ${item.id}`.toLowerCase().includes(words);
}

function drawGroup(picker, group, items) {
  if (group.title) {
    const title = document.createElement("p");
    title.className = "picker-group";
    title.textContent = group.title;
    picker.list.append(title);
  }
  for (const item of items) {
    picker.list.append(makeOption(picker, item));
  }
}

function drawCustomOption(picker, typed, shown) {
  const known = picker.groups.some((group) => group.items.some((item) => item.id === typed));
  if (picker.settings.allowCustom && typed !== "" && !known) {
    picker.list.append(makeOption(picker, { id: typed, name: `استخدم «${typed}»` }));
    return;
  }
  if (shown === 0) {
    const empty = document.createElement("p");
    empty.className = "picker-empty";
    empty.textContent = picker.settings.emptyText;
    picker.list.append(empty);
  }
}

export function drawPicker(picker) {
  const typed = picker.search.value.trim();
  const words = typed.toLowerCase();
  picker.list.innerHTML = "";
  let shown = 0;
  for (const group of picker.groups) {
    const items = group.items.filter((item) => isMatch(item, words)).slice(0, SHOWN_LIMIT - shown);
    if (items.length > 0) {
      drawGroup(picker, group, items);
      shown += items.length;
    }
  }
  drawCustomOption(picker, typed, shown);
}

export function setPickerGroups(picker, groups, emptyText) {
  picker.groups = groups;
  picker.picked = null;
  picker.settings.emptyText = emptyText;
  drawPicker(picker);
}

export function makeSearchPicker(holder, settings) {
  const search = document.createElement("input");
  search.type = "search";
  search.className = "picker-search";
  search.placeholder = settings.placeholder;
  search.autocomplete = "off";
  search.setAttribute("aria-label", settings.label);
  const list = document.createElement("div");
  list.className = "picker-list";
  holder.innerHTML = "";
  holder.append(search, list);
  const picker = { groups: [], picked: null, search: search, list: list, settings: settings };
  search.addEventListener("input", () => drawPicker(picker));
  return picker;
}
