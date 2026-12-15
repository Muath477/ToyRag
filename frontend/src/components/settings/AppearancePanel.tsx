import ThemeGroup from "../shell/ThemeGroup";
import { ACCENTS, MODES } from "../../words/themeWords";
import { currentAccent, currentMode, pickAccent, pickMode } from "../../theme/themeChoice";

export default function AppearancePanel() {
  return (
    <section className="panel">
      <h2>المظهر</h2>
      <p className="theme-heading">الوضع</p>
      <ThemeGroup title="الوضع" choices={MODES} first={currentMode()} onPick={pickMode} />
      <p className="theme-heading">لون الواجهة</p>
      <ThemeGroup title="لون الواجهة" choices={ACCENTS} first={currentAccent()} onPick={pickAccent} className="swatches" />
    </section>
  );
}
