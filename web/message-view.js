import { showMarkdown } from "/static/markdown-view.js";
import { isWhatsAppConnect, showWhatsAppCode } from "/static/whatsapp-code.js";
import { addReplyTools } from "/static/reply-tools.js";

const messageList = document.getElementById("message-list");
const emptyState = document.getElementById("empty-state");

const TOOL_STATUS_NAMES = {
  pending: "ينتظر",
  in_progress: "يشتغل",
  completed: "خلص",
  failed: "فشل",
};

const COMMAND_WORD = /([@/#][\w:.-]+)/;

function showUserText(bubble, text) {
  for (const part of text.split(COMMAND_WORD)) {
    if (COMMAND_WORD.test(part)) {
      const commandWord = document.createElement("bdi");
      commandWord.className = "command-word";
      commandWord.textContent = part;
      bubble.append(commandWord);
    } else if (part) {
      bubble.append(part);
    }
  }
}

function scrollToEnd() {
  messageList.scrollTop = messageList.scrollHeight;
}

export function addBubble(role, text) {
  emptyState.hidden = true;
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  if (role === "assistant") {
    bubble.dataset.markdown = text;
    showMarkdown(bubble, text);
  } else {
    showUserText(bubble, text);
  }
  messageList.append(bubble);
  scrollToEnd();
  return bubble;
}

export function addReplyText(bubble, text) {
  bubble.dataset.markdown = (bubble.dataset.markdown || "") + text;
  showMarkdown(bubble, bubble.dataset.markdown);
  scrollToEnd();
}

function makeToolLine(toolId) {
  const toolLine = document.createElement("p");
  toolLine.className = "tool-line";
  toolLine.dataset.toolId = toolId;
  const toolName = document.createElement("span");
  toolName.className = "tool-name";
  toolName.dir = "ltr";
  toolName.textContent = "أداة";
  const toolState = document.createElement("span");
  toolState.className = "tool-state";
  toolLine.append(toolName, toolState);
  messageList.append(toolLine);
  return toolLine;
}

export function showToolUpdate(toolUpdate) {
  const toolLine = messageList.querySelector(`[data-tool-id="${CSS.escape(toolUpdate.id)}"]`)
    || makeToolLine(toolUpdate.id);
  if (toolUpdate.title) {
    toolLine.querySelector(".tool-name").textContent = toolUpdate.title;
    toolLine.title = toolUpdate.title;
  }
  if (isWhatsAppConnect(toolLine.title)) {
    showWhatsAppCode(toolLine);
  }
  toolLine.dataset.status = toolUpdate.status;
  toolLine.querySelector(".tool-state").textContent = TOOL_STATUS_NAMES[toolUpdate.status] || toolUpdate.status;
  scrollToEnd();
}

export function clearMessages() {
  messageList.replaceChildren(emptyState);
  emptyState.hidden = false;
}

export function showSavedMessages(savedMessages) {
  clearMessages();
  for (const savedMessage of savedMessages) {
    const bubble = addBubble(savedMessage.role, savedMessage.text);
    if (savedMessage.role === "assistant") {
      addReplyTools(bubble);
    }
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
