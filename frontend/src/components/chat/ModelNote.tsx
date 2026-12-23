import ModelTroubleNote from "./ModelTroubleNote";
import type { ChatModel } from "../../api/chat";
import { HEAVY_MODEL_NOTE, modelNoteText } from "../../words/chatWords";

export default function ModelNote({ model }: { model: ChatModel | null }) {
  if (!model) return <ModelTroubleNote />;
  return (
    <p className="model-note">
      <span id="model-note">{modelNoteText(model.where, model.provider)}</span>
      {model.heavy && <span className="heavy-note">{HEAVY_MODEL_NOTE}</span>}
    </p>
  );
}
