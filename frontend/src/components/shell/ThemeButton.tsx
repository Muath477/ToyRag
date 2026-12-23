import { useState } from "react";
import Icon from "./Icon";
import ThemePanel from "./ThemePanel";
import { onEscape } from "../../helpers/onEscape";
import { isLight, pickMode } from "../../theme/themeChoice";

export default function ThemeButton() {
  const [light, setLight] = useState(isLight);
  const [isOpen, setIsOpen] = useState(false);
  const changeMode = (mode: string) => {
    pickMode(mode);
    setLight(isLight());
  };
  return (
    <div onKeyDown={isOpen ? onEscape(() => setIsOpen(false)) : undefined}>
      <button type="button" className="icon-button" aria-label="الثيم والألوان" title="الثيم والألوان" popoverTarget="theme-panel">
        <Icon name={light ? "sun" : "moon"} />
      </button>
      <ThemePanel onMode={changeMode} onToggle={setIsOpen} />
    </div>
  );
}
