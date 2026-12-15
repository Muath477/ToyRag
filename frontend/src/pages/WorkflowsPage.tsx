import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import BuilderDrawer from "../components/builder/BuilderDrawer";
import WorkflowForm from "../components/workflows/WorkflowForm";
import WorkflowList from "../components/workflows/WorkflowList";
import { EMPTY_WORKFLOW } from "../words/workflowWords";
import type { Workflow } from "../api/workflows";
import "../styles/builder.css";
import "../styles/builder-steps.css";

export default function WorkflowsPage() {
  const [status, setStatus] = useState("");
  const [drawer, setDrawer] = useState({ open: false, draft: EMPTY_WORKFLOW, round: 0 });
  const edit = (workflow: Workflow) => setDrawer({ open: true, draft: workflow, round: drawer.round + 1 });
  const saved = () => setDrawer({ open: true, draft: EMPTY_WORKFLOW, round: drawer.round + 1 });
  return (
    <AppShell title="الورك فلو">
      <div className="page-body">
        <header className="page-header"><div><h1>الورك فلو</h1><p>كل ورك فلو خطوات بالترتيب. كل خطوة لها وكيل وموديل وسيرفرات MCP، وناتجها يدخل للخطوة اللي بعدها. شغّله في المحادثة بكتابة <code dir="ltr">#</code> واسمه.</p></div></header>
        <BuilderDrawer label="ورك فلو جديد" open={drawer.open} setOpen={(open) => setDrawer({ ...drawer, open })}>
          <WorkflowForm key={drawer.round} draft={drawer.draft} setStatus={setStatus} onSaved={saved} />
        </BuilderDrawer>
        <p className="builder-status" role="status">{status}</p>
        <WorkflowList onEdit={edit} setStatus={setStatus} />
      </div>
    </AppShell>
  );
}
