import { Link } from "react-router";
import BuilderRow from "../builder/BuilderRow";
import type { Workflow } from "../../api/workflows";
import { chatAddress } from "../../helpers/openInChat";
import { stepsSummary } from "../../words/workflowWords";

type WorkflowRowProps = { workflow: Workflow; onEdit: (workflow: Workflow) => void; onCopy: (workflow: Workflow) => void; onRemove: (name: string) => Promise<unknown> };

export default function WorkflowRow({ workflow, onEdit, onCopy, onRemove }: WorkflowRowProps) {
  const { name, mine } = workflow;
  const about = (
    <>
      <span className="row-note">{workflow.description}</span>
      <ol className="step-path">{stepsSummary(workflow).map((agent, index) => <li key={index} dir="ltr">{agent}</li>)}</ol>
    </>
  );
  const actions = (
    <>
      <Link className="small-button" to={chatAddress(`#${name}`)} aria-label={`شغّل ${name}`}>شغّله</Link>
      {mine && <button type="button" className="small-button" aria-label={`عدّل ${name}`} onClick={() => onEdit(workflow)}>عدّله</button>}
      {!mine && <button type="button" className="small-button" aria-label={`انسخ ${name}`} onClick={() => onCopy({ ...workflow, name: `${name}-mine`.slice(0, 40) })}>انسخه</button>}
    </>
  );
  return <BuilderRow title={`#${name}`} what={`الورك فلو ${name}`} about={about} actions={actions} onRemove={mine ? () => onRemove(name) : undefined} />;
}
