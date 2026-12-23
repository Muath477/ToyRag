import type { ReactNode } from "react";
import SaveNote from "./SaveNote";
import { addReadyServer } from "../../api/mcpServers";
import { useSaveServer } from "../../hooks/useSaveServer";
import { READY_SERVERS, type ReadyKind } from "../../words/mcpWords";

export default function ReadyServerBox({ kind, children }: { kind: ReadyKind; children?: ReactNode }) {
  const { saving, result, save } = useSaveServer();
  const box = READY_SERVERS[kind];
  return (
    <section className="ready-box" aria-label={box.title}>
      <h2>{box.title}</h2>
      <p>{box.text}</p>
      {children}
      <button className="quiet-button" type="button" disabled={saving} onClick={() => save(addReadyServer(kind), box.name)}>
        {saving ? "أحفظ..." : box.button}
      </button>
      <SaveNote result={result} />
    </section>
  );
}
