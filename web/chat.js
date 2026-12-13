import "/static/sidebar.js";
import { loadModelMenu, getChosenModelId } from "/static/model-menu.js";
import { getChosenSkill, clearChosenSkill } from "/static/slash-menu.js";
import { loadComposerMenus, updateComposerMenus } from "/static/composer-menus.js";
import { sendOnEnter } from "/static/composer-keys.js";
import { getChosenAgents, clearChosenAgents } from "/static/agent-chips.js";
import {
  addBubble, showSavedMessages, writeShownText,
} from "/static/message-view.js";
import { runLocalAsk } from "/static/local-asks.js";
import { startReply, showReplyError, endReply } from "/static/reply-bubble.js";
import { closeOpenPermissionCards } from "/static/permission-card.js";
import { makeMessageHandlers } from "/static/server-messages.js";
import { loadChatList, setChatOpener } from "/static/chat-list.js";
import { useStartCommand } from "/static/chat-start.js";
import { showQuickActions } from "/static/quick-actions.js";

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

function sendToModel(text) {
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

async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || sendButton.disabled || chatSocket.readyState !== WebSocket.OPEN) {
    return;
  }
  messageInput.value = "";
  if (await runLocalAsk(text)) {
    return;
  }
  if (!getChosenModelId()) {
    messageInput.value = text;
    document.getElementById("model-button").focus();
    return;
  }
  sendToModel(text);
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
sendOnEnter(messageInput, sendMessage);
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
showQuickActions();
