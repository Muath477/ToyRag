import type { KnowledgeFile } from "../api/knowledge";

export const STATUS_NAMES: Record<KnowledgeFile["status"], string> = { ready: "جاهز للبحث", indexing: "أجهّزه للبحث" };

export const KIND_NAMES: Record<string, string> = { file: "ملف", chat: "محادثة", memory: "ذاكرة" };

export const FILE_TYPES = ".md,.markdown,.txt,.csv,.json,.yaml,.yml,.html,.css,.sql,.sh,.py,.js,.ts,.tsx,.jsx,.java,.c,.cpp,.cs,.go,.rs,.rb,.php";

export function sizeText(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} كيلو` : `${(bytes / 1024 / 1024).toFixed(1)} ميقا`;
}

export function uploadedText(names: string[], problems: string[]) {
  const saved = names.length ? `رفعت ${names.join("، ")}.` : "";
  return [saved, ...problems].filter(Boolean).join(" ");
}

export const stillIndexing = (files: KnowledgeFile[] | undefined) => (files || []).some((file) => file.status === "indexing");
