import Icon from "../shell/Icon";
import type { MenuRow } from "../../helpers/commandMenu";

type CommandMenuProps = { rows: MenuRow[]; onPick: (row: MenuRow) => void };

export default function CommandMenu({ rows, onPick }: CommandMenuProps) {
  if (rows.length === 0) return null;
  return (
    <ul className="slash-menu">
      {rows.map((row, index) => [
        row.group && row.group !== rows[index - 1]?.group && <li key={`group-${row.group}`} className="menu-group" role="presentation">{row.group}</li>,
        <li key={row.key}>
          <button type="button" className="menu-row" title={row.description} onClick={() => onPick(row)}>
            <Icon name={row.icon} />
            <span className="row-name">{row.name}</span>
            <span className="row-command" dir="ltr">{row.command}</span>
          </button>
        </li>,
      ])}
    </ul>
  );
}
