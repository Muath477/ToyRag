import { useEffect, type RefObject } from "react";

export function useOutsideClick(holder: RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    const check = (event: PointerEvent) => {
      if (holder.current && !holder.current.contains(event.target as Node)) onOutside();
    };
    document.addEventListener("pointerdown", check);
    return () => document.removeEventListener("pointerdown", check);
  });
}
