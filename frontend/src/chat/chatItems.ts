import type { ChatItem, ChatState, ReplyItem, SavedMessage, UserItem } from "./chatTypes";

let lastId = 0;

export function newId() {
  lastId += 1;
  return `item-${lastId}`;
}

export function makeReply(text: string, tools: boolean): ReplyItem {
  return { kind: "reply", id: newId(), text, look: "plain", writing: false, tools };
}

export function makeSavedItem(message: SavedMessage): ChatItem {
  if (message.role === "user") return { kind: "user", id: newId(), text: message.text, files: message.files };
  return { ...makeReply(message.text, true), fileReport: message.fileReport };
}

export function changeItem(state: ChatState, id: string, change: (item: ChatItem) => ChatItem): ChatState {
  return { ...state, items: state.items.map((item) => (item.id === id ? change(item) : item)) };
}

export function changeReply(state: ChatState, change: (reply: ReplyItem) => ReplyItem): ChatState {
  return changeItem(state, state.replyId, (item) => (item.kind === "reply" ? change(item) : item));
}

export function ensureReply(state: ChatState): ChatState {
  if (state.replyId) return state;
  const reply = { ...makeReply("", true), writing: true };
  return { ...state, items: [...state.items, reply], replyId: reply.id };
}

export function findReply(state: ChatState) {
  return state.items.find((item) => item.id === state.replyId);
}

export function dropEmptyReply(state: ChatState): ChatState {
  const reply = findReply(state);
  if (!reply || (reply.kind === "reply" && (reply.text || reply.problem || reply.fileReport))) return state;
  return { ...state, items: state.items.filter((item) => item.id !== reply.id), replyId: "" };
}

function closePermission(item: ChatItem): ChatItem {
  if (item.kind !== "permission" || item.result) return item;
  return { ...item, result: "انتهى الرد قبل ما تختار." };
}

export function finishReply(state: ChatState): ChatState {
  const stopped = changeReply(dropEmptyReply(state), (reply) => ({ ...reply, writing: false }));
  return { ...stopped, items: stopped.items.map(closePermission), replyId: "", busy: false };
}

export function lastAsked(items: ChatItem[]) {
  let asked: UserItem | undefined;
  for (const item of items) {
    if (item.kind === "user") asked = item;
  }
  return asked;
}

export function askedBefore(items: ChatItem[], replyId: string) {
  const place = items.findIndex((item) => item.id === replyId);
  return lastAsked(items.slice(0, place));
}
