import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import EngineOption from "./EngineOption";
import { chooseEngine, readEngine, type EngineName } from "../../api/settings";
import { ENGINE_NAMES, engineStatusText } from "../../words/engineWords";

export default function EnginePanel({ ram }: { ram: number }) {
  const queryClient = useQueryClient();
  const { data: state, isError } = useQuery({ queryKey: ["engine"], queryFn: readEngine });
  const [problem, setProblem] = useState("");
  const pick = (engine: EngineName) =>
    chooseEngine(engine).then((saved) => { setProblem(""); queryClient.setQueryData(["engine"], saved); }, () => setProblem("ما قدرت أغيّر المحرّك، جرّب مرة ثانية."));
  const engines = Object.keys(ENGINE_NAMES) as EngineName[];
  return (
    <section className="panel" aria-labelledby="engine-title">
      <h2 id="engine-title">المحرّك</h2>
      <div className="engine-choices" role="radiogroup" aria-labelledby="engine-title">
        {state && engines.map((engine) => <EngineOption key={engine} engine={engine} state={state} ram={ram} onPick={pick} />)}
      </div>
      <p className="quiet-text" role="status">{problem || engineStatusText(state, isError)}</p>
    </section>
  );
}
