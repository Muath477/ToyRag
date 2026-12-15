import { useState } from "react";
import Icon from "./Icon";
import ThemeGroup from "./ThemeGroup";
import { ACCENTS, MODES } from "../../words/themeWords";
import { currentAccent, currentMode, isLight, pickAccent, pickMode } from "../../theme/themeChoice";

export default function ThemeButton() {
  const [light, setLight] = useState(isLight);
  const changeMode = (mode: string) => {
    pickMode(mode);
    setLight(isLight());
  };
  return (
    <div>
      <button type="button" className="icon-button" aria-label="الثيم والألوان" title="الثيم والألوان" popoverTarget="theme-panel">
        <Icon name={light ? "sun" : "moon"} />
      </button>
      <div id="theme-panel" className="theme-panel" popover="auto">
        <p className="theme-heading">الوضع</p>
        <ThemeGroup title="الوضع" choices={MODES} first={currentMode()} onPick={changeMode} />
        <p className="theme-heading">لون الواجهة</p>
        <ThemeGroup title="لون الواجهة" choices={ACCENTS} first={currentAccent()} onPick={pickAccent} className="swatches" />
      </div>
    </div>
  );
}
