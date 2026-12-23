import { Link } from "react-router";
import { readSavedModel } from "../../hooks/useChosenModel";
import { useModelTrouble } from "../../hooks/useModelTrouble";
import { canRetry, modelTroubleText } from "../../words/modelTroubleWords";
import "../../styles/model-trouble.css";

export default function ModelTroubleNote() {
  const { trouble, retry, retrying } = useModelTrouble();
  return (
    <p className="model-note" data-trouble={trouble}>
      <span id="model-note" role="status">{modelTroubleText(trouble, readSavedModel())}</span>{" "}
      {canRetry(trouble) && <button type="button" className="note-button" disabled={retrying} onClick={retry}>جرّب الحين</button>}
      {trouble === "empty" && <Link id="model-setup-link" to="/settings?open=local" state={{ returnTo: "model-button" }}>نزّل أول موديل</Link>}
    </p>
  );
}
