import ThemeGroup from "./ThemeGroup";
import { ACCENTS, MODES } from "../../words/themeWords";
import { currentAccent, currentMode, pickAccent } from "../../theme/themeChoice";

type ThemePanelProps = { onMode: (mode: string) => void; onToggle: (isOpen: boolean) => void };

export default function ThemePanel({ onMode, onToggle }: ThemePanelProps) {
  return (
    <div id="theme-panel" className="theme-panel" popover="auto" onToggle={(event) => onToggle(event.newState === "open")}>
      <p className="theme-heading">الوضع</p>
      <ThemeGroup title="الوضع" choices={MODES} first={currentMode()} onPick={onMode} />
      <p className="theme-heading">لون الواجهة</p>
      <ThemeGroup title="لون الواجهة" choices={ACCENTS} first={currentAccent()} onPick={pickAccent} className="swatches" />
    </div>
  );
}
