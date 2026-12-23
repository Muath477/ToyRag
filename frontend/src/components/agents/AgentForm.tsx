import type { FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import FormPanel from "../builder/FormPanel";
import AgentFields from "./AgentFields";
import { useDraftSave } from "../../hooks/useDraftSave";
import { saveAgent, type MyAgent } from "../../api/myAgents";
import { pickTools } from "../../words/agentWords";

function readAgent(form: HTMLFormElement): MyAgent {
  const data = new FormData(form);
  const tools = pickTools(data.getAll("tool").map(String));
  return { name: String(data.get("name")), description: String(data.get("description")), tools, instructions: String(data.get("instructions")) };
}

type AgentFormProps = { draft: MyAgent; editing: boolean; setStatus: (text: string) => void; onClose: () => void };

export default function AgentForm({ draft, editing, setStatus, onClose }: AgentFormProps) {
  const queryClient = useQueryClient();
  const { saving, problem, save } = useDraftSave((name) => {
    setStatus(`حفظت @${name}. تلقاه في قائمة @ بالمحادثة.`);
    queryClient.invalidateQueries({ queryKey: ["my-agents"] });
    onClose();
  });
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save(saveAgent(readAgent(event.currentTarget), editing));
  };
  return (
    <FormPanel title={editing ? `تعدّل ${draft.name}` : "وكيل جديد"} saveLabel="احفظ الوكيل" saving={saving} problem={problem.other} onSave={send} onCancel={onClose}>
      <AgentFields draft={draft} editing={editing} nameProblem={problem.name} />
    </FormPanel>
  );
}
