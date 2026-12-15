import { useState } from "react";
import { NavLink } from "react-router";
import DeleteQuestion from "./DeleteQuestion";
import type { SavedChat } from "../../api/chat";

type ChatRowProps = { chat: SavedChat; isOpen: boolean; onDelete: (chatId: number) => void };

export default function ChatRow({ chat, isOpen, onDelete }: ChatRowProps) {
  const [asking, setAsking] = useState(false);
  if (asking) return <DeleteQuestion title={chat.title} onYes={() => onDelete(chat.id)} onNo={() => setAsking(false)} />;
  return (
    <li>
      <NavLink className="chat-title" to={`/c/${chat.id}`} aria-current={isOpen ? "page" : undefined}>{chat.title}</NavLink>
      <button type="button" className="chat-delete" aria-label={`احذف محادثة ${chat.title}`} onClick={() => setAsking(true)}>×</button>
    </li>
  );
}
