import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import AgentForm from "../components/agents/AgentForm";
import AgentGallery from "../components/agents/AgentGallery";
import AgentList from "../components/agents/AgentList";
import PageStatus from "../components/builder/PageStatus";
import { useBuilderForm } from "../hooks/useBuilderForm";
import { EMPTY_AGENT } from "../words/agentWords";
import type { MyAgent } from "../api/myAgents";
import "../styles/page-frame.css";
import "../styles/builder.css";
import "../styles/builder-list.css";
import "../styles/builder-states.css";
import "../styles/load-state.css";
import "../styles/builder-steps.css";
import "../styles/builder-gallery.css";

export default function AgentsPage() {
  const [status, setStatus] = useState("");
  const form = useBuilderForm<MyAgent>(EMPTY_AGENT);
  return (
    <AppShell title="الوكلاء">
      <div className="page-frame">
        <header className="page-header">
          <div><h1>الوكلاء</h1><p>كل وكيل له وظيفة وحدة. جرّب واحد جاهز، أو اكتب وكيلك الخاص ويطلع لك في قائمة <code dir="ltr">@</code> وفي خطوات الورك فلو.</p></div>
          {!form.open && <button type="button" className="block-button" onClick={form.startNew}>وكيل جديد</button>}
        </header>
        {form.open && <AgentForm key={`${form.editing}/${form.draft.name}`} draft={form.draft} editing={form.editing} setStatus={setStatus} onClose={form.close} />}
        <AgentList onEdit={form.startEdit} setStatus={setStatus} />
        <AgentGallery />
        <PageStatus text={status} onClose={() => setStatus("")} />
      </div>
    </AppShell>
  );
}
