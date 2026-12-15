import AppShell from "../components/shell/AppShell";
import EnginePanel from "../components/settings/EnginePanel";
import LocalPanel from "../components/settings/LocalPanel";
import ApiPanel from "../components/settings/ApiPanel";
import { useDevice } from "../hooks/useDevice";
import "../styles/settings.css";
import "../styles/engine-panel.css";
import "../styles/local-models.css";
import "../styles/fit-calculator.css";
import "../styles/model-catalog.css";
import "../styles/api-models.css";
import "../styles/search-picker.css";
import "../styles/picker-trigger.css";
import "../styles/add-model-dialog.css";

export default function SettingsPage() {
  const device = useDevice();
  return (
    <AppShell title="الإعدادات">
      <div className="page-body">
        <header className="page-header">
          <div>
            <h1>الإعدادات</h1>
            <p>من هنا تختار المحرّك، ووين يشتغل الموديل: على جهازك، أو عن طريق API.</p>
          </div>
        </header>
        <EnginePanel ram={device.ram} />
        <LocalPanel device={device} />
        <ApiPanel />
      </div>
    </AppShell>
  );
}
