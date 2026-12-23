import type { KnowledgeFile } from "../api/knowledge";

export type Source = { number: number; title: string; text: string };
export type PermissionOption = { id: string; kind: string; name: string };
export type WhatsAppMessage = { fromMe: boolean; text: string };
export type CardLine = { text: string; className: string };
export type CardControl = { lock: (text: string) => void; close: (text: string) => void };
export type CardAction = { label: string; primary?: boolean; run: (card: CardControl) => void };
export type CardData = { lines: CardLine[]; messages?: WhatsAppMessage[]; actions: CardAction[] };

export type FileReport = { folder: string; names: string[]; more: number; warning: string };

export type UserItem = { kind: "user"; id: string; text: string; files?: KnowledgeFile[] };
export type ReplyItem = {
  kind: "reply";
  id: string;
  text: string;
  look: "plain" | "notice";
  problem?: string;
  writing: boolean;
  tools: boolean;
  sources?: Source[];
  used?: number[];
  fileReport?: FileReport;
};
export type ToolItem = { kind: "tool"; id: string; title: string; status: string };
export type PermissionItem = {
  kind: "permission";
  id: string;
  requestId: string;
  title: string;
  input: string;
  hiddenCharacters: number;
  options: PermissionOption[];
  result: string;
};
export type CardItem = { kind: "card"; id: string; card: CardData };
export type CodeItem = { kind: "code"; id: string };
export type ChatItem = UserItem | ReplyItem | ToolItem | PermissionItem | CardItem | CodeItem;

export type SavedMessage = { role: "user" | "assistant"; text: string; fileReport?: FileReport; files?: KnowledgeFile[] };

export type ChatState = {
  items: ChatItem[];
  replyId: string;
  busy: boolean;
  away: boolean;
  loading: boolean;
  chatId: number | null;
  waitingSources: Source[];
};

export const EMPTY_CHAT: ChatState = { items: [], replyId: "", busy: false, away: false, loading: false, chatId: null, waitingSources: [] };
