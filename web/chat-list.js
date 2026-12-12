const chatList = document.getElementById("chat-list");

let openSavedChat = null;

async function openChat(chatId) {
  const response = await fetch(`/api/chats/${chatId}/messages`);
  if (response.ok) {
    openSavedChat(chatId, await response.json());
  }
}

async function deleteChat(chatId, isOpen) {
  const response = await fetch(`/api/chats/${chatId}`, { method: "DELETE" });
  if (!response.ok) {
    return;
  }
  if (isOpen) {
    openSavedChat(null, []);
  }
  await loadChatList(isOpen ? null : getOpenChatId());
}

function getOpenChatId() {
  const openButton = chatList.querySelector("[aria-current='page']");
  return openButton ? Number(openButton.dataset.chatId) : null;
}

function addChatRow(chat, openChatId) {
  const item = document.createElement("li");
  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "chat-title";
  openButton.dataset.chatId = chat.id;
  openButton.textContent = chat.title;
  if (chat.id === openChatId) {
    openButton.setAttribute("aria-current", "page");
  }
  openButton.addEventListener("click", () => openChat(chat.id));
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "chat-delete";
  deleteButton.textContent = "×";
  deleteButton.setAttribute("aria-label", `احذف محادثة ${chat.title}`);
  deleteButton.addEventListener("click", () => deleteChat(chat.id, chat.id === openChatId));
  item.append(openButton, deleteButton);
  chatList.append(item);
}

export async function loadChatList(openChatId) {
  const response = await fetch("/api/chats");
  const chats = response.ok ? await response.json() : [];
  chatList.innerHTML = "";
  for (const chat of chats) {
    addChatRow(chat, openChatId);
  }
}

export function setChatOpener(onOpen) {
  openSavedChat = onOpen;
}
