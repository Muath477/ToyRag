import StepList from "./StepList";
import { EMPTY_STEP } from "../../words/workflowWords";
import type { StepChoices, Workflow, WorkflowStep } from "../../api/workflows";

type WorkflowFieldsProps = { workflow: Workflow; setWorkflow: (workflow: Workflow) => void; choices: StepChoices };

export default function WorkflowFields({ workflow, setWorkflow, choices }: WorkflowFieldsProps) {
  const setSteps = (steps: WorkflowStep[]) => setWorkflow({ ...workflow, steps });
  return (
    <>
      <label htmlFor="workflow-name">الاسم</label>
      <input id="workflow-name" dir="ltr" required pattern="[a-z0-9][a-z0-9\-]{1,39}" placeholder="my-report" value={workflow.name} autoFocus={Boolean(workflow.name)} onChange={(event) => setWorkflow({ ...workflow, name: event.target.value })} />
      <label htmlFor="workflow-description">وش يسوي</label>
      <input id="workflow-description" placeholder="يبحث ثم يكتب تقرير" value={workflow.description} onChange={(event) => setWorkflow({ ...workflow, description: event.target.value })} />
      <span className="field-label">الخطوات</span>
      <StepList steps={workflow.steps} choices={choices} setSteps={setSteps} />
      <div className="form-actions">
        <button className="small-button" type="button" onClick={() => setSteps([...workflow.steps, EMPTY_STEP])}>أضف خطوة</button>
        <button className="block-button" type="submit">احفظ الورك فلو</button>
      </div>
    </>
  );
}
