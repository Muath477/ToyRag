import { Link } from "react-router";
import Icon from "../shell/Icon";
import { useChatList } from "../../hooks/useChatList";
import type { SavedChat } from "../../api/chat";

function RecentCard({ chat }: { chat: SavedChat }) {
  return (
    <li>
      <Link to={`/c/${chat.id}`}>
        <Icon name="chat" />
        <span dir="auto">{chat.title}</span>
      </Link>
    </li>
  );
}

export default function RecentChats() {
  const { chats } = useChatList();
  const recent = chats.slice(0, 4);
  if (recent.length === 0) return null;
  return (
    <section className="recent-chats" aria-labelledby="recent-heading">
      <div className="recent-top">
        <h2 id="recent-heading">كمّل من وين وقفت</h2>
        {chats.length > recent.length && <span className="recent-count">{chats.length} محادثة</span>}
      </div>
      <ul>{recent.map((chat) => <RecentCard key={chat.id} chat={chat} />)}</ul>
    </section>
  );
}
