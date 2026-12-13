import { makeIcon } from "/static/icon.js";

export function makeBrand() {
  const brand = document.createElement("a");
  brand.className = "brand";
  brand.href = "/";
  const mark = document.createElement("img");
  mark.src = "/static/brand/toyrag-mark.svg";
  mark.alt = "";
  mark.width = 30;
  mark.height = 30;
  const wordmark = document.createElement("span");
  wordmark.className = "wordmark";
  wordmark.dir = "ltr";
  wordmark.textContent = "toyrag";
  const slash = document.createElement("span");
  slash.className = "slash";
  slash.textContent = "/";
  wordmark.append(slash);
  brand.append(mark, wordmark);
  return brand;
}

export function makeNewChat(currentPage) {
  const newChat = document.createElement(currentPage === "chat" ? "button" : "a");
  newChat.className = "new-chat";
  newChat.id = "new-chat-button";
  if (currentPage === "chat") {
    newChat.type = "button";
  } else {
    newChat.href = "/";
  }
  newChat.append(makeIcon("plus"), "محادثة جديدة");
  return newChat;
}

export function makeChatHistory(sidebar) {
  const heading = document.createElement("h2");
  heading.className = "chat-list-heading";
  heading.textContent = "المحادثات";
  const chatList = document.createElement("ul");
  chatList.id = "chat-list";
  chatList.className = "chat-list";
  sidebar.append(heading, chatList);
}
