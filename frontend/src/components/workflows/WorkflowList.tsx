import { useQuery, useQueryClient } from "@tanstack/react-query";
import ListState from "../builder/ListState";
import WorkflowRow from "./WorkflowRow";
import { listWorkflows, removeWorkflow, type Workflow } from "../../api/workflows";

type WorkflowListProps = { onEdit: (workflow: Workflow) => void; onCopy: (workflow: Workflow) => void; setStatus: (text: string) => void };

export default function WorkflowList({ onEdit, onCopy, setStatus }: WorkflowListProps) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["workflows"], queryFn: listWorkflows });
  const all = query.data || [];
  const workflows = [...all.filter((workflow) => workflow.mine), ...all.filter((workflow) => !workflow.mine)];
  const remove = async (name: string) => {
    const status = await removeWorkflow(name).then(() => `حذفت #${name}.`, (problem: Error) => `ما انحذف #${name}: ${problem.message}`);
    setStatus(status);
    await queryClient.invalidateQueries({ queryKey: ["workflows"] });
  };
  return (
    <ListState query={query} isEmpty={workflows.length === 0} empty={<p className="empty-note">ما فيه ورك فلو للحين. اضغط «ورك فلو جديد» وابدأ بأول واحد.</p>}>
      <ul className="builder-list">{workflows.map((workflow) => <WorkflowRow key={workflow.name} workflow={workflow} onEdit={onEdit} onCopy={onCopy} onRemove={remove} />)}</ul>
    </ListState>
  );
}
