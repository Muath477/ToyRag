import type { KeyboardEvent, RefObject } from "react";
import type { MenuRow } from "../helpers/commandMenu";

export function useComposerKeys(rows: MenuRow[], input: RefObject<HTMLTextAreaElement | null>, send: () => void) {
  const pick = (row: MenuRow) => {
    row.pick();
    input.current?.focus();
  };
  const sendOnEnter = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (rows.length > 0) pick(rows[0]);
    else send();
  };
  return { pick, sendOnEnter };
}
