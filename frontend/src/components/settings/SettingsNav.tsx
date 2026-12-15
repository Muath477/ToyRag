import { SETTINGS_SECTIONS, type SettingsSection } from "../../words/settingsWords";

type SettingsNavProps = { open: SettingsSection; onOpen: (id: SettingsSection) => void };

export default function SettingsNav({ open, onOpen }: SettingsNavProps) {
  return (
    <nav className="settings-nav" aria-label="أقسام الإعدادات">
      {SETTINGS_SECTIONS.map((section) => (
        <button
          key={section.id}
          type="button"
          className="settings-tab"
          aria-current={section.id === open ? "page" : undefined}
          onClick={() => onOpen(section.id)}
        >
          {section.name}
        </button>
      ))}
    </nav>
  );
}
