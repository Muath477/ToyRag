import type { StepChoices, Workflow, WorkflowStep } from "../api/workflows";

export const EMPTY_STEP: WorkflowStep = { agent: "", model: "", mcp: [], task: "" };
export const EMPTY_WORKFLOW: Workflow = { name: "", description: "", steps: [EMPTY_STEP] };

export function modelOptions(choices: StepChoices) {
  const options = [{ value: "", label: "موديل المحادثة" }];
  for (const model of choices.models) {
    options.push({ value: model.id, label: `${model.id} (${model.where === "local" ? "على جهازك" : "API"})` });
  }
  return options;
}

export function fillAgents(workflow: Workflow, choices: StepChoices) {
  const firstAgent = choices.agents[0]?.name || "";
  return { ...workflow, steps: workflow.steps.map((step) => ({ ...step, agent: step.agent || firstAgent })) };
}

export function stepsSummary(workflow: Workflow) {
  return workflow.steps.map((step) => `@${step.agent}`);
}
