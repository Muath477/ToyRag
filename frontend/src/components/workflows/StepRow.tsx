import StepServers from "./StepServers";
import { modelOptions } from "../../words/workflowWords";
import type { StepChoices, WorkflowStep } from "../../api/workflows";

type StepRowProps = { step: WorkflowStep; choices: StepChoices; onChange: (step: WorkflowStep) => void; onRemove: () => void };

export default function StepRow({ step, choices, onChange, onRemove }: StepRowProps) {
  const change = (part: Partial<WorkflowStep>) => onChange({ ...step, ...part });
  return (
    <li className="step-row">
      <label>الوكيل<select value={step.agent} onChange={(event) => change({ agent: event.target.value })}>
        {choices.agents.map((agent) => <option key={agent.name} value={agent.name}>@{agent.name}</option>)}
      </select></label>
      <label>الموديل<select value={step.model} onChange={(event) => change({ model: event.target.value })}>
        {modelOptions(choices).map((model) => <option key={model.value} value={model.value}>{model.label}</option>)}
      </select></label>
      <StepServers servers={choices.servers} chosen={step.mcp} onChange={(mcp) => change({ mcp })} />
      <label>وش دورها<input value={step.task} placeholder="Check the facts from the previous step" onChange={(event) => change({ task: event.target.value })} /></label>
      <button type="button" className="remove-button" onClick={onRemove}>شيل الخطوة</button>
    </li>
  );
}
