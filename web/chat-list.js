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

function makeButton(className, text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function askBeforeDelete(item, chat, isOpen) {
  const question = document.createElement("p");
  question.className = "chat-delete-question";
  question.textContent = `تحذف محادثة «${chat.title}»؟ ما تقدر ترجعها.`;
  const yesButton = makeButton("chat-delete-yes", "احذف المحادثة", () => deleteChat(chat.id, isOpen));
  const noButton = makeButton("chat-delete-no", "خلها", () => loadChatList(isOpen ? chat.id : getOpenChatId()));
  item.classList.add("chat-delete-confirm");
  item.replaceChildren(question, yesButton, noButton);
  noButton.focus();
}

function addChatRow(chat, openChatId) {
  const item = document.createElement("li");
  const isOpen = chat.id === openChatId;
  const openButton = makeButton("chat-title", chat.title, () => openChat(chat.id));
  openButton.dataset.chatId = chat.id;
  if (isOpen) {
    openButton.setAttribute("aria-current", "page");
  }
  const deleteButton = makeButton("chat-delete", "×", () => askBeforeDelete(item, chat, isOpen));
  deleteButton.setAttribute("aria-label", `احذف محادثة ${chat.title}`);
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
