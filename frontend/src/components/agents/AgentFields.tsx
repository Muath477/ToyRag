import { TOOL_CHOICES } from "../../words/agentWords";
import type { MyAgent } from "../../api/myAgents";

export default function AgentFields({ draft }: { draft: MyAgent }) {
  return (
    <>
      <label htmlFor="agent-name">الاسم</label>
      <input id="agent-name" name="name" dir="ltr" required pattern="[a-z0-9][a-z0-9\-]{1,39}" placeholder="trip-planner" defaultValue={draft.name} autoFocus={Boolean(draft.name)} />
      <label htmlFor="agent-description">وش يسوي</label>
      <input id="agent-description" name="description" required placeholder="يرتب لي رحلة يوم بيوم" defaultValue={draft.description} />
      <span className="field-label">الأدوات</span>
      <div className="choice-row">
        {TOOL_CHOICES.map((tool) => (
          <label key={tool.value}><input type="checkbox" name="tool" value={tool.value} defaultChecked={draft.tools.includes(tool.value)} /> {tool.label}</label>
        ))}
      </div>
      <label htmlFor="agent-instructions">التعليمات</label>
      <textarea id="agent-instructions" name="instructions" rows={8} required placeholder="You are a trip planner. ..." defaultValue={draft.instructions} />
      <button className="block-button" type="submit">احفظ الوكيل</button>
    </>
  );
}
