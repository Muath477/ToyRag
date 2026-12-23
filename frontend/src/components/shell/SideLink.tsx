import { NavLink, useLocation } from "react-router";
import Icon from "./Icon";
import { isChatPath, lastChatPath } from "../../helpers/lastChat";
import type { PageLink } from "../../words/shellWords";

export default function SideLink({ link }: { link: PageLink }) {
  const { pathname } = useLocation();
  const chatPath = isChatPath(pathname) ? pathname : lastChatPath();
  return (
    <NavLink className="side-link" to={link.href === "/" ? chatPath : link.href} end>
      <Icon name={link.icon} />
      {link.label}
    </NavLink>
  );
}
