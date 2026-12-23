import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export function useBuilderForm<Draft>(empty: Draft) {
  const [form, setForm] = useState({ open: false, editing: false, draft: empty });
  const opener = useRef<Element | null>(null);
  const start = (editing: boolean, draft: Draft) => {
    opener.current = document.activeElement;
    setForm({ open: true, editing, draft });
  };
  const close = () => {
    flushSync(() => setForm({ open: false, editing: false, draft: empty }));
    const target = opener.current?.isConnected ? opener.current : document.querySelector(".page-header button");
    if (target instanceof HTMLElement) target.focus();
  };
  return {
    ...form, close,
    startNew: () => start(false, empty),
    startEdit: (draft: Draft) => start(true, draft),
    startCopy: (draft: Draft) => start(false, draft),
  };
}
