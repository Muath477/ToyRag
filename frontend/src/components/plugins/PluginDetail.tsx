import { useQuery } from "@tanstack/react-query";
import Icon from "../shell/Icon";
import PluginFooter from "./PluginFooter";
import PluginHero from "./PluginHero";
import PluginTabs from "./PluginTabs";
import { getPluginDetails, type PluginCardInfo } from "../../api/plugins";
import { mainPart } from "../../helpers/pluginParts";
import { CANT_READ_PLUGIN, NOT_A_PLUGIN } from "../../words/pluginWords";

export default function PluginDetail({ plugin, onBack }: { plugin: PluginCardInfo; onBack: () => void }) {
  const details = useQuery({ queryKey: ["plugin", plugin.name, plugin.part], queryFn: () => getPluginDetails(plugin.name, plugin.part) });
  const data = details.data;
  const empty = data && data.parts.length === 0 && data.looseSkills.length === 0;
  return (
    <section id="plugin-detail" className="plugin-detail" aria-live="polite">
      <button type="button" className="back-button" onClick={onBack} autoFocus><Icon name="back" />رجوع للبلوقنات</button>
      {details.isError && CANT_READ_PLUGIN}
      {empty && <p className="not-plugin">{NOT_A_PLUGIN}</p>}
      {data && <div className="part-view"><PluginHero details={data} part={mainPart(data)} /><PluginTabs details={data} part={mainPart(data)} /></div>}
      {data && <PluginFooter details={data} onDeleted={onBack} />}
    </section>
  );
}
