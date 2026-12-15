import { useQuery } from "@tanstack/react-query";
import PluginCard from "./PluginCard";
import { listPlugins, type PluginCardInfo } from "../../api/plugins";

export default function PluginList({ onOpen }: { onOpen: (plugin: PluginCardInfo) => void }) {
  const { data: plugins = [], isPending } = useQuery({ queryKey: ["plugins"], queryFn: listPlugins });
  return (
    <section aria-label="البلوقنات المرفوعة">
      <ul className="plugin-grid">
        {plugins.map((plugin) => <PluginCard key={`${plugin.name}/${plugin.part || ""}`} plugin={plugin} onOpen={() => onOpen(plugin)} />)}
      </ul>
      {!isPending && plugins.length === 0 && <p className="empty-note">ما فيه بلوقنات للحين. ارفع أول واحد.</p>}
    </section>
  );
}
