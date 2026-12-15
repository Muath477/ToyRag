import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import WorkflowFields from "./WorkflowFields";
import { listStepChoices, saveWorkflow, type Workflow } from "../../api/workflows";
import { fillAgents } from "../../words/workflowWords";

type WorkflowFormProps = { draft: Workflow; setStatus: (text: string) => void; onSaved: () => void };

export default function WorkflowForm({ draft, setStatus, onSaved }: WorkflowFormProps) {
  const queryClient = useQueryClient();
  const { data: choices } = useQuery({ queryKey: ["step-choices"], queryFn: listStepChoices });
  const [workflow, setWorkflow] = useState(draft);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    const answer = await saveWorkflow(fillAgents(workflow, choices!)).then(
      (saved) => saved.name,
      (problem: Error) => { setStatus(`ما انحفظ: ${problem.message}`); return ""; },
    );
    if (!answer) return;
    setStatus(`حفظت #${answer}. اكتبه في المحادثة عشان تشغله.`);
    queryClient.invalidateQueries({ queryKey: ["workflows"] });
    onSaved();
  };
  if (!choices) return null;
  return <form className="builder-form" onSubmit={save}><WorkflowFields workflow={workflow} setWorkflow={setWorkflow} choices={choices} /></form>;
}
