import { NavLink } from "react-router";
import Icon from "./Icon";
import type { PageLink } from "../../words/shellWords";

export default function SideLink({ link }: { link: PageLink }) {
  return (
    <NavLink className="side-link" to={link.href} end reloadDocument={!link.react}>
      <Icon name={link.icon} />
      {link.label}
    </NavLink>
  );
}
