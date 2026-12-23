import { useEffect } from "react";
import { readChat, readRunning } from "../api/chat";
import type { ChatAction } from "../chat/chatReducer";
import { CHAT_MISSING_TEXT } from "../words/chatWords";

const CHECK_EVERY = 2000;

type Dispatch = (action: ChatAction) => void;

export async function loadChat(chatId: number, dispatch: Dispatch) {
  const { running } = await readRunning(chatId).catch(() => ({ running: false }));
  try {
    dispatch({ type: "loaded", chatId, messages: await readChat(chatId), running });
  } catch {
    dispatch({ type: "missing", chatId, text: CHAT_MISSING_TEXT });
  }
}

async function catchUp(chatId: number, dispatch: Dispatch) {
  const answer = await readRunning(chatId).catch(() => null);
  if (answer?.permission) dispatch({ type: "waiting", chatId, permission: answer.permission });
  if (!answer || answer.running) return;
  const messages = await readChat(chatId).catch(() => null);
  if (messages) dispatch({ type: "caughtUp", chatId, messages });
}

export function useCatchUp(chatId: number | null, away: boolean, dispatch: Dispatch) {
  useEffect(() => {
    if (!away || chatId === null) return;
    catchUp(chatId, dispatch);
    const timer = setInterval(() => catchUp(chatId, dispatch), CHECK_EVERY);
    return () => clearInterval(timer);
  }, [away, chatId, dispatch]);
}
