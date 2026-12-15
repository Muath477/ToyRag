import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import ReadyServerBox from "../components/mcp/ReadyServerBox";
import ServerForm from "../components/mcp/ServerForm";
import ServerList from "../components/mcp/ServerList";
import "../styles/mcp.css";

export default function McpPage() {
  const [status, setStatus] = useState("");
  return (
    <AppShell title="سيرفرات MCP">
      <div className="page-body">
        <header className="page-header">
          <div>
            <h1>سيرفرات MCP</h1>
            <p>الصق رابط سيرفر MCP أو اكتب أمر يشغّله، والموديل يقدر يستخدم أدواته من أول رسالة بعدها. كل أداة تطلب إذنك قبل ما تشتغل.</p>
          </div>
        </header>
        <ReadyServerBox kind="browser" setStatus={setStatus} />
        <ReadyServerBox kind="whatsapp" setStatus={setStatus} />
        <ServerForm setStatus={setStatus} />
        <p className="mcp-status" role="status">{status}</p>
        <ServerList setStatus={setStatus} />
      </div>
    </AppShell>
  );
}
