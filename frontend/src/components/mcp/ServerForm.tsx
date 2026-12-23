import { useRef, useState, type FormEvent } from "react";
import SaveActions from "./SaveActions";
import ServerFields from "./ServerFields";
import { addServer } from "../../api/mcpServers";
import { useSaveServer } from "../../hooks/useSaveServer";

function readForm(form: HTMLFormElement, kind: string) {
  const data = new FormData(form);
  return { name: String(data.get("name")), [kind]: String(data.get(kind)) };
}

export default function ServerForm() {
  const formBox = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState("url");
  const refused = useRef({ name: "" });
  const { saving, result, save } = useSaveServer();
  const send = async (replace: boolean) => {
    const fields = replace ? refused.current : readForm(formBox.current!, kind);
    refused.current = fields;
    const saved = await save(addServer(replace ? { ...fields, replace } : fields));
    if (saved) formBox.current?.reset();
  };
  const submit = (event: FormEvent) => { event.preventDefault(); send(false); };
  return (
    <form ref={formBox} className="mcp-form" onSubmit={submit} aria-labelledby="add-server">
      <h2 id="add-server">أضف سيرفر ثاني</h2>
      <ServerFields kind={kind} setKind={setKind} />
      <SaveActions saving={saving} result={result} onReplace={() => send(true)} />
    </form>
  );
}
