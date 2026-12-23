import { Link } from "react-router";
import ModelOptions from "./ModelOptions";
import type { ChosenModel } from "../../hooks/useChosenModel";
import { useModelTrouble } from "../../hooks/useModelTrouble";
import { OLLAMA_PANEL_TEXT } from "../../words/modelTroubleWords";

type ModelPanelProps = { model: ChosenModel; onPicked: () => void };

export default function ModelPanel({ model, onPicked }: ModelPanelProps) {
  const { trouble } = useModelTrouble();
  const pick = (id: string) => {
    model.choose(id);
    onPicked();
  };
  return (
    <div id="model-panel" className="model-panel">
      {trouble === "ollama" && <p className="model-panel-note">{OLLAMA_PANEL_TEXT}</p>}
      <ModelOptions models={model.models} chosenId={model.chosen?.id || ""} onPick={pick} />
      <Link className="model-panel-link" to="/settings?open=local" state={{ returnTo: "model-button" }}>نزّل موديل على جهازك أو أضف مفتاح API</Link>
    </div>
  );
}
