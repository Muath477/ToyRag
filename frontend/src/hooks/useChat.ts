import { useMemo, useReducer, type RefObject } from "react";
import { chatReducer, type ChatAction } from "../chat/chatReducer";
import { EMPTY_CHAT, type CardData } from "../chat/chatTypes";
import { newId } from "../chat/chatItems";
import type { Talk } from "../asks/askTools";
import { sendOnSocket, useChatSocket } from "./useChatSocket";
import type { ServerMessage } from "../chat/serverMessages";
import { useRunMeter } from "./useRunMeter";
import type { Ask } from "./useSendMessage";
import { useSteady } from "./useSteady";

export type ModelAsk = Ask & { shown: string; modelId: string };

const TURN_ENDS = ["done", "error", "stopped"];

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

function watchStream(meter: ReturnType<typeof useRunMeter>, dispatch: (action: ChatAction) => void) {
  return {
    onMessage: (message: ServerMessage) => {
      if (message.type === "text") meter.grew(message.text ?? "");
      if (TURN_ENDS.includes(message.type)) meter.end();
      dispatch({ type: "server", message });
    },
    onDrop: () => { meter.end(); dispatch({ type: "drop" }); },
  };
}

function askModel(socket: RefObject<WebSocket | null>, chatId: number | null, ask: ModelAsk) {
  const payload = { type: "message", text: ask.text, modelId: ask.modelId, agents: ask.agents, skill: ask.skill };
  return sendOnSocket(socket.current, { ...payload, files: ask.files.map((file) => file.id), chatId });
}

export function useChat(fillInput: (text: string) => void, modelId: string) {
  const [state, dispatch] = useReducer(chatReducer, EMPTY_CHAT);
  const meter = useRunMeter();
  const { socket, restart } = useChatSocket(watchStream(meter, dispatch));
  const talk: Talk = useMemo(() => ({ ...makeTalk(dispatch, fillInput), modelId }), [fillInput, modelId]);
  const send = (ask: ModelAsk) => {
    if (!askModel(socket, state.chatId, ask)) return false;
    meter.begin();
    dispatch({ type: "send", text: ask.shown, files: ask.files });
    return true;
  };
  const answer = useSteady((requestId: string, optionId: string, label: string) => {
    sendOnSocket(socket.current, { type: "permission_answer", requestId, optionId, chatId: state.chatId });
    dispatch({ type: "answer", requestId, label });
  });
  const stop = () => sendOnSocket(socket.current, { type: "stop", chatId: state.chatId });
  const leave = () => { meter.clear(); if (state.busy) restart(); };
  const locked = state.busy || state.loading || state.away;
  return { state, dispatch, talk, send, answer, stop, leave, locked, run: meter.run, ready: () => socket.current?.readyState === WebSocket.OPEN };
}
