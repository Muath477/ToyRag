import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import FormPanel from "../builder/FormPanel";
import ListState from "../builder/ListState";
import WorkflowFields from "./WorkflowFields";
import { useDraftSave } from "../../hooks/useDraftSave";
import { listStepChoices, saveWorkflow, type Workflow } from "../../api/workflows";
import { fillAgents } from "../../words/workflowWords";

type WorkflowFormProps = { draft: Workflow; editing: boolean; setStatus: (text: string) => void; onClose: () => void };

function readName(form: HTMLFormElement) {
  return String(new FormData(form).get("name"));
}

export default function WorkflowForm({ draft, editing, setStatus, onClose }: WorkflowFormProps) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["step-choices"], queryFn: listStepChoices });
  const [workflow, setWorkflow] = useState(draft);
  const { saving, problem, save } = useDraftSave((name) => {
    setStatus(`حفظت #${name}. اكتبه في المحادثة عشان تشغّله.`);
    queryClient.invalidateQueries({ queryKey: ["workflows"] });
    onClose();
  });
  const send = (form: HTMLFormElement) => save(saveWorkflow({ ...fillAgents(workflow, query.data!), name: readName(form) }, editing));
  return (
    <ListState query={query} isEmpty={!query.data} empty={null}>
      <FormPanel title={editing ? `تعدّل ${draft.name}` : "ورك فلو جديد"} saveLabel="احفظ الورك فلو" saving={saving} problem={problem.other} onSave={(event) => { event.preventDefault(); send(event.currentTarget); }} onCancel={onClose}>
        <WorkflowFields workflow={workflow} setWorkflow={setWorkflow} choices={query.data!} editing={editing} nameProblem={problem.name} />
      </FormPanel>
    </ListState>
  );
}
