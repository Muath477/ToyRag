import Icon from "../shell/Icon";
import type { PluginItem } from "../../api/plugins";
import type { PluginSection } from "../../words/pluginWords";

type ItemListProps = { items: PluginItem[]; section: PluginSection; openFile: (path: string) => void };

export default function ItemList({ items, section, openFile }: ItemListProps) {
  return (
    <>
      <p className="items-hint">{section.hint}</p>
      <ul className="item-list">
        {items.map((item) => (
          <li key={item.name}>
            <button type="button" disabled={!item.path} onClick={() => item.path && openFile(item.path)}>
              <span className="item-tile"><Icon name={section.icon} /></span>
              <span className="item-text"><strong dir="ltr">{`${section.mark}${item.name}`}</strong><span dir="auto">{item.description || "بدون وصف"}</span></span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
