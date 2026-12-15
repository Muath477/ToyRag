import { useEffect } from "react";

const NARROW_SCREEN = "(max-width: 860px)";

export function setSidebar(state: "open" | "closed") {
  document.documentElement.dataset.sidebar = state;
  if (!window.matchMedia(NARROW_SCREEN).matches) localStorage.setItem("toyrag-sidebar", state);
}

export function useSidebar() {
  useEffect(() => {
    const narrow = window.matchMedia(NARROW_SCREEN);
    if (narrow.matches) document.documentElement.dataset.sidebar = "closed";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && narrow.matches) setSidebar("closed");
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, []);
}
