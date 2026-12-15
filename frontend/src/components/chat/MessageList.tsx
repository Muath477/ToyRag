import { useEffect, useRef } from "react";
import ChatItemView from "./ChatItemView";
import EmptyState from "./EmptyState";
import type { AnswerPermission } from "./PermissionCard";
import type { ChatItem } from "../../chat/chatTypes";
import { askedBefore } from "../../chat/chatItems";
import type { QuickAction } from "../../words/chatWords";

type MessageListProps = {
  items: ChatItem[];
  onAnswer: AnswerPermission;
  onAskAgain: (text: string) => void;
  onQuick: (action: QuickAction) => void;
};

export default function MessageList({ items, onAnswer, onAskAgain, onQuick }: MessageListProps) {
  const list = useRef<HTMLElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [items]);
  return (
    <section id="message-list" className="message-list" aria-live="polite" ref={list}>
      {items.length === 0 && <EmptyState onQuick={onQuick} />}
      {items.map((item, index) => (
        <ChatItemView key={item.id} item={item} onAnswer={onAnswer} onAskAgain={() => onAskAgain(askedBefore(items, index))} />
      ))}
    </section>
  );
}
