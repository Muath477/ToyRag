import { Link } from "react-router";
import ModelOptions from "./ModelOptions";
import type { ChosenModel } from "../../hooks/useChosenModel";

type ModelPanelProps = { model: ChosenModel; onPicked: () => void };

export default function ModelPanel({ model, onPicked }: ModelPanelProps) {
  const pick = (id: string) => {
    model.choose(id);
    onPicked();
  };
  return (
    <div id="model-panel" className="model-panel">
      <ModelOptions models={model.models} chosenId={model.chosen?.id || ""} onPick={pick} />
      <Link className="model-panel-link" to="/settings">نزّل موديل لوكل أو أضف مفتاح API</Link>
    </div>
  );
}
