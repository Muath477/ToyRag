import { useState } from "react";
import AppShell from "../components/shell/AppShell";
import SettingsNav from "../components/settings/SettingsNav";
import EnginePanel from "../components/settings/EnginePanel";
import LocalPanel from "../components/settings/LocalPanel";
import ApiPanel from "../components/settings/ApiPanel";
import { useDevice } from "../hooks/useDevice";
import { SETTINGS_SECTIONS, type SettingsSection } from "../words/settingsWords";
import "../styles/settings.css";
import "../styles/settings-nav.css";
import "../styles/engine-panel.css";
import "../styles/local-models.css";
import "../styles/fit-calculator.css";
import "../styles/model-catalog.css";
import "../styles/api-models.css";
import "../styles/search-picker.css";
import "../styles/picker-trigger.css";
import "../styles/add-model-dialog.css";

function SettingsBody({ open, device }: { open: SettingsSection; device: ReturnType<typeof useDevice> }) {
  if (open === "local") return <LocalPanel device={device} />;
  if (open === "api") return <ApiPanel />;
  return <EnginePanel ram={device.ram} />;
}

function SettingsHeader() {
  return (
    <header className="page-header">
      <div>
        <h1>الإعدادات</h1>
        <p>من هنا تختار المحرّك، ووين يشتغل الموديل: على جهازك، أو عن طريق API.</p>
      </div>
    </header>
  );
}

export default function SettingsPage() {
  const device = useDevice();
  const [open, setOpen] = useState<SettingsSection>("engine");
  const shown = SETTINGS_SECTIONS.find((section) => section.id === open);
  return (
    <AppShell title="الإعدادات">
      <div className="page-body">
        <SettingsHeader />
        <div className="settings-layout">
          <SettingsNav open={open} onOpen={setOpen} />
          <div>
            <p className="settings-about">{shown?.about}</p>
            <SettingsBody open={open} device={device} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
