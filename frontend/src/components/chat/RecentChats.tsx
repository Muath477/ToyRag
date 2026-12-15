import { useQuery } from "@tanstack/react-query";
import Icon from "../shell/Icon";
import { listChats } from "../../api/chat";

export default function RecentChats({ onOpen }: { onOpen: (chatId: number) => void }) {
  const chats = useQuery({ queryKey: ["chats"], queryFn: listChats });
  const recent = (chats.data || []).slice(0, 4);
  if (recent.length === 0) return null;
  return (
    <section className="recent-chats" aria-labelledby="recent-heading">
      <h2 id="recent-heading">كمّل من وين وقفت</h2>
      <ul>
        {recent.map((chat) => (
          <li key={chat.id}>
            <button type="button" onClick={() => onOpen(chat.id)}>
              <Icon name="chat" />
              <span dir="auto">{chat.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
