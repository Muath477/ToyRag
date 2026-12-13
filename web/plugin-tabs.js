function makeTabButton(tab) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("role", "tab");
  button.setAttribute("aria-selected", "false");
  button.dataset.key = tab.key;
  button.textContent = tab.label;
  if (tab.count !== undefined) {
    const count = document.createElement("span");
    count.className = "tab-count";
    count.textContent = `· ${tab.count}`;
    button.append(count);
  }
  return button;
}

function selectTab(bar, panel, tab, option) {
  bar.querySelector("[aria-selected=true]")?.setAttribute("aria-selected", "false");
  bar.querySelector(`[data-key="${tab.key}"]`).setAttribute("aria-selected", "true");
  panel.replaceChildren(...tab.makeBody(option));
}

export function makeTabs(tabs) {
  const holder = document.createElement("div");
  holder.className = "tab-holder";
  const bar = document.createElement("div");
  bar.className = "tab-bar";
  bar.setAttribute("role", "tablist");
  const panel = document.createElement("div");
  panel.className = "tab-panel";
  panel.setAttribute("role", "tabpanel");
  for (const tab of tabs) {
    const button = makeTabButton(tab);
    button.addEventListener("click", () => selectTab(bar, panel, tab));
    bar.append(button);
  }
  holder.append(bar, panel);
  holder.openTab = (key, option) => selectTab(bar, panel, tabs.find((tab) => tab.key === key), option);
  selectTab(bar, panel, tabs[0]);
  return holder;
}
