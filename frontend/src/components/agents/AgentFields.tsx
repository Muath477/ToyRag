import NameField from "../builder/NameField";
import { TOOL_CHOICES } from "../../words/agentWords";
import type { MyAgent } from "../../api/myAgents";

export default function AgentFields({ draft, editing, nameProblem }: { draft: MyAgent; editing: boolean; nameProblem: string }) {
  return (
    <>
      <NameField id="agent-name" startName={draft.name} example="trip-planner" fixed={editing} problem={nameProblem} />
      <label htmlFor="agent-description">وش يسوي</label>
      <input id="agent-description" name="description" required placeholder="يرتب لي رحلة يوم بيوم" defaultValue={draft.description} />
      <span className="field-label">الأدوات</span>
      <div className="choice-row">
        {TOOL_CHOICES.map((tool) => (
          <label key={tool.value}><input type="checkbox" name="tool" value={tool.value} defaultChecked={draft.tools.includes(tool.value)} /> {tool.label}</label>
        ))}
      </div>
      <label htmlFor="agent-instructions">التعليمات</label>
      <textarea id="agent-instructions" name="instructions" dir="auto" rows={8} required placeholder="أنت مخطط رحلات. اسأل عن المدينة والميزانية، ثم رتّب كل يوم." defaultValue={draft.instructions} />
    </>
  );
}
