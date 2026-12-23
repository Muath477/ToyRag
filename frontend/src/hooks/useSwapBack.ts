import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export function useSwapBack() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const goBack = () => {
    flushSync(() => setOpen(false));
    opener.current?.focus();
  };
  return { open, setOpen, opener, goBack };
}
