import { useState } from "react";
import { useSearchParams } from "react-router";
import AppShell from "../components/shell/AppShell";
import SettingsDialog from "../components/settings/SettingsDialog";
import SettingsNav from "../components/settings/SettingsNav";
import EnginePanel from "../components/settings/EnginePanel";
import LocalPanel from "../components/settings/LocalPanel";
import ApiPanel from "../components/settings/ApiPanel";
import AppearancePanel from "../components/settings/AppearancePanel";
import { useDevice } from "../hooks/useDevice";
import { readSection, SETTINGS_SECTIONS, type SettingsSection } from "../words/settingsWords";
import "../styles/settings.css";
import "../styles/settings-nav.css";
import "../styles/settings-dialog.css";
import "../styles/engine-panel.css";
import "../styles/local-models.css";
import "../styles/fit-calculator.css";
import "../styles/model-catalog.css";
import "../styles/api-models.css";
import "../styles/search-picker.css";
import "../styles/picker-trigger.css";
import "../styles/add-model-dialog.css";
import "../styles/theme-swatches.css";

type BodyProps = { open: SettingsSection; device: ReturnType<typeof useDevice> };

function SettingsBody({ open, device }: BodyProps) {
  if (open === "local") return <LocalPanel device={device} />;
  if (open === "api") return <ApiPanel />;
  if (open === "appearance") return <AppearancePanel />;
  return <EnginePanel ram={device.ram} />;
}

export default function SettingsPage() {
  const device = useDevice();
  const [params] = useSearchParams();
  const [open, setOpen] = useState<SettingsSection>(() => readSection(params.get("open") || ""));
  const shown = SETTINGS_SECTIONS.find((section) => section.id === open);
  return (
    <AppShell title="الإعدادات">
      <SettingsDialog>
        <SettingsNav open={open} onOpen={setOpen} />
        <div className="settings-content">
          <p className="settings-about">{shown?.about}</p>
          <SettingsBody open={open} device={device} />
        </div>
      </SettingsDialog>
    </AppShell>
  );
}
