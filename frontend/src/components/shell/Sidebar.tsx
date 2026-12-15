import type { ReactNode } from "react";
import { Link } from "react-router";
import Brand from "./Brand";
import Icon from "./Icon";
import IconButton from "./IconButton";
import SideLink from "./SideLink";
import ThemeButton from "./ThemeButton";
import UserRow from "./UserRow";
import { setSidebar } from "../../hooks/useSidebar";
import { PAGE_LINKS, SETTINGS_LINK } from "../../words/shellWords";

export default function Sidebar({ children }: { children?: ReactNode }) {
  return (
    <aside id="sidebar" className="sidebar" aria-label="القائمة">
      <div className="sidebar-top">
        <Brand />
        <IconButton icon="panel" label="سكّر القائمة" onClick={() => setSidebar("closed")} />
      </div>
      <Link className="new-chat" id="new-chat-button" to="/" reloadDocument><Icon name="plus" />محادثة جديدة</Link>
      <nav className="side-links" aria-label="الصفحات">
        {PAGE_LINKS.map((link) => <SideLink key={link.href} link={link} />)}
      </nav>
      {children}
      <div className="sidebar-bottom"><SideLink link={SETTINGS_LINK} /><ThemeButton /></div>
      <UserRow />
    </aside>
  );
}
