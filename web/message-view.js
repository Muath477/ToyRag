const messageList = document.getElementById("message-list");
const emptyState = document.getElementById("empty-state");

const TOOL_STATUS_NAMES = {
  pending: "ينتظر",
  in_progress: "يشتغل",
  completed: "خلص",
  failed: "فشل",
};

function scrollToEnd() {
  messageList.scrollTop = messageList.scrollHeight;
}

export function addBubble(role, text) {
  emptyState.hidden = true;
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  bubble.textContent = text;
  messageList.append(bubble);
  scrollToEnd();
  return bubble;
}

export function addReplyText(bubble, text) {
  bubble.textContent += text;
  scrollToEnd();
}

export function showToolUpdate(toolUpdate) {
  let toolLine = messageList.querySelector(`[data-tool-id="${CSS.escape(toolUpdate.id)}"]`);
  if (!toolLine) {
    toolLine = document.createElement("p");
    toolLine.className = "tool-line";
    toolLine.dataset.toolId = toolUpdate.id;
    messageList.append(toolLine);
  }
  if (toolUpdate.title) {
    toolLine.dataset.title = toolUpdate.title;
  }
  const statusName = TOOL_STATUS_NAMES[toolUpdate.status] || toolUpdate.status;
  toolLine.textContent = `أداة: ${toolLine.dataset.title || "بدون اسم"} · ${statusName}`;
  scrollToEnd();
}

export function clearMessages() {
  messageList.replaceChildren(emptyState);
  emptyState.hidden = false;
}

export function showSavedMessages(savedMessages) {
  clearMessages();
  for (const savedMessage of savedMessages) {
    addBubble(savedMessage.role, savedMessage.text);
  }
}

export function getMessageList() {
  return messageList;
}

export function writeShownText(text, skillName, agentNames) {
  const shownText = skillName ? `/${skillName} ${text}` : text;
  const agentTags = agentNames.map((name) => `@${name}`).join(" ");
  return agentTags ? `${agentTags} ${shownText}` : shownText;
}
