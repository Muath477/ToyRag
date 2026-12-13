import "/static/sidebar.js";
import { loadModelMenu, getChosenModelId } from "/static/model-menu.js";
import { getChosenSkill, clearChosenSkill } from "/static/slash-menu.js";
import {
  loadComposerMenus, updateComposerMenus, pickFromComposerMenus,
} from "/static/composer-menus.js";
import { getChosenAgents, clearChosenAgents } from "/static/agent-chips.js";
import {
  addBubble, showSavedMessages, writeShownText,
} from "/static/message-view.js";
import { startReply, showReplyError, endReply } from "/static/reply-bubble.js";
import { closeOpenPermissionCards } from "/static/permission-card.js";
import { makeMessageHandlers } from "/static/server-messages.js";
import { loadChatList, setChatOpener } from "/static/chat-list.js";
import { useStartCommand } from "/static/chat-start.js";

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

function rememberChat(chatId) {
  openChatId = chatId;
  loadChatList(openChatId);
}

const messageHandlers = makeMessageHandlers({ rememberChat, finishReply, answerPermission });

function showServerMessage(event) {
  const message = JSON.parse(event.data);
  const handler = messageHandlers[message.type];
  if (handler) {
    handler(message);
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
    showReplyError("انقطع الاتصال بـ Toyrag. تأكد إنه شغال وأرسل رسالتك مرة ثانية.");
    finishReply();
  }
  setTimeout(openChatSocket, RECONNECT_DELAY);
}

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || sendButton.disabled || chatSocket.readyState !== WebSocket.OPEN) {
    return;
  }
  if (!getChosenModelId()) {
    document.getElementById("model-button").focus();
    return;
  }
  const skillName = getChosenSkill();
  const agentNames = getChosenAgents();
  addBubble("user", writeShownText(text, skillName, agentNames));
  startReply();
  sendButton.disabled = true;
  const message = { type: "message", text: text, modelId: getChosenModelId(), agents: agentNames };
  chatSocket.send(JSON.stringify({ ...message, skill: skillName, chatId: openChatId }));
  messageInput.value = "";
  clearChosenSkill();
  clearChosenAgents();
}

function showChat(chatId, savedMessages) {
  if (sendButton.disabled) {
    return;
  }
  openChatId = chatId;
  showSavedMessages(savedMessages);
  loadChatList(openChatId);
}

messageInput.addEventListener("input", updateComposerMenus);
messageInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
    return;
  }
  event.preventDefault();
  if (!pickFromComposerMenus()) {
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
loadComposerMenus();
loadChatList(null);
useStartCommand();
