import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listWorkflows, removeWorkflow, type Workflow } from "../../api/workflows";
import { openInChat } from "../../helpers/openInChat";
import { stepsSummary } from "../../words/workflowWords";

type RowProps = { workflow: Workflow; onEdit: (workflow: Workflow) => void; onRemove: () => void };

function WorkflowRow({ workflow, onEdit, onRemove }: RowProps) {
  return (
    <li>
      <div><strong dir="ltr">#{workflow.name}</strong><span className="row-note">{workflow.description}{stepsSummary(workflow).map((agent, index) => <span key={index}>{index === 0 ? " · " : " ← "}<bdi>{agent}</bdi></span>)}</span></div>
      <button type="button" className="small-button" onClick={() => openInChat(`#${workflow.name}`)}>شغّله</button>
      {workflow.mine && <button type="button" className="small-button" onClick={() => onEdit(workflow)}>عدّله</button>}
      {workflow.mine && <button type="button" className="remove-button" onClick={onRemove}>احذفه</button>}
      {!workflow.mine && <button type="button" className="small-button" onClick={() => onEdit({ ...workflow, name: `${workflow.name}-mine` })}>انسخه</button>}
    </li>
  );
}

export default function WorkflowList({ onEdit, setStatus }: { onEdit: (workflow: Workflow) => void; setStatus: (text: string) => void }) {
  const queryClient = useQueryClient();
  const { data: workflows = [] } = useQuery({ queryKey: ["workflows"], queryFn: listWorkflows });
  const remove = async (name: string) => {
    await removeWorkflow(name).catch(() => null);
    setStatus(`حذفت #${name}.`);
    queryClient.invalidateQueries({ queryKey: ["workflows"] });
  };
  return <ul className="builder-list">{workflows.map((workflow) => <WorkflowRow key={workflow.name} workflow={workflow} onEdit={onEdit} onRemove={() => remove(workflow.name)} />)}</ul>;
}
