import { useEffect, type ReactNode } from "react";
import IconButton from "./IconButton";
import Sidebar from "./Sidebar";
import { setSidebar, useSidebar } from "../../hooks/useSidebar";

type AppShellProps = { title: string; children: ReactNode; sidebarExtra?: ReactNode; mainClass?: string };

export default function AppShell({ title, children, sidebarExtra, mainClass = "page" }: AppShellProps) {
  useSidebar();
  useEffect(() => {
    document.title = `${title} · Toyrag`;
  }, [title]);
  return (
    <>
      <Sidebar>{sidebarExtra}</Sidebar>
      <main className={mainClass}>
        <div className="top-bar"><IconButton icon="panel" label="افتح القائمة" className="open-sidebar" onClick={() => setSidebar("open")} /></div>
        {children}
      </main>
      <div className="sidebar-scrim" onClick={() => setSidebar("closed")} />
    </>
  );
}
