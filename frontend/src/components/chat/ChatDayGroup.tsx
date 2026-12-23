import ChatRow from "./ChatRow";
import type { ChatDay } from "../../helpers/chatDays";

export default function ChatDayGroup({ day, openId }: { day: ChatDay; openId: number | null }) {
  return (
    <section className="chat-day">
      <h2 className="chat-list-heading">{day.title}</h2>
      <ul>
        {day.chats.map((chat) => <ChatRow key={chat.id} id={chat.id} title={chat.title} isOpen={chat.id === openId} />)}
      </ul>
    </section>
  );
}
