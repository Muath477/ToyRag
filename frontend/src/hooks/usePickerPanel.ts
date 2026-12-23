import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useOutsideClick } from "./useOutsideClick";

export function usePickerPanel(startOpen: boolean) {
  const holder = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(startOpen);
  useOutsideClick(holder, () => setOpen(false));
  useEffect(() => { if (open) search.current?.focus(); }, [open]);
  const close = () => {
    setOpen(false);
    holder.current?.querySelector("button")?.focus();
  };
  const closeOnEscape = (event: KeyboardEvent) => {
    if (!open || event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    close();
  };
  return { holder, search, open, setOpen, close, closeOnEscape };
}
