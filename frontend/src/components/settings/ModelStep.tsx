import SearchPicker from "../picker/SearchPicker";
import type { AddModel } from "../../hooks/useAddModel";
import { MODEL_PICKER } from "../../words/providerWords";

export default function ModelStep({ adding }: { adding: AddModel }) {
  return (
    <div className="dialog-step model-step">
      <h3 className="step-title">الموديل</h3>
      <SearchPicker key={adding.modelRound} settings={MODEL_PICKER} groups={adding.models} emptyText={adding.modelEmpty} startOpen={adding.modelOpen} onPick={adding.pickModel} />
    </div>
  );
}
