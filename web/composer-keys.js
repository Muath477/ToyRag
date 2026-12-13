import { pickFromComposerMenus } from "/static/composer-menus.js";

export function sendOnEnter(messageInput, sendMessage) {
  messageInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
      return;
    }
    event.preventDefault();
    if (!pickFromComposerMenus()) {
      sendMessage();
    }
  });
}
