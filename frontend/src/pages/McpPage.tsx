import AppShell from "../components/shell/AppShell";
import ReadyServers from "../components/mcp/ReadyServers";
import ServerForm from "../components/mcp/ServerForm";
import ServerList from "../components/mcp/ServerList";
import "../styles/mcp.css";
import "../styles/mcp-servers.css";
import "../styles/load-state.css";
import "../styles/page-frame.css";

export default function McpPage() {
  return (
    <AppShell title="سيرفرات MCP">
      <div className="page-frame">
        <header className="page-header">
          <div>
            <h1>سيرفرات MCP</h1>
            <p>الصق رابط سيرفر MCP أو اكتب أمر يشغّله، ويقدر الموديل يستخدم أدواته من رسالتك الجاية. كل أداة تطلب إذنك قبل ما تشتغل.</p>
          </div>
        </header>
        <ReadyServers />
        <ServerForm />
        <ServerList />
      </div>
    </AppShell>
  );
}
