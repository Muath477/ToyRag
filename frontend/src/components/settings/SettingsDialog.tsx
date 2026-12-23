import type { ReactNode } from "react";
import Icon from "../shell/Icon";
import { useSettingsDialog } from "../../hooks/useSettingsDialog";

export default function SettingsDialog({ children }: { children: ReactNode }) {
  const { dialog, close } = useSettingsDialog();
  return (
    <div className="settings-backdrop" onClick={close}>
      <div ref={dialog} tabIndex={-1} className="settings-dialog" role="dialog" aria-modal="true" aria-label="الإعدادات"
        onClick={(event) => event.stopPropagation()}>
        <header className="settings-dialog-top">
          <h1>الإعدادات</h1>
          <button type="button" className="icon-button" aria-label="سكّر" onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        <div className="settings-dialog-body">{children}</div>
      </div>
    </div>
  );
}
