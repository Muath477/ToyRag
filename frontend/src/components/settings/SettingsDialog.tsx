import { useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router";
import Icon from "../shell/Icon";

function useEscape(close: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);
}

export default function SettingsDialog({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const close = () => navigate("/");
  useEscape(close);
  return (
    <div className="settings-backdrop" onClick={close}>
      <div className="settings-dialog" role="dialog" aria-modal="true" aria-label="الإعدادات"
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
