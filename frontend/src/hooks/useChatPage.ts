import { useCallback, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useAskAgain } from "./useAskAgain";
import { useChat } from "./useChat";
import { openChatId } from "./useChatList";
import { useChosenModel } from "./useChosenModel";
import { useComposer } from "./useComposer";
import { useCommandMenu } from "./useCommandMenu";
import { useChatStart } from "./useChatStart";
import { useChatFiles } from "./useChatFiles";
import { loadChat, useCatchUp } from "./useSavedChat";
import { useSendAsk, useSendMessage } from "./useSendMessage";

function useFillInput(setText: (text: string) => void) {
  const input = useRef<HTMLTextAreaElement>(null);
  const fillInput = useCallback((text: string, pick = "") => {
    flushSync(() => setText(text));
    const start = pick ? text.indexOf(pick) : text.length;
    input.current?.focus();
    input.current?.setSelectionRange(start, start + pick.length);
  }, [setText]);
  return { input, fillInput };
}

function useChatFromUrl(chat: ReturnType<typeof useChat>) {
  const urlId = openChatId();
  const asked = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    const alreadyOpen = urlId === chat.state.chatId;
    if (!alreadyOpen && asked.current === urlId) return;
    asked.current = urlId;
    if (alreadyOpen) return;
    chat.leave();
    chat.dispatch({ type: "open", chatId: urlId });
    if (urlId !== null) loadChat(urlId, chat.dispatch);
  }, [urlId, chat]);
  return urlId;
}

function useNewChatUrl(chatId: number | null, urlId: number | null) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const idBefore = useRef(chatId);
  useEffect(() => {
    const justBorn = chatId !== null && idBefore.current === null;
    idBefore.current = chatId;
    if (!justBorn) return;
    queryClient.invalidateQueries({ queryKey: ["chats"] });
    if (urlId !== chatId) navigate(`/c/${chatId}`, { replace: true });
  }, [chatId, urlId, navigate, queryClient]);
}

function useFreshChatList(busy: boolean) {
  const queryClient = useQueryClient();
  const busyBefore = useRef(busy);
  useEffect(() => {
    if (busyBefore.current && !busy) queryClient.invalidateQueries({ queryKey: ["chats"] });
    busyBefore.current = busy;
  }, [busy, queryClient]);
}

export function useChatPage() {
  const composer = useComposer();
  const files = useChatFiles();
  const model = useChosenModel();
  const modelButton = useRef<HTMLButtonElement>(null);
  const { input, fillInput } = useFillInput(composer.setText);
  const chat = useChat(fillInput, model.chosen?.id || "");
  const urlId = useChatFromUrl(chat);
  useNewChatUrl(chat.state.chatId, urlId);
  useCatchUp(chat.state.chatId, chat.state.away, chat.dispatch);
  useFreshChatList(chat.state.busy);
  const rows = useCommandMenu(composer);
  const sendAsk = useSendAsk(model, chat, modelButton);
  const send = useSendMessage(composer, files, chat.locked, sendAsk);
  const again = useAskAgain(chat.state.items, sendAsk);
  useChatStart(composer, input);
  return { composer, model, modelButton, input, chat, files, rows, send, ...again };
}
