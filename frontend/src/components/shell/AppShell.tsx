import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router";
import IconButton from "./IconButton";
import Sidebar from "./Sidebar";
import { useSidebar } from "../../hooks/useSidebar";
import { keepLastChat } from "../../helpers/lastChat";
import "../../styles/drawer.css";

type AppShellProps = { title: string; children: ReactNode; mainClass?: string };

export default function AppShell({ title, children, mainClass = "page" }: AppShellProps) {
  const { pathname } = useLocation();
  const { isDrawer, open, close } = useSidebar();
  useEffect(() => {
    document.title = `${title} · Toyrag`;
  }, [title]);
  useEffect(() => keepLastChat(pathname), [pathname]);
  return (
    <>
      <Sidebar isDrawer={isDrawer} isBlocked={pathname === "/settings" && !isDrawer} onClose={close} />
      <main className={mainClass} inert={isDrawer}>
        <div className="top-bar"><IconButton icon="panel" label="افتح القائمة" className="open-sidebar" onClick={open} /></div>
        {children}
      </main>
      <div className="sidebar-scrim" onClick={close} />
    </>
  );
}
