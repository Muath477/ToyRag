import { useState } from "react";
import DeleteQuestion from "./DeleteQuestion";
import type { SavedChat } from "../../api/chat";

type ChatRowProps = { chat: SavedChat; isOpen: boolean; onOpen: (chatId: number) => void; onDelete: (chatId: number) => void };

export default function ChatRow({ chat, isOpen, onOpen, onDelete }: ChatRowProps) {
  const [asking, setAsking] = useState(false);
  if (asking) return <DeleteQuestion title={chat.title} onYes={() => onDelete(chat.id)} onNo={() => setAsking(false)} />;
  return (
    <li>
      <button type="button" className="chat-title" aria-current={isOpen ? "page" : undefined} onClick={() => onOpen(chat.id)}>{chat.title}</button>
      <button type="button" className="chat-delete" aria-label={`احذف محادثة ${chat.title}`} onClick={() => setAsking(true)}>×</button>
    </li>
  );
}
