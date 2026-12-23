import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

const END_ROOM = 80;

function useBoxResize(list: RefObject<HTMLElement | null>, onResize: () => void) {
  useEffect(() => {
    if (!list.current || !window.ResizeObserver) return;
    const watcher = new ResizeObserver(onResize);
    watcher.observe(list.current);
    return () => watcher.disconnect();
  }, [list, onResize]);
}

function useEndScroll(list: RefObject<HTMLElement | null>) {
  const place = useRef({ atEnd: true, top: 0 });
  const [behind, setBehind] = useState(false);
  const goToEnd = useCallback(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
    place.current = { atEnd: true, top: list.current?.scrollTop ?? 0 };
    setBehind(false);
  }, [list]);
  const watchScroll = () => {
    const box = list.current;
    if (!box) return;
    const nearEnd = box.scrollHeight - box.scrollTop - box.clientHeight < END_ROOM;
    const movedUp = box.scrollTop < place.current.top - 1;
    place.current = { atEnd: nearEnd || (place.current.atEnd && !movedUp), top: box.scrollTop };
    setBehind(!place.current.atEnd);
  };
  return { place, behind, goToEnd, watchScroll };
}

export function useStickToEnd(askedId: string) {
  const list = useRef<HTMLElement>(null);
  const { place, behind, goToEnd, watchScroll } = useEndScroll(list);
  const follow = useCallback(() => { if (askedId && place.current.atEnd) goToEnd(); }, [askedId, place, goToEnd]);
  useEffect(() => { if (askedId) goToEnd(); }, [askedId, goToEnd]);
  useEffect(follow);
  useBoxResize(list, follow);
  return { list, behind, goToEnd, watchScroll };
}
