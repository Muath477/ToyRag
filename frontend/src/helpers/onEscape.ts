import type { KeyboardEvent } from "react";

export function onEscape(run: () => void) {
  return (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    run();
  };
}
