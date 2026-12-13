export function makeItemName(item) {
  const name = document.createElement("span");
  name.className = "picker-name";
  if (item.icon) {
    const icon = document.createElement("img");
    icon.className = "provider-icon";
    icon.src = item.icon;
    icon.alt = "";
    name.append(icon);
  }
  const text = document.createElement("span");
  text.textContent = item.name;
  name.append(text);
  return name;
}

export function makeOption(item, isPicked, onPick) {
  const option = document.createElement("button");
  option.type = "button";
  option.className = "picker-option";
  option.setAttribute("aria-pressed", String(isPicked));
  option.append(makeItemName(item.custom ? { name: `استخدم «${item.name}»` } : item));
  if (item.hint) {
    const hint = document.createElement("span");
    hint.className = "picker-hint";
    hint.dir = "auto";
    hint.textContent = item.hint;
    option.append(hint);
  }
  option.addEventListener("click", () => onPick(item));
  return option;
}
