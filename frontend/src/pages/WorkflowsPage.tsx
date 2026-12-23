import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import PageStatus from "../components/builder/PageStatus";
import WorkflowForm from "../components/workflows/WorkflowForm";
import WorkflowList from "../components/workflows/WorkflowList";
import { useBuilderForm } from "../hooks/useBuilderForm";
import { EMPTY_WORKFLOW } from "../words/workflowWords";
import "../styles/page-frame.css";
import "../styles/builder.css";
import "../styles/builder-list.css";
import "../styles/builder-states.css";
import "../styles/load-state.css";
import "../styles/builder-steps.css";

export default function WorkflowsPage() {
  const [status, setStatus] = useState("");
  const form = useBuilderForm(EMPTY_WORKFLOW);
  return (
    <AppShell title="الورك فلو">
      <div className="page-frame">
        <header className="page-header">
          <div><h1>الورك فلو</h1><p>كل ورك فلو خطوات بالترتيب. كل خطوة لها وكيل وموديل وسيرفرات MCP، وناتجها يدخل للخطوة اللي بعدها. شغّله في المحادثة بكتابة <code dir="ltr">#</code> واسمه.</p></div>
          {!form.open && <button type="button" className="block-button" onClick={form.startNew}>ورك فلو جديد</button>}
        </header>
        {form.open && <WorkflowForm key={`${form.editing}/${form.draft.name}`} draft={form.draft} editing={form.editing} setStatus={setStatus} onClose={form.close} />}
        <WorkflowList onEdit={form.startEdit} onCopy={form.startCopy} setStatus={setStatus} />
        <PageStatus text={status} onClose={() => setStatus("")} />
      </div>
    </AppShell>
  );
}
