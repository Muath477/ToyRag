import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { listDatedChats } from "../api/chatList";

export function openChatId() {
  const { chatId } = useParams();
  const asNumber = Number(chatId);
  return Number.isFinite(asNumber) && asNumber > 0 ? asNumber : null;
}

export function useChatList() {
  const openId = openChatId();
  const list = useQuery({ queryKey: ["chats"], queryFn: listDatedChats });
  return { chats: list.data || [], openId, isLoading: list.isPending, isError: list.isLoadingError, retry: list.refetch };
}
