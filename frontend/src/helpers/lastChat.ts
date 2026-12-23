const LAST_CHAT = "toyrag-last-chat";

export function isChatPath(path: string) {
  return path === "/" || path.startsWith("/c/");
}

export function lastChatPath() {
  return sessionStorage.getItem(LAST_CHAT) || "/";
}

export function keepLastChat(path: string) {
  if (isChatPath(path)) sessionStorage.setItem(LAST_CHAT, path);
}

export function forgetLastChat(chatId: number) {
  if (lastChatPath() === `/c/${chatId}`) sessionStorage.removeItem(LAST_CHAT);
}
