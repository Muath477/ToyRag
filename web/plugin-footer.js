import { makeIconButton } from "/static/icon.js";

function pluginAddress(pluginName) {
  return `/api/plugins/${encodeURIComponent(pluginName)}`;
}

function sureText(details) {
  return details.part ? `يحذف ملف ${details.name} كامل بكل أجزائه. اضغط مرة ثانية` : "متأكد؟ اضغط مرة ثانية";
}

function makeDeleteItem(details, afterDelete) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("role", "menuitem");
  button.className = "danger-item";
  button.textContent = "احذف البلوقن";
  button.addEventListener("click", async () => {
    if (button.dataset.sure !== "yes") {
      button.dataset.sure = "yes";
      button.textContent = sureText(details);
      return;
    }
    await fetch(pluginAddress(details.name), { method: "DELETE" });
    await afterDelete();
  });
  return button;
}

function closeWhenOutside(holder, trigger, menu) {
  const close = () => {
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  };
  document.addEventListener("pointerdown", (event) => {
    if (!holder.contains(event.target)) {
      close();
    }
  });
  holder.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      close();
      trigger.focus();
    }
  });
}

function makeMoreMenu(details, afterDelete) {
  const holder = document.createElement("div");
  holder.className = "more-holder";
  const trigger = makeIconButton("more", "خيارات أكثر", () => {});
  trigger.setAttribute("aria-expanded", "false");
  const menu = document.createElement("div");
  menu.className = "more-menu";
  menu.setAttribute("role", "menu");
  menu.hidden = true;
  menu.append(makeDeleteItem(details, afterDelete));
  trigger.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    trigger.setAttribute("aria-expanded", String(!menu.hidden));
  });
  holder.append(trigger, menu);
  closeWhenOutside(holder, trigger, menu);
  return holder;
}

function sendSwitch(pluginName, turnedOn) {
  return fetch(`${pluginAddress(pluginName)}/switch`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ turnedOn }),
  });
}

function makeSwitch(details, status) {
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "switch";
  toggle.setAttribute("role", "switch");
  toggle.setAttribute("aria-label", "شغّل البلوقن");
  toggle.setAttribute("aria-checked", String(details.turnedOn));
  toggle.addEventListener("click", async () => {
    const turnedOn = toggle.getAttribute("aria-checked") !== "true";
    const response = await sendSwitch(details.name, turnedOn);
    if (response.ok) {
      toggle.setAttribute("aria-checked", String(turnedOn));
      status.textContent = turnedOn ? "شغّال" : "مطفي";
    }
  });
  return toggle;
}

function makeTryLink() {
  const link = document.createElement("a");
  link.className = "try-button";
  link.href = "/";
  link.textContent = "جرّبه في المحادثة";
  return link;
}

export function makePluginFooter(details, afterDelete) {
  const footer = document.createElement("footer");
  footer.className = "plugin-footer";
  const status = document.createElement("span");
  status.className = "switch-status";
  status.textContent = details.turnedOn ? "شغّال" : "مطفي";
  const switchBox = document.createElement("div");
  switchBox.className = "switch-box";
  switchBox.append(status, makeSwitch(details, status));
  footer.append(makeMoreMenu(details, afterDelete), makeTryLink(), switchBox);
  return footer;
}
