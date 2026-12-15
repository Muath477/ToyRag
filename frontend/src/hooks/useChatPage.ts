import { useCallback, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { deleteChat, readChat } from "../api/chat";
import type { QuickAction } from "../words/chatWords";
import { useChat } from "./useChat";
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

function useSavedChats(chat: ReturnType<typeof useChat>) {
  const queryClient = useQueryClient();
  const { busy, chatId } = chat.state;
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["chats"] });
  }, [chatId, queryClient]);
  const open = async (id: number | null) => {
    if (busy) return;
    const messages = id === null ? [] : await readChat(id).catch(() => null);
    if (messages) chat.dispatch({ type: "open", chatId: id, messages });
  };
  const remove = async (id: number) => {
    const deleted = await deleteChat(id).then(() => true, () => false);
    if (deleted && id === chatId) chat.dispatch({ type: "open", chatId: null, messages: [] });
    queryClient.invalidateQueries({ queryKey: ["chats"] });
  };
  return { open, remove };
}

export function useChatPage() {
  const composer = useComposer();
  const model = useChosenModel();
  const modelButton = useRef<HTMLButtonElement>(null);
  const { input, fillInput } = useFillInput(composer.setText);
  const chat = useChat(fillInput, model.chosen?.id || "");
  const saved = useSavedChats(chat);
  const rows = useCommandMenu(composer);
  const send = useSendMessage(composer, model, chat, modelButton);
  const quick = (action: QuickAction) => (action.pick ? fillInput(action.text, action.pick) : send(action.text));
  useChatStart(composer, input, () => saved.open(null));
  return { composer, model, modelButton, input, chat, saved, rows, send, quick, fillInput };
}
