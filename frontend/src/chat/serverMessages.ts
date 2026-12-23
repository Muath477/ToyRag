import type { ChatState, FileReport, PermissionOption, Source } from "./chatTypes";
import { changeReply, dropEmptyReply, ensureReply, finishReply, makeReply, newId } from "./chatItems";

export type ServerMessage = {
  type: string;
  text?: string;
  chatId?: number;
  items?: Source[];
  used?: number[];
  id?: string;
  title?: string;
  status?: string;
  requestId?: string;
  input?: string;
  hiddenCharacters?: number;
  options?: PermissionOption[];
  report?: FileReport;
};

function addNotice(state: ChatState, text: string): ChatState {
  const notice = { ...makeReply(text, false), look: "notice" as const };
  return { ...state, items: [...state.items, notice] };
}

function addCitations(state: ChatState, used: number[]): ChatState {
  if (!state.replyId || state.waitingSources.length === 0) return state;
  const sources = state.waitingSources;
  return { ...changeReply(state, (reply) => ({ ...reply, sources, used })), waitingSources: [] };
}

function addText(state: ChatState, text: string): ChatState {
  return changeReply(ensureReply(state), (reply) => ({ ...reply, text: reply.text + text }));
}

function addFileReport(state: ChatState, fileReport?: FileReport): ChatState {
  return changeReply(ensureReply(state), (reply) => ({ ...reply, fileReport }));
}

function stopReply(state: ChatState, text: string): ChatState {
  const stopped = changeReply(ensureReply(state), (reply) => ({ ...reply, text: `${reply.text}\n\n${text}` }));
  return finishReply(stopped);
}

function showTool(state: ChatState, message: ServerMessage): ChatState {
  const cleared = dropEmptyReply(state);
  const toolId = `tool-${message.id}`;
  const old = cleared.items.find((item) => item.id === toolId);
  const title = message.title || (old?.kind === "tool" ? old.title : "أداة");
  const tool = { kind: "tool" as const, id: toolId, title, status: message.status || "" };
  const items = old ? cleared.items.map((item) => (item.id === toolId ? tool : item)) : [...cleared.items, tool];
  return { ...cleared, items };
}

function showPermission(state: ChatState, message: ServerMessage): ChatState {
  const cleared = dropEmptyReply(state);
  const permission = {
    kind: "permission" as const,
    id: newId(),
    requestId: message.requestId || "",
    title: message.title || "",
    input: message.input || "",
    hiddenCharacters: message.hiddenCharacters || 0,
    options: message.options || [],
    result: "",
  };
  return { ...cleared, items: [...cleared.items, permission] };
}

export function showError(state: ChatState, text: string): ChatState {
  const failed = changeReply(ensureReply(state), (reply) => ({ ...reply, problem: `صار خطأ: ${text}` }));
  return finishReply(failed);
}

export function readServerMessage(state: ChatState, message: ServerMessage): ChatState {
  if (message.type === "notice") return addNotice(state, message.text || "");
  if (message.type === "sources") return { ...state, waitingSources: message.items || [] };
  if (message.type === "citations") return addCitations(state, message.used || []);
  if (message.type === "text") return addText(state, message.text || "");
  if (message.type === "chat") return { ...state, chatId: message.chatId ?? null };
  if (message.type === "tool") return showTool(state, message);
  if (message.type === "permission") return showPermission(state, message);
  if (message.type === "files") return addFileReport(state, message.report);
  if (message.type === "stopped") return stopReply(state, message.text || "");
  if (message.type === "error") return showError(state, message.text || "");
  if (message.type === "done") return finishReply(state);
  return state;
}
