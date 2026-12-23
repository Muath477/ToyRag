import { Link } from "react-router";
import Brand from "./Brand";
import ChatHistory from "../chat/ChatHistory";
import Icon from "./Icon";
import IconButton from "./IconButton";
import SideLink from "./SideLink";
import ThemeButton from "./ThemeButton";
import UserRow from "./UserRow";
import { PAGE_LINKS, SETTINGS_LINK } from "../../words/shellWords";

type SidebarProps = { isDrawer: boolean; isBlocked: boolean; onClose: () => void };

export default function Sidebar({ isDrawer, isBlocked, onClose }: SidebarProps) {
  const drawerRole = isDrawer ? { role: "dialog", "aria-modal": true } : {};
  return (
    <aside id="sidebar" className="sidebar" aria-label="القائمة" inert={isBlocked} {...drawerRole}>
      <div className="sidebar-top">
        <Brand />
        <IconButton icon="panel" label="سكّر القائمة" className="close-sidebar" onClick={onClose} />
      </div>
      <Link className="new-chat" id="new-chat-button" to="/"><Icon name="plus" />محادثة جديدة</Link>
      <div className="sidebar-middle">
        <nav className="side-links" aria-label="الصفحات">
          {PAGE_LINKS.map((link) => <SideLink key={link.href} link={link} />)}
        </nav>
        <ChatHistory />
      </div>
      <div className="sidebar-bottom"><SideLink link={SETTINGS_LINK} /><ThemeButton /></div>
      <UserRow />
    </aside>
  );
}
