import { Link } from "react-router";
import type { ChatModel } from "../../api/chat";
import { HEAVY_MODEL_NOTE, modelNoteText } from "../../words/chatWords";

export default function ModelNote({ model }: { model: ChatModel | null }) {
  return (
    <p className="model-note">
      <span id="model-note">{model ? modelNoteText(model.where, model.provider) : "ما فيه موديل للحين."}</span>{" "}
      {!model && <Link id="model-setup-link" to="/settings">افتح الإعدادات وجهّز موديل</Link>}
      {model?.heavy && <span className="heavy-note">{HEAVY_MODEL_NOTE}</span>}
    </p>
  );
}
