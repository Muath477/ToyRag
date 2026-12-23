import type { KnowledgeFile } from "../api/knowledge";

export const STATUS_NAMES: Record<KnowledgeFile["status"], string> = {
  ready: "جاهز للبحث",
  words: "جاهز للبحث بالكلمات",
  indexing: "أجهّزه للبحث",
};

export const INDEXING_NOTE = "تقدر تبحث في الملفات الجديدة بالكلمات من الحين. البحث بالمعنى يشتغل إذا خلصت تجهيزها.";

export const KIND_NAMES: Record<string, string> = { file: "ملف", chat: "محادثة", memory: "ذاكرة" };

export const FILE_TYPES = ".pdf,.docx,.md,.markdown,.txt,.csv,.json,.yaml,.yml,.html,.css,.sql,.sh,.py,.js,.ts,.tsx,.jsx,.java,.c,.cpp,.cs,.go,.rs,.rb,.php";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const TOO_BIG = "الملف أكبر من 10 ميقا.";

export const UPLOAD_NAMES = { waiting: "ينتظر دوره", sending: "أرفعه وأقراه...", done: "ارتفع", failed: "ما ارتفع" };

export function sizeText(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} كيلو` : `${(bytes / 1024 / 1024).toFixed(1)} ميقا`;
}

export function fileCountText(count: number) {
  if (count === 0) return "فاضية";
  if (count === 1) return "ملف واحد";
  if (count === 2) return "ملفين";
  return count <= 10 ? `${count} ملفات` : `${count} ملف`;
}

export function deleteQuestion(fileCount: number) {
  if (fileCount === 0) return "تحذف المجموعة؟";
  return `تحذف المجموعة وكل اللي فيها (${fileCountText(fileCount)})؟ ما تقدر ترجّعها.`;
}

export const stillIndexing = (files: KnowledgeFile[] | undefined) => (files || []).some((file) => file.status === "indexing");
