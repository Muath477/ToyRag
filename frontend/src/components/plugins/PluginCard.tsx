import PluginTile from "./PluginTile";
import type { PluginCardInfo } from "../../api/plugins";

export default function PluginCard({ plugin, onOpen }: { plugin: PluginCardInfo; onOpen: () => void }) {
  return (
    <li>
      <button type="button" className="plugin-card" onClick={onOpen}>
        <PluginTile size="small" />
        <span className="card-text">
          <strong dir="ltr">{plugin.title || plugin.name}</strong>
          <span dir="auto">{plugin.description || "بدون وصف"}</span>
        </span>
        <span className={plugin.turnedOn ? "card-state on" : "card-state"}>{plugin.turnedOn ? "شغّال" : "مطفي"}</span>
      </button>
    </li>
  );
}
