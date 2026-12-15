import { getJson, sendJson } from "./client";
import type { SavedMessage } from "../chat/chatTypes";

export type SavedChat = { id: number; title: string };
export type ChatModel = { id: string; model: string; provider: string; where: string; heavy?: boolean };
export type Skill = { name: string; description: string };
export type ChatAgent = { name: string; category: string; description: string };

export function listChats() {
  return getJson<SavedChat[]>("/api/chats");
}

export function readChat(chatId: number) {
  return getJson<SavedMessage[]>(`/api/chats/${chatId}/messages`);
}

export function deleteChat(chatId: number) {
  return sendJson(`/api/chats/${chatId}`, "DELETE");
}

export function listChatModels() {
  return getJson<ChatModel[]>("/api/models");
}

export function listSkills() {
  return getJson<Skill[]>("/api/skills");
}

export function listChatAgents() {
  return getJson<ChatAgent[]>("/api/agents");
}
