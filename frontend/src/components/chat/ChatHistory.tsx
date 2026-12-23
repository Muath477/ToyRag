import { memo, useState } from "react";
import ChatDayGroup from "./ChatDayGroup";
import ChatListLoading from "./ChatListLoading";
import ChatListNote from "./ChatListNote";
import ChatSearch from "./ChatSearch";
import { useChatList } from "../../hooks/useChatList";
import { groupByDay } from "../../helpers/chatDays";
import { findChats } from "../../helpers/findChats";
import { EMPTY_LIST_TEXT, LIST_ERROR_TEXT, NOT_FOUND_TEXT } from "../../words/chatListWords";

function ChatHistory() {
  const { chats, openId, isLoading, isError, retry } = useChatList();
  const [typed, setTyped] = useState("");
  if (isLoading) return <ChatListLoading />;
  if (isError) return <ChatListNote text={LIST_ERROR_TEXT} action="جرّب مرة ثانية" onAction={retry} />;
  if (chats.length === 0) return <ChatListNote text={EMPTY_LIST_TEXT} />;
  const days = groupByDay(findChats(chats, typed), new Date());
  return (
    <section className="chat-history" aria-label="المحادثات">
      <ChatSearch typed={typed} onType={setTyped} />
      <div id="chat-list" className="chat-list">
        {days.map((day) => <ChatDayGroup key={day.title} day={day} openId={openId} />)}
        {days.length === 0 && <ChatListNote text={NOT_FOUND_TEXT} action="امسح البحث" onAction={() => setTyped("")} />}
      </div>
    </section>
  );
}

export default memo(ChatHistory);
