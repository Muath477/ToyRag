import { makeIcon } from "/static/icon.js";
import { MODES, ACCENTS, currentMode, currentAccent, pickMode, pickAccent } from "/static/theme-choice.js";

function showButtonIcon(button) {
  const isLight = document.documentElement.dataset.theme === "light";
  button.replaceChildren(makeIcon(isLight ? "sun" : "moon"));
}

function makeChoice(choice, isOn, pick) {
  const option = document.createElement("button");
  option.type = "button";
  option.className = "theme-option";
  option.setAttribute("role", "radio");
  option.setAttribute("aria-checked", String(isOn));
  option.dataset.swatch = choice.id;
  option.textContent = choice.label;
  option.addEventListener("click", () => pick(option, choice.id));
  return option;
}

function markChosen(option) {
  for (const sibling of option.parentElement.children) {
    sibling.setAttribute("aria-checked", String(sibling === option));
  }
}

function makeGroup(title, choices, current, onPick) {
  const group = document.createElement("div");
  group.className = "theme-group";
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-label", title);
  const pick = (option, id) => {
    markChosen(option);
    onPick(id);
  };
  group.append(...choices.map((choice) => makeChoice(choice, choice.id === current, pick)));
  return group;
}

function makeHeading(text) {
  const heading = document.createElement("p");
  heading.className = "theme-heading";
  heading.textContent = text;
  return heading;
}

function makePanel(button) {
  const panel = document.createElement("div");
  panel.id = "theme-panel";
  panel.className = "theme-panel";
  panel.popover = "auto";
  const modes = makeGroup("الوضع", MODES, currentMode(), (mode) => {
    pickMode(mode);
    showButtonIcon(button);
  });
  const accents = makeGroup("لون الواجهة", ACCENTS, currentAccent(), pickAccent);
  accents.classList.add("swatches");
  panel.append(makeHeading("الوضع"), modes, makeHeading("لون الواجهة"), accents);
  return panel;
}

export function makeThemeButton() {
  const holder = document.createElement("div");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button";
  button.setAttribute("aria-label", "الثيم والألوان");
  button.title = "الثيم والألوان";
  showButtonIcon(button);
  const panel = makePanel(button);
  button.popoverTargetElement = panel;
  holder.append(button, panel);
  return holder;
}
