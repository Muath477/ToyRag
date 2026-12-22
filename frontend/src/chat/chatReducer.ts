import { EMPTY_CHAT, type CardData, type ChatItem, type ChatState, type SavedMessage } from "./chatTypes";
import { changeItem, makeReply, makeSavedItem, newId } from "./chatItems";
import { readServerMessage, showError, type ServerMessage } from "./serverMessages";

export type ChatAction =
  | { type: "open"; chatId: number | null }
  | { type: "loaded"; chatId: number; messages: SavedMessage[] }
  | { type: "missing"; chatId: number; text: string }
  | { type: "send"; text: string }
  | { type: "user"; text: string }
  | { type: "say"; id: string; text: string }
  | { type: "change"; id: string; text: string }
  | { type: "card"; card: CardData }
  | { type: "code" }
  | { type: "answer"; requestId: string; label: string }
  | { type: "drop" }
  | { type: "server"; message: ServerMessage };

function addItems(state: ChatState, ...items: ChatItem[]): ChatState {
  return { ...state, items: [...state.items, ...items] };
}

function startReply(state: ChatState, text: string): ChatState {
  const reply = { ...makeReply("", true), writing: true };
  const asked = addItems(state, { kind: "user", id: newId(), text }, reply);
  return { ...asked, replyId: reply.id, busy: true, waitingSources: [] };
}

function showSaved(state: ChatState, chatId: number, messages: SavedMessage[]): ChatState {
  if (state.chatId !== chatId || !state.loading) return state;
  return { ...state, items: messages.map(makeSavedItem), loading: false };
}

function answerPermission(state: ChatState, requestId: string, label: string): ChatState {
  const items = state.items.map((item) =>
    item.kind === "permission" && item.requestId === requestId ? { ...item, result: `اخترت: ${label}` } : item,
  );
  return { ...state, items };
}

function changeText(state: ChatState, id: string, text: string): ChatState {
  return changeItem(state, id, (item) => (item.kind === "reply" ? { ...item, text } : item));
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  if (action.type === "open") return { ...EMPTY_CHAT, chatId: action.chatId, loading: action.chatId !== null };
  if (action.type === "loaded") return showSaved(state, action.chatId, action.messages);
  if (action.type === "missing") {
    return state.chatId === action.chatId ? addItems(EMPTY_CHAT, makeReply(action.text, false)) : state;
  }
  if (action.type === "send") return startReply(state, action.text);
  if (action.type === "user") return addItems(state, { kind: "user", id: newId(), text: action.text });
  if (action.type === "say") return addItems(state, { ...makeReply(action.text, false), id: action.id });
  if (action.type === "change") return changeText(state, action.id, action.text);
  if (action.type === "card") return addItems(state, { kind: "card", id: newId(), card: action.card });
  if (action.type === "code") return addItems(state, { kind: "code", id: newId() });
  if (action.type === "answer") return answerPermission(state, action.requestId, action.label);
  if (action.type === "drop") {
    return state.busy ? showError(state, "انقطع الاتصال بـ Toyrag. تأكد إنه شغال وأرسل رسالتك مرة ثانية.") : state;
  }
  return readServerMessage(state, action.message);
}
