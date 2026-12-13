function makeTabButton(tab, bar, panel) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("role", "tab");
  button.setAttribute("aria-selected", "false");
  button.textContent = tab.label;
  if (tab.count !== undefined) {
    const count = document.createElement("span");
    count.className = "tab-count";
    count.textContent = tab.count;
    button.append(count);
  }
  button.addEventListener("click", () => {
    bar.querySelector("[aria-selected=true]")?.setAttribute("aria-selected", "false");
    button.setAttribute("aria-selected", "true");
    panel.replaceChildren(...tab.makeBody());
  });
  return button;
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
    bar.append(makeTabButton(tab, bar, panel));
  }
  holder.append(bar, panel);
  bar.firstChild.click();
  return holder;
}
