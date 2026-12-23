import { useEffect, useRef, useState } from "react";
import type { ChatItem } from "../chat/chatTypes";

function lastReplyText(items: ChatItem[]) {
  const last = items[items.length - 1];
  return last?.kind === "reply" ? [last.text, last.problem].filter(Boolean).join(" ") : "";
}

export function useReplyNews(items: ChatItem[], busy: boolean, loading: boolean) {
  const [news, setNews] = useState("");
  const before = useRef({ text: "", busy, loading });
  const text = lastReplyText(items);
  useEffect(() => {
    const old = before.current;
    before.current = { text, busy, loading };
    if (busy || loading) setNews("");
    else if (!old.loading && (old.busy || old.text !== text)) setNews(text);
  }, [text, busy, loading]);
  return news;
}
