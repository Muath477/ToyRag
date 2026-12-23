import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { lastChatPath } from "../helpers/lastChat";

const BEHIND = "#sidebar, .top-bar";

function setBehind(asleep: boolean) {
  document.querySelectorAll(BEHIND).forEach((part) => part.toggleAttribute("inert", asleep));
}

function focusOpener(returnTo: string) {
  const sidebarOpen = document.documentElement.dataset.sidebar !== "closed";
  const sideLink = sidebarOpen ? "#sidebar a[href='/settings']" : ".open-sidebar";
  const opener = returnTo ? document.getElementById(returnTo) : null;
  (opener || document.querySelector<HTMLElement>(sideLink))?.focus();
}

function useEscape(close: () => void) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) close();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  });
}

export function useSettingsDialog() {
  const dialog = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo: string = location.state?.returnTo || "";
  const close = () => (location.key === "default" ? navigate(lastChatPath()) : navigate(-1));
  useEscape(close);
  useEffect(() => {
    setBehind(true);
    dialog.current?.focus();
    return () => {
      setBehind(false);
      focusOpener(returnTo);
    };
  }, [returnTo]);
  return { dialog, close };
}
