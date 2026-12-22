import { useMemo, useReducer, type RefObject } from "react";
import { chatReducer, type ChatAction } from "../chat/chatReducer";
import { EMPTY_CHAT, type CardData } from "../chat/chatTypes";
import { newId } from "../chat/chatItems";
import type { Talk } from "../asks/askTools";
import { sendOnSocket, useChatSocket } from "./useChatSocket";
import type { ServerMessage } from "../chat/serverMessages";
import { useRunMeter } from "./useRunMeter";

export type ModelAsk = { text: string; shown: string; modelId: string; agents: string[]; skill: string };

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
  const payload = { type: "message", text: ask.text, modelId: ask.modelId, agents: ask.agents };
  return sendOnSocket(socket.current, { ...payload, skill: ask.skill, chatId });
}

function leaveTurn(meter: ReturnType<typeof useRunMeter>, restart: () => void) {
  meter.end();
  restart();
}

export function useChat(fillInput: (text: string) => void, modelId: string) {
  const [state, dispatch] = useReducer(chatReducer, EMPTY_CHAT);
  const meter = useRunMeter();
  const { socket, restart } = useChatSocket(watchStream(meter, dispatch));
  const talk: Talk = useMemo(() => ({ ...makeTalk(dispatch, fillInput), modelId }), [fillInput, modelId]);
  const send = (ask: ModelAsk) => {
    if (!askModel(socket, state.chatId, ask)) return false;
    meter.begin();
    dispatch({ type: "send", text: ask.shown });
    return true;
  };
  const answer = (requestId: string, optionId: string, label: string) => {
    sendOnSocket(socket.current, { type: "permission_answer", requestId, optionId });
    dispatch({ type: "answer", requestId, label });
  };
  const stop = () => sendOnSocket(socket.current, { type: "stop" });
  const leave = () => { if (state.busy) leaveTurn(meter, restart); };
  return { state, dispatch, talk, send, answer, stop, leave, run: meter.run, ready: () => socket.current?.readyState === WebSocket.OPEN };
}
