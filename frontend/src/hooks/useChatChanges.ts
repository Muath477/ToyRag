import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteChat } from "../api/chat";
import { renameChat, type ListedChat } from "../api/chatList";
import { forgetLastChat } from "../helpers/lastChat";
import { openChatId } from "./useChatList";

function useListChange() {
  const queryClient = useQueryClient();
  return (change: (chats: ListedChat[]) => ListedChat[]) => {
    queryClient.setQueryData<ListedChat[]>(["chats"], (chats) => chats && change(chats));
    queryClient.invalidateQueries({ queryKey: ["chats"] });
  };
}

function focusNextTo(chatId: number) {
  const rows = [...document.querySelectorAll<HTMLElement>("#chat-list li")];
  const place = rows.findIndex((row) => row.dataset.chat === String(chatId));
  const neighbour = rows[place + 1] || rows[place - 1];
  const link = neighbour?.querySelector<HTMLElement>("a") || document.getElementById("new-chat-button");
  link?.focus();
}

export function useDeleteChat(chatId: number) {
  const navigate = useNavigate();
  const isOpen = openChatId() === chatId;
  const changeList = useListChange();
  return useMutation({
    mutationFn: () => deleteChat(chatId),
    onSuccess: () => {
      focusNextTo(chatId);
      forgetLastChat(chatId);
      changeList((chats) => chats.filter((chat) => chat.id !== chatId));
      if (isOpen) navigate("/");
    },
  });
}

export function useRenameChat(chatId: number, onDone: () => void) {
  const changeList = useListChange();
  return useMutation({
    mutationFn: (title: string) => renameChat(chatId, title),
    onSuccess: ({ title }) => {
      changeList((chats) => chats.map((chat) => (chat.id === chatId ? { ...chat, title } : chat)));
      onDone();
    },
  });
}
