import { memo, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { NavLink } from "react-router";
import DeleteQuestion from "./DeleteQuestion";
import RenameForm from "./RenameForm";
import RowIcon from "./RowIcon";

type ChatRowProps = { id: number; title: string; isOpen: boolean };

function ChatRow({ id, title, isOpen }: ChatRowProps) {
  const [mode, setMode] = useState("title");
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (isOpen || mode === "delete") row.current?.scrollIntoView?.({ block: "nearest" });
  }, [isOpen, mode]);
  const showTitle = (button: string) => {
    flushSync(() => setMode("title"));
    row.current?.querySelector<HTMLElement>(button)?.focus();
  };
  if (mode === "rename") return <li data-chat={id} ref={row}><RenameForm id={id} title={title} onDone={() => showTitle(".chat-rename")} /></li>;
  if (mode === "delete") return <li data-chat={id} ref={row}><DeleteQuestion id={id} title={title} onNo={() => showTitle(".chat-delete")} /></li>;
  return (
    <li data-chat={id} ref={row}>
      <NavLink className="chat-title" to={`/c/${id}`} title={title} aria-current={isOpen ? "page" : undefined}><span dir="auto">{title}</span></NavLink>
      <button type="button" className="chat-rename" aria-label={`غيّر اسم محادثة ${title}`} title="غيّر الاسم" onClick={() => setMode("rename")}><RowIcon shape="pencil" /></button>
      <button type="button" className="chat-delete" aria-label={`احذف محادثة ${title}`} title="احذف" onClick={() => setMode("delete")}><RowIcon shape="trash" /></button>
    </li>
  );
}

export default memo(ChatRow);
