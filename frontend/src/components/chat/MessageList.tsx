import ChatItemView from "./ChatItemView";
import EmptyState from "./EmptyState";
import WorkingRow from "./WorkingRow";
import type { AnswerPermission } from "./PermissionCard";
import type { ChatItem } from "../../chat/chatTypes";
import { askedBefore } from "../../chat/chatItems";
import { useStickToEnd } from "../../hooks/useStickToEnd";

type MessageListProps = {
  items: ChatItem[];
  busy: boolean;
  loading: boolean;
  seconds: number;
  onAnswer: AnswerPermission;
  onAskAgain: (text: string) => void;
};

export default function MessageList({ items, busy, loading, seconds, onAnswer, onAskAgain }: MessageListProps) {
  const { list, watchScroll } = useStickToEnd(items);
  return (
    <section id="message-list" className="message-list" aria-live="polite" aria-label="المحادثة" tabIndex={0} ref={list} onScroll={watchScroll}>
      {items.length === 0 && !loading && <EmptyState />}
      {items.map((item, index) => (
        <ChatItemView key={item.id} item={item} onAnswer={onAnswer} onAskAgain={() => onAskAgain(askedBefore(items, index))} />
      ))}
      {busy && <WorkingRow items={items} seconds={seconds} />}
    </section>
  );
}
