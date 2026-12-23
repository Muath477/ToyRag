import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

const NARROW_SCREEN = "(max-width: 860px)";
const SAVED_SIDEBAR = "toyrag-sidebar";

function startsOpen(isNarrow: boolean) {
  return !isNarrow && localStorage.getItem(SAVED_SIDEBAR) !== "closed";
}

function useNarrowScreen() {
  const [isNarrow, setIsNarrow] = useState(() => window.matchMedia(NARROW_SCREEN).matches);
  useEffect(() => {
    const screen = window.matchMedia(NARROW_SCREEN);
    const update = () => setIsNarrow(screen.matches);
    screen.addEventListener("change", update);
    return () => screen.removeEventListener("change", update);
  }, []);
  return isNarrow;
}

function useSidebarFocus(isOpen: boolean) {
  const wasOpen = useRef(isOpen);
  useEffect(() => {
    if (wasOpen.current === isOpen) return;
    wasOpen.current = isOpen;
    const focused = document.activeElement;
    const isWorkingInPage = focused?.closest("main") && !focused.matches(".open-sidebar");
    if (isWorkingInPage) return;
    document.querySelector<HTMLElement>(isOpen ? ".close-sidebar" : ".open-sidebar")?.focus();
  }, [isOpen]);
}

function useEscape(isDrawer: boolean, close: () => void) {
  useEffect(() => {
    if (!isDrawer) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  });
}

export function useSidebar() {
  const { key } = useLocation();
  const isNarrow = useNarrowScreen();
  const [isOpen, setIsOpen] = useState(() => startsOpen(isNarrow));
  const isDrawer = isOpen && isNarrow;
  const change = (open: boolean) => {
    setIsOpen(open);
    if (!isNarrow) localStorage.setItem(SAVED_SIDEBAR, open ? "open" : "closed");
  };
  useEffect(() => setIsOpen(startsOpen(isNarrow)), [key, isNarrow]);
  useLayoutEffect(() => {
    document.documentElement.dataset.sidebar = isOpen ? "open" : "closed";
  }, [isOpen]);
  useSidebarFocus(isOpen);
  useEscape(isDrawer, () => change(false));
  return { isDrawer, open: () => change(true), close: () => change(false) };
}
