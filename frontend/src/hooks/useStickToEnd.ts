import { useEffect, useRef } from "react";
import type { ChatItem } from "../chat/chatTypes";

const END_ROOM = 80;

export function useStickToEnd(items: ChatItem[]) {
  const list = useRef<HTMLElement>(null);
  const atEnd = useRef(true);
  const lastKind = items[items.length - 1]?.kind;
  useEffect(() => {
    atEnd.current = true;
  }, [items.length, lastKind]);
  useEffect(() => {
    if (list.current && atEnd.current) list.current.scrollTop = list.current.scrollHeight;
  }, [items]);
  const watchScroll = () => {
    const box = list.current;
    if (box) atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < END_ROOM;
  };
  return { list, watchScroll };
}
