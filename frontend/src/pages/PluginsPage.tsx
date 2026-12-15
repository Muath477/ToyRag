import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import PluginDetail from "../components/plugins/PluginDetail";
import PluginList from "../components/plugins/PluginList";
import PluginUpload from "../components/plugins/PluginUpload";
import type { PluginCardInfo } from "../api/plugins";
import "../styles/plugins.css";
import "../styles/plugin-tabs.css";
import "../styles/plugin-files.css";
import "../styles/plugin-detail.css";
import "../styles/plugin-items.css";
import "../styles/plugin-footer.css";
import "../styles/plugin-switch.css";

export default function PluginsPage() {
  const [opened, setOpened] = useState<PluginCardInfo | null>(null);
  const [status, setStatus] = useState("");
  return (
    <AppShell title="البلوقنات">
      <div className="page-body wide">
        <header className="page-header">
          <div>
            <h1>البلوقنات</h1>
            <p>ارفع بلوقن Claude بصيغة zip. سكلزه تطلع في قائمة <code dir="ltr">/</code> ووكلاؤه في قائمة <code dir="ltr">@</code>.</p>
          </div>
          <PluginUpload setStatus={setStatus} onDone={() => setOpened(null)} />
        </header>
        <p id="upload-status" className="quiet-text" role="status">{status}</p>
        {opened ? <PluginDetail plugin={opened} onBack={() => setOpened(null)} /> : <PluginList onOpen={setOpened} />}
      </div>
    </AppShell>
  );
}
