import type { FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import AgentFields from "./AgentFields";
import { saveAgent, type MyAgent } from "../../api/myAgents";
import { pickTools } from "../../words/agentWords";

function readAgent(form: HTMLFormElement): MyAgent {
  const data = new FormData(form);
  const tools = pickTools(data.getAll("tool").map(String));
  return { name: String(data.get("name")), description: String(data.get("description")), tools, instructions: String(data.get("instructions")) };
}

type AgentFormProps = { draft: MyAgent; setStatus: (text: string) => void; onSaved: () => void };

export default function AgentForm({ draft, setStatus, onSaved }: AgentFormProps) {
  const queryClient = useQueryClient();
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const answer = await saveAgent(readAgent(event.currentTarget)).then((saved) => saved.name, (problem: Error) => { setStatus(`ما انحفظ: ${problem.message}`); return ""; });
    if (!answer) return;
    setStatus(`حفظت @${answer}. تلقاه في قائمة @ بالمحادثة.`);
    queryClient.invalidateQueries({ queryKey: ["my-agents"] });
    onSaved();
  };
  return <form className="builder-form" onSubmit={save}><AgentFields draft={draft} /></form>;
}
