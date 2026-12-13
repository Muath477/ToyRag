const SVG_SPACE = "http://www.w3.org/2000/svg";

export function makeIcon(iconName) {
  const icon = document.createElementNS(SVG_SPACE, "svg");
  icon.setAttribute("class", "icon");
  icon.setAttribute("aria-hidden", "true");
  const iconUse = document.createElementNS(SVG_SPACE, "use");
  iconUse.setAttribute("href", `/static/brand/icons.svg#${iconName}`);
  icon.append(iconUse);
  return icon;
}

export function makeIconButton(iconName, label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button";
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(makeIcon(iconName));
  button.addEventListener("click", onClick);
  return button;
}
