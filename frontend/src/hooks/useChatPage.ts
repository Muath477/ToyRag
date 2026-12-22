import { useCallback, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { readChat } from "../api/chat";
import { CHAT_MISSING_TEXT } from "../words/chatWords";
import { useChat } from "./useChat";
import { openChatId } from "./useChatList";
import { useChosenModel } from "./useChosenModel";
import { useComposer } from "./useComposer";
import { useCommandMenu } from "./useCommandMenu";
import { useChatStart } from "./useChatStart";
import { useSendMessage } from "./useSendMessage";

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

function loadChat(chatId: number, chat: ReturnType<typeof useChat>) {
  readChat(chatId)
    .then((messages) => chat.dispatch({ type: "loaded", chatId, messages }))
    .catch(() => chat.dispatch({ type: "missing", chatId, text: CHAT_MISSING_TEXT }));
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
    if (urlId !== null) loadChat(urlId, chat);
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

export function useChatPage() {
  const composer = useComposer();
  const model = useChosenModel();
  const modelButton = useRef<HTMLButtonElement>(null);
  const { input, fillInput } = useFillInput(composer.setText);
  const chat = useChat(fillInput, model.chosen?.id || "");
  const urlId = useChatFromUrl(chat);
  useNewChatUrl(chat.state.chatId, urlId);
  const rows = useCommandMenu(composer);
  const send = useSendMessage(composer, model, chat, modelButton);
  useChatStart(composer, input);
  return { composer, model, modelButton, input, chat, rows, send, fillInput };
}
