import ChatRow from "./ChatRow";
import { useChatList } from "../../hooks/useChatList";

export default function ChatHistory() {
  const { chats, openId, remove } = useChatList();
  if (chats.length === 0) return null;
  return (
    <div className="chat-history">
      <h2 className="chat-list-heading">المحادثات</h2>
      <ul id="chat-list" className="chat-list">
        {chats.map((chat) => (
          <ChatRow key={chat.id} chat={chat} isOpen={chat.id === openId} onDelete={remove} />
        ))}
      </ul>
    </div>
  );
}
