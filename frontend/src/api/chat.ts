import { getJson, sendJson } from "./client";
import type { PermissionOption, SavedMessage } from "../chat/chatTypes";

export type SavedChat = { id: number; title: string };
export type ChatModel = { id: string; model: string; provider: string; where: string; heavy?: boolean };
export type OpenPermission = { requestId: string; title: string; input: string; hiddenCharacters: number; options: PermissionOption[] };
export type RunningAnswer = { running: boolean; permission: OpenPermission | null };
export type Skill = { name: string; description: string };
export type ChatAgent = { name: string; category: string; description: string };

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

export function readRunning(chatId: number) {
  return getJson<RunningAnswer>(`/api/chats/${chatId}/running`);
}
