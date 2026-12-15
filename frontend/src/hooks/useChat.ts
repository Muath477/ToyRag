import { useMemo, useReducer, type RefObject } from "react";
import { chatReducer, type ChatAction } from "../chat/chatReducer";
import { EMPTY_CHAT, type CardData } from "../chat/chatTypes";
import { newId } from "../chat/chatItems";
import type { Talk } from "../asks/askTools";
import { sendOnSocket, useChatSocket } from "./useChatSocket";

export type ModelAsk = { text: string; shown: string; modelId: string; agents: string[]; skill: string };

function makeTalk(dispatch: (action: ChatAction) => void, fillInput: (text: string) => void) {
  return {
    say: (text: string) => {
      const id = newId();
      dispatch({ type: "say", id, text });
      return id;
    },
    change: (id: string, text: string) => dispatch({ type: "change", id, text }),
    userSays: (text: string) => dispatch({ type: "user", text }),
    showCard: (card: CardData) => dispatch({ type: "card", card }),
    linkWhatsApp: () => dispatch({ type: "code" }),
    fillInput,
  };
}

function askModel(socket: RefObject<WebSocket | null>, chatId: number | null, ask: ModelAsk) {
  const payload = { type: "message", text: ask.text, modelId: ask.modelId, agents: ask.agents };
  return sendOnSocket(socket.current, { ...payload, skill: ask.skill, chatId });
}

export function useChat(fillInput: (text: string) => void, modelId: string) {
  const [state, dispatch] = useReducer(chatReducer, EMPTY_CHAT);
  const socket = useChatSocket({
    onMessage: (message) => dispatch({ type: "server", message }),
    onDrop: () => dispatch({ type: "drop" }),
  });
  const talk: Talk = useMemo(() => ({ ...makeTalk(dispatch, fillInput), modelId }), [fillInput, modelId]);
  const send = (ask: ModelAsk) => {
    if (!askModel(socket, state.chatId, ask)) return false;
    dispatch({ type: "send", text: ask.shown });
    return true;
  };
  const answer = (requestId: string, optionId: string, label: string) => {
    sendOnSocket(socket.current, { type: "permission_answer", requestId, optionId });
    dispatch({ type: "answer", requestId, label });
  };
  return { state, dispatch, talk, send, answer, ready: () => socket.current?.readyState === WebSocket.OPEN };
}
