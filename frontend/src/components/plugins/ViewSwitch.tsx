import Icon from "../shell/Icon";

const VIEWS = [{ mode: "read", label: "اعرضه مرتب", icon: "eye" }, { mode: "code", label: "اعرض النص الخام", icon: "code" }];

export default function ViewSwitch({ mode, onChoose }: { mode: string; onChoose: (mode: string) => void }) {
  return (
    <div className="view-switch" role="group" aria-label="طريقة العرض">
      {VIEWS.map((view) => (
        <button key={view.mode} type="button" title={view.label} aria-label={view.label} aria-pressed={view.mode === mode} onClick={() => onChoose(view.mode)}>
          <Icon name={view.icon} />
        </button>
      ))}
    </div>
  );
}
