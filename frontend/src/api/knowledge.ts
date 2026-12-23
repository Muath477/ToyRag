import { getJson, sendForm, sendJson } from "./client";

export type Collection = { id: number; name: string; fileCount: number };
export type KnowledgeFile = { id: number; name: string; size: number; status: "ready" | "words" | "indexing"; reason?: string };
export type Found = { chunkId: number; title: string; kind: string; text: string };

export const listCollections = () => getJson<Collection[]>("/api/collections");

export const addCollection = (name: string) => sendJson<Collection>("/api/collections", "POST", { name });

export const deleteCollection = (id: number) => sendJson(`/api/collections/${id}`, "DELETE");

export const listFiles = (collectionId: number) => getJson<KnowledgeFile[]>(`/api/collections/${collectionId}/files`);

export function uploadFile(collectionId: number, file: File) {
  const form = new FormData();
  form.append("file", file);
  return sendForm<KnowledgeFile>(`/api/collections/${collectionId}/files`, form);
}

export const deleteFile = (id: number) => sendJson(`/api/files/${id}`, "DELETE");

export const searchKnowledge = (question: string) => getJson<Found[]>(`/api/knowledge/search?q=${encodeURIComponent(question)}`);

export function uploadChatFile(file: File) {
  const form = new FormData();
  form.append("file", file);
  return sendForm<KnowledgeFile>("/api/chat-files", form);
}
