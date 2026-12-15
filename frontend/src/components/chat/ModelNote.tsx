import { Link } from "react-router";
import type { ChatModel } from "../../api/chat";
import { modelNoteText } from "../../words/chatWords";

export default function ModelNote({ model }: { model: ChatModel | null }) {
  return (
    <p className="model-note">
      <span id="model-note">{model ? modelNoteText(model.where, model.provider) : "ما فيه موديل للحين."}</span>{" "}
      {!model && <Link id="model-setup-link" to="/settings">افتح الإعدادات وجهّز موديل</Link>}
    </p>
  );
}
