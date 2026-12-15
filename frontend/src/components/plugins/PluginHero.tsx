import PluginTile from "./PluginTile";
import { describeAge } from "../../helpers/pluginAge";
import { describeMeta } from "../../helpers/pluginParts";
import type { PluginDetails, PluginPart } from "../../api/plugins";

export default function PluginHero({ details, part }: { details: PluginDetails; part: PluginPart }) {
  const pieces = describeMeta(part, details.changedAt ? describeAge(details.changedAt) : "");
  return (
    <header className="plugin-hero">
      <PluginTile size="big" />
      <h2 dir="ltr">{part.name}</h2>
      <p className="plugin-meta">
        {pieces.map((piece, index) => <span key={piece}>{index > 0 && " · "}<bdi>{piece}</bdi></span>)}
      </p>
    </header>
  );
}
