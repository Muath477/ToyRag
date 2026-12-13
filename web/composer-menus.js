import { loadSlashMenu, updateSlashMenu, pickFirstSkill } from "/static/slash-menu.js";
import { loadAgentMenu, updateAgentMenu, pickFirstAgent } from "/static/agent-menu.js";
import { loadWorkflowMenu, updateWorkflowMenu, pickFirstWorkflow } from "/static/workflow-menu.js";

export function loadComposerMenus() {
  loadSlashMenu();
  loadAgentMenu();
  loadWorkflowMenu();
}

export function updateComposerMenus() {
  updateSlashMenu();
  updateAgentMenu();
  updateWorkflowMenu();
}

export function pickFromComposerMenus() {
  return pickFirstSkill() || pickFirstAgent() || pickFirstWorkflow();
}
