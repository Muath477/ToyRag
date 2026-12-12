import { loadModelMenu, getChosenModelId } from "/static/model-menu.js";
import { loadSlashMenu, updateSlashMenu, pickFirstSkill } from "/static/slash-menu.js";
import { getChosenSkill, clearChosenSkill } from "/static/slash-menu.js";

const messageList = document.getElementById("message-list");
const emptyState = document.getElementById("empty-state");
const composer = document.getElementById("composer");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");
const newChatButton = document.getElementById("new-chat-button");

const RECONNECT_DELAY = 1500;

let chatSocket = null;
let replyBubble = null;

function addBubble(role, text) {
  emptyState.hidden = true;
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  bubble.textContent = text;
  messageList.append(bubble);
  messageList.scrollTop = messageList.scrollHeight;
  return bubble;
}

function finishReply() {
  replyBubble = null;
  sendButton.disabled = false;
}

function showServerMessage(event) {
  const message = JSON.parse(event.data);
  if (message.type === "text") {
    replyBubble.textContent += message.text;
    messageList.scrollTop = messageList.scrollHeight;
  } else if (message.type === "error") {
    replyBubble.classList.add("error");
    replyBubble.textContent = `صار خطأ: ${message.text}`;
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

function reconnectAfterDrop(event) {
  if (event.target !== chatSocket) {
    return;
  }
  if (replyBubble) {
    replyBubble.textContent = "انقطع الاتصال بالسيرفر، أعد إرسال رسالتك.";
    finishReply();
  }
  setTimeout(openChatSocket, RECONNECT_DELAY);
}

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || replyBubble || chatSocket.readyState !== WebSocket.OPEN) {
    return;
  }
  const skillName = getChosenSkill();
  addBubble("user", skillName ? `/${skillName} ${text}` : text);
  replyBubble = addBubble("assistant", "");
  sendButton.disabled = true;
  chatSocket.send(JSON.stringify({ text: text, modelId: getChosenModelId(), skill: skillName }));
  messageInput.value = "";
  clearChosenSkill();
}

function startNewChat() {
  chatSocket.close();
  messageList.replaceChildren(emptyState);
  emptyState.hidden = false;
  finishReply();
  openChatSocket();
}

messageInput.addEventListener("input", updateSlashMenu);
messageInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
    return;
  }
  event.preventDefault();
  if (!pickFirstSkill()) {
    sendMessage();
  }
});
composer.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage();
});
newChatButton.addEventListener("click", startNewChat);

openChatSocket();
loadModelMenu();
loadSlashMenu();
