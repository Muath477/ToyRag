import { useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteChat, listChats } from "../api/chat";

export function openChatId() {
  const { chatId } = useParams();
  const asNumber = Number(chatId);
  return Number.isFinite(asNumber) && asNumber > 0 ? asNumber : null;
}

export function useChatList() {
  const navigate = useNavigate();
  const openId = openChatId();
  const queryClient = useQueryClient();
  const chats = useQuery({ queryKey: ["chats"], queryFn: listChats });
  const remove = useMutation({
    mutationFn: deleteChat,
    onSuccess: (_result, id) => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      if (id === openId) navigate("/");
    },
  });
  return { chats: chats.data || [], openId, remove: remove.mutate };
}
