import NameField from "../builder/NameField";
import StepList from "./StepList";
import { EMPTY_STEP } from "../../words/workflowWords";
import type { StepChoices, Workflow, WorkflowStep } from "../../api/workflows";

type WorkflowFieldsProps = { workflow: Workflow; setWorkflow: (workflow: Workflow) => void; choices: StepChoices; editing: boolean; nameProblem: string };

export default function WorkflowFields({ workflow, setWorkflow, choices, editing, nameProblem }: WorkflowFieldsProps) {
  const setSteps = (steps: WorkflowStep[]) => setWorkflow({ ...workflow, steps });
  return (
    <>
      <NameField id="workflow-name" startName={workflow.name} example="my-report" fixed={editing} problem={nameProblem} />
      <label htmlFor="workflow-description">وش يسوي</label>
      <input id="workflow-description" placeholder="يبحث ثم يكتب تقرير" value={workflow.description} onChange={(event) => setWorkflow({ ...workflow, description: event.target.value })} />
      <span className="field-label">الخطوات</span>
      <div className="field-box">
        <StepList steps={workflow.steps} choices={choices} setSteps={setSteps} />
        <button className="small-button" type="button" onClick={() => setSteps([...workflow.steps, EMPTY_STEP])}>أضف خطوة</button>
      </div>
    </>
  );
}
