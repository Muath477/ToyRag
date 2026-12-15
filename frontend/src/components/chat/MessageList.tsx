import { useEffect, useRef } from "react";
import ChatItemView from "./ChatItemView";
import EmptyState from "./EmptyState";
import type { AnswerPermission } from "./PermissionCard";
import type { ChatItem } from "../../chat/chatTypes";
import { askedBefore } from "../../chat/chatItems";

type MessageListProps = {
  items: ChatItem[];
  onAnswer: AnswerPermission;
  onAskAgain: (text: string) => void;
  onOpen: (chatId: number) => void;
};

export default function MessageList({ items, onAnswer, onAskAgain, onOpen }: MessageListProps) {
  const list = useRef<HTMLElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [items]);
  return (
    <section id="message-list" className="message-list" aria-live="polite" aria-label="المحادثة" tabIndex={0} ref={list}>
      {items.length === 0 && <EmptyState onOpen={onOpen} />}
      {items.map((item, index) => (
        <ChatItemView key={item.id} item={item} onAnswer={onAnswer} onAskAgain={() => onAskAgain(askedBefore(items, index))} />
      ))}
    </section>
  );
}
