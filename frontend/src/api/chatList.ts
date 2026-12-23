import { getJson, sendJson } from "./client";

export type ListedChat = { id: number; title: string; updatedAt: number };

export function listDatedChats() {
  return getJson<ListedChat[]>("/api/chats");
}

export function renameChat(chatId: number, title: string) {
  return sendJson<{ id: number; title: string }>(`/api/chats/${chatId}`, "PATCH", { title });
}
