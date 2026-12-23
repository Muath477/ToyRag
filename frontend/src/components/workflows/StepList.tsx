import StepRow from "./StepRow";
import type { StepChoices, WorkflowStep } from "../../api/workflows";

type StepListProps = { steps: WorkflowStep[]; choices: StepChoices; setSteps: (steps: WorkflowStep[]) => void };

export default function StepList({ steps, choices, setSteps }: StepListProps) {
  const firstAgent = choices.agents[0]?.name || "";
  const changeStep = (place: number, step: WorkflowStep) => setSteps(steps.map((each, index) => (index === place ? step : each)));
  const removeStep = (place: number) => setSteps(steps.filter((_, index) => index !== place));
  return (
    <ol className="step-list">
      {steps.map((step, index) => <StepRow key={index} step={{ ...step, agent: step.agent || firstAgent }} choices={choices} onChange={(changed) => changeStep(index, changed)} onRemove={steps.length > 1 ? () => removeStep(index) : undefined} />)}
    </ol>
  );
}
