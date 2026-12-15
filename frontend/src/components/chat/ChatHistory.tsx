import { useQuery } from "@tanstack/react-query";
import ChatRow from "./ChatRow";
import { listChats } from "../../api/chat";

type ChatHistoryProps = { openId: number | null; onOpen: (chatId: number) => void; onDelete: (chatId: number) => void };

export default function ChatHistory({ openId, onOpen, onDelete }: ChatHistoryProps) {
  const chats = useQuery({ queryKey: ["chats"], queryFn: listChats });
  return (
    <>
      <h2 className="chat-list-heading">المحادثات</h2>
      <ul id="chat-list" className="chat-list">
        {(chats.data || []).map((chat) => (
          <ChatRow key={chat.id} chat={chat} isOpen={chat.id === openId} onOpen={onOpen} onDelete={onDelete} />
        ))}
      </ul>
    </>
  );
}
