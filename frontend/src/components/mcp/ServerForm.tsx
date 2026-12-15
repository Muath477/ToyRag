import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import ServerFields from "./ServerFields";
import { addServer } from "../../api/mcpServers";
import { addedText } from "../../words/mcpWords";

function readForm(form: HTMLFormElement, kind: string) {
  const data = new FormData(form);
  const name = String(data.get("name"));
  return kind === "command" ? { name, command: String(data.get("command")) } : { name, url: String(data.get("url")) };
}

export default function ServerForm({ setStatus }: { setStatus: (text: string) => void }) {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState("url");
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const saved = await addServer(readForm(form, kind)).then((answer) => answer.name, (problem: Error) => { setStatus(`ما انضاف: ${problem.message}`); return ""; });
    if (!saved) return;
    setStatus(addedText(saved));
    form.reset();
    setKind("url");
    queryClient.invalidateQueries({ queryKey: ["mcp-servers"] });
  };
  return <form className="mcp-form" onSubmit={save}><ServerFields kind={kind} setKind={setKind} /></form>;
}
