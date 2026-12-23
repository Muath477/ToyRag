import { useQuery } from "@tanstack/react-query";
import ListState from "../builder/ListState";
import PluginCard from "./PluginCard";
import { listPlugins, type PluginCardInfo } from "../../api/plugins";

export default function PluginList({ onOpen }: { onOpen: (plugin: PluginCardInfo) => void }) {
  const query = useQuery({ queryKey: ["plugins"], queryFn: listPlugins });
  const plugins = query.data || [];
  return (
    <section aria-label="البلوقنات المرفوعة">
      <ListState query={query} isEmpty={plugins.length === 0} empty={<p className="empty-note">ما فيه بلوقنات للحين. ارفع أول واحد.</p>}>
        <ul className="plugin-grid">
          {plugins.map((plugin) => <PluginCard key={`${plugin.name}/${plugin.part || ""}`} plugin={plugin} onOpen={() => onOpen(plugin)} />)}
        </ul>
      </ListState>
    </section>
  );
}
