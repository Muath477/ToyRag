import { memo } from "react";
import ChatItemView, { type ItemActions } from "./ChatItemView";
import EmptyState from "./EmptyState";
import JumpButton from "./JumpButton";
import WorkingRow from "./WorkingRow";
import type { ChatItem, ChatState } from "../../chat/chatTypes";
import { lastAsked } from "../../chat/chatItems";
import { useReplyNews } from "../../hooks/useReplyNews";
import { useStickToEnd } from "../../hooks/useStickToEnd";

type MessageListProps = ItemActions & { state: ChatState; seconds: number };

function isWaiting(items: ChatItem[]) {
  return items.some((item) => item.kind === "permission" && !item.result);
}

function MessageList({ state, seconds, ...actions }: MessageListProps) {
  const { items, loading } = state;
  const answering = state.busy || state.away;
  const asked = lastAsked(items);
  const { list, behind, goToEnd, watchScroll } = useStickToEnd(asked?.id ?? "");
  const news = useReplyNews(items, answering, loading);
  const jump = () => { goToEnd(); list.current?.focus({ preventScroll: true }); };
  return (
    <section id="message-list" className="message-list" aria-label="المحادثة" tabIndex={0} ref={list} onScroll={watchScroll}>
      {items.length === 0 && !loading && <EmptyState />}
      {items.map((item) => <ChatItemView key={item.id} item={item} locked={answering} canEdit={item === asked && !answering} {...actions} />)}
      {answering && <WorkingRow items={items} seconds={seconds} />}
      {behind && items.length > 0 && <JumpButton waiting={isWaiting(items)} onJump={jump} />}
      <p className="visually-hidden chat-news" role="status">{news}</p>
    </section>
  );
}

export default memo(MessageList);
