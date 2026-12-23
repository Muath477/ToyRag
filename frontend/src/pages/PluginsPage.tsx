import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import PageStatus from "../components/builder/PageStatus";
import PluginDetail from "../components/plugins/PluginDetail";
import PluginList from "../components/plugins/PluginList";
import PluginUpload from "../components/plugins/PluginUpload";
import type { PluginCardInfo } from "../api/plugins";
import "../styles/page-frame.css";
import "../styles/builder.css";
import "../styles/builder-list.css";
import "../styles/builder-states.css";
import "../styles/load-state.css";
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
  const open = (plugin: PluginCardInfo) => { setStatus(""); setOpened(plugin); };
  return (
    <AppShell title="البلوقنات">
      <div className="page-frame">
        {!opened && (
          <header className="page-header">
            <div><h1>البلوقنات</h1><p>ارفع بلوقن Claude بصيغة zip. سكلزه تطلع في قائمة <code dir="ltr">/</code> ووكلاؤه في قائمة <code dir="ltr">@</code>.</p></div>
            <PluginUpload setStatus={setStatus} />
          </header>
        )}
        {opened ? <PluginDetail plugin={opened} setStatus={setStatus} onBack={() => setOpened(null)} /> : <PluginList onOpen={open} />}
        <PageStatus text={status} onClose={() => setStatus("")} />
      </div>
    </AppShell>
  );
}
