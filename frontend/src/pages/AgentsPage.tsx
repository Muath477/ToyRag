import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import AgentForm from "../components/agents/AgentForm";
import AgentList from "../components/agents/AgentList";
import BuilderDrawer from "../components/builder/BuilderDrawer";
import { EMPTY_AGENT } from "../words/agentWords";
import type { MyAgent } from "../api/myAgents";
import "../styles/builder.css";
import "../styles/builder-steps.css";

export default function AgentsPage() {
  const [status, setStatus] = useState("");
  const [drawer, setDrawer] = useState({ open: false, draft: EMPTY_AGENT as MyAgent, round: 0 });
  const edit = (agent: MyAgent) => setDrawer({ open: true, draft: agent, round: drawer.round + 1 });
  const saved = () => setDrawer({ open: true, draft: EMPTY_AGENT, round: drawer.round + 1 });
  return (
    <AppShell title="وكلائي">
      <div className="page-body">
        <header className="page-header"><div><h1>وكلائي</h1><p>اكتب وكيلك الخاص بوظيفة واحدة واضحة. يطلع لك في قائمة <code dir="ltr">@</code> وفي خطوات الورك فلو، جنب الوكلاء الجاهزين اللي تلقاهم لما تكتب <code dir="ltr">@</code> في المحادثة.</p></div></header>
        <BuilderDrawer label="وكيل جديد" open={drawer.open} setOpen={(open) => setDrawer({ ...drawer, open })}>
          <AgentForm key={drawer.round} draft={drawer.draft} setStatus={setStatus} onSaved={saved} />
        </BuilderDrawer>
        <p className="builder-status" role="status">{status}</p>
        <AgentList onEdit={edit} setStatus={setStatus} />
      </div>
    </AppShell>
  );
}
