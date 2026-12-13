import { loadModelMenu, getChosenModelId } from "/static/model-menu.js";
import {
  loadSlashMenu, updateSlashMenu, pickFirstSkill, getChosenSkill, clearChosenSkill,
} from "/static/slash-menu.js";
import {
  loadAgentMenu, updateAgentMenu, pickFirstAgent, getChosenAgent,
} from "/static/agent-menu.js";
import { addBubble, showToolUpdate, showSavedMessages } from "/static/message-view.js";
import { startReply, addToReply, dropEmptyReply } from "/static/reply-bubble.js";
import { showReplyError, endReply } from "/static/reply-bubble.js";
import { showPermissionCard, closeOpenPermissionCards } from "/static/permission-card.js";
import { loadChatList, setChatOpener } from "/static/chat-list.js";

const composer = document.getElementById("composer");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");
const newChatButton = document.getElementById("new-chat-button");
const RECONNECT_DELAY = 1500;
let chatSocket = null;
let openChatId = null;

function finishReply() {
  endReply();
  closeOpenPermissionCards();
  sendButton.disabled = false;
}

function answerPermission(requestId, optionId) {
  const answer = { type: "permission_answer", requestId: requestId, optionId: optionId };
  chatSocket.send(JSON.stringify(answer));
}

function showServerMessage(event) {
  const message = JSON.parse(event.data);
  if (message.type === "text") {
    addToReply(message.text);
  } else if (message.type === "chat") {
    openChatId = message.chatId;
    loadChatList(openChatId);
  } else if (message.type === "tool") {
    dropEmptyReply();
    showToolUpdate(message);
  } else if (message.type === "permission") {
    dropEmptyReply();
    showPermissionCard(message, answerPermission);
  } else if (message.type === "error") {
    showReplyError(message.text);
    finishReply();
  } else if (message.type === "done") {
    finishReply();
  }
}

function openChatSocket() {
  const scheme = location.protocol === "https:" ? "wss" : "ws";
  chatSocket = new WebSocket(`${scheme}://${location.host}/ws/chat`);
  chatSocket.addEventListener("message", showServerMessage);
  chatSocket.addEventListener("close", reconnectAfterDrop);
}

function reconnectAfterDrop() {
  if (sendButton.disabled) {
    showReplyError("انقطع الاتصال بالسيرفر، أعد إرسال رسالتك.");
    finishReply();
  }
  setTimeout(openChatSocket, RECONNECT_DELAY);
}

function writeShownText(text, skillName, agentName) {
  const shownText = skillName ? `/${skillName} ${text}` : text;
  return agentName ? `@${agentName} ${shownText}` : shownText;
}

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || sendButton.disabled || chatSocket.readyState !== WebSocket.OPEN) {
    return;
  }
  const skillName = getChosenSkill();
  const agentName = getChosenAgent();
  addBubble("user", writeShownText(text, skillName, agentName));
  startReply();
  sendButton.disabled = true;
  const message = { type: "message", text: text, modelId: getChosenModelId(), agent: agentName };
  chatSocket.send(JSON.stringify({ ...message, skill: skillName, chatId: openChatId }));
  messageInput.value = "";
  clearChosenSkill();
}

function showChat(chatId, savedMessages) {
  if (sendButton.disabled) {
    return;
  }
  openChatId = chatId;
  showSavedMessages(savedMessages);
  loadChatList(openChatId);
}

messageInput.addEventListener("input", () => {
  updateSlashMenu();
  updateAgentMenu();
});
messageInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
    return;
  }
  event.preventDefault();
  if (!pickFirstSkill() && !pickFirstAgent()) {
    sendMessage();
  }
});
composer.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage();
});
newChatButton.addEventListener("click", () => showChat(null, []));
setChatOpener(showChat);

openChatSocket();
loadModelMenu();
loadSlashMenu();
loadAgentMenu();
loadChatList(null);
