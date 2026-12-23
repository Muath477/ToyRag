import { useQuery } from "@tanstack/react-query";
import Icon from "../shell/Icon";
import LoadProblem from "../builder/LoadProblem";
import PluginFooter from "./PluginFooter";
import PluginHero from "./PluginHero";
import PluginTabs from "./PluginTabs";
import { getPluginDetails, type PluginCardInfo } from "../../api/plugins";
import { mainPart } from "../../helpers/pluginParts";
import { CANT_READ_PLUGIN, NOT_A_PLUGIN } from "../../words/pluginWords";

type PluginDetailProps = { plugin: PluginCardInfo; setStatus: (text: string) => void; onBack: () => void };

export default function PluginDetail({ plugin, setStatus, onBack }: PluginDetailProps) {
  const details = useQuery({ queryKey: ["plugin", plugin.name, plugin.part], queryFn: () => getPluginDetails(plugin.name, plugin.part) });
  const data = details.data;
  const empty = data && data.parts.length === 0 && data.looseSkills.length === 0;
  return (
    <section className="plugin-detail" aria-label={plugin.title || plugin.name}>
      <button type="button" className="back-button" onClick={onBack} autoFocus><Icon name="back" />رجوع للبلوقنات</button>
      {details.isPending && <p className="quiet-text" role="status">جاري التحميل...</p>}
      {details.isError && !data && <LoadProblem title={CANT_READ_PLUGIN} text={details.error.message} onRetry={() => details.refetch()} />}
      {empty && <p className="not-plugin">{NOT_A_PLUGIN}</p>}
      {data && <div className="part-view"><PluginHero details={data} part={mainPart(data)} /><PluginTabs details={data} part={mainPart(data)} /></div>}
      {data && <PluginFooter details={data} setStatus={setStatus} onDeleted={onBack} />}
    </section>
  );
}
