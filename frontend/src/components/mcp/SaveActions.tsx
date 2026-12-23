import SaveNote from "./SaveNote";
import type { SaveResult } from "../../hooks/useSaveServer";

type SaveActionsProps = { saving: boolean; result: SaveResult; onReplace: () => void };

export default function SaveActions({ saving, result, onReplace }: SaveActionsProps) {
  return (
    <div className="mcp-actions">
      <button className="block-button" type="submit" disabled={saving}>{saving ? "أحفظ..." : "أضف السيرفر"}</button>
      {result.isTaken && <button className="quiet-button" type="button" disabled={saving} onClick={onReplace}>استبدل القديم</button>}
      <SaveNote result={result} />
    </div>
  );
}
