import { useQuery } from "@tanstack/react-query";
import { readEngine } from "../../api/settings";
import { runLine, contextLine } from "../../words/runWords";
import type { Run } from "../../hooks/useRunMeter";
import type { ChosenModel } from "../../hooks/useChosenModel";

export default function RunMeter({ model, run }: { model: ChosenModel; run: Run }) {
  const engine = useQuery({ queryKey: ["engine"], queryFn: readEngine });
  const chosen = model.chosen;
  if (!chosen) return null;
  const here = chosen.where === "local";
  return (
    <div className="run-meter" dir="ltr">
      <span className="run-where" title={chosen.id} data-here={here ? "yes" : "no"}>
        <span className="run-mark" />
        <bdi>{chosen.id}</bdi>
      </span>
      <span className="run-fact">{here ? "على جهازك" : "يخرج للـ API"}</span>
      {here && engine.data ? <span className="run-fact" dir="rtl">{contextLine(engine.data.context)}</span> : null}
      {engine.data ? <span className="run-fact">{engine.data.engine}</span> : null}
      <span className="run-rate" dir="rtl">{runLine(run)}</span>
    </div>
  );
}
