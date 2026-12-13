import { addChosenAgent } from "/static/agent-chips.js";

const messageInput = document.getElementById("message-input");

export function useStartCommand() {
  const command = new URLSearchParams(location.search).get("use") || "";
  if (command.startsWith("@")) {
    addChosenAgent(command.slice(1));
  } else if (command.startsWith("#")) {
    messageInput.value = `${command} `;
  } else {
    return;
  }
  history.replaceState(null, "", "/");
  messageInput.focus();
}
