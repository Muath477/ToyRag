import { QUICK_ACTIONS, type QuickAction } from "../../words/chatWords";

export default function QuickActions({ onQuick }: { onQuick: (action: QuickAction) => void }) {
  return (
    <div className="quick-actions" aria-label="أوامر سريعة">
      {QUICK_ACTIONS.map((action) => (
        <button key={action.label} type="button" className="action-button" onClick={() => onQuick(action)}>{action.label}</button>
      ))}
    </div>
  );
}
