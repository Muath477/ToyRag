import type { PermissionItem, PermissionOption } from "../../chat/chatTypes";
import { OPTION_LABELS } from "../../words/chatWords";

export type AnswerPermission = (requestId: string, optionId: string, label: string) => void;
type PermissionCardProps = { item: PermissionItem; onAnswer: AnswerPermission };

function optionLabel(option: PermissionOption) {
  return OPTION_LABELS[option.kind] || option.name;
}

export default function PermissionCard({ item, onAnswer }: PermissionCardProps) {
  return (
    <div className="permission-card" role="group">
      <p className="permission-title">الموديل يبي يستخدم <code dir="ltr">{item.title}</code></p>
      {item.input && <pre className="permission-input" dir="ltr">{item.input}</pre>}
      {!item.result && (
        <div className="permission-options">
          {item.options.map((option) => (
            <button key={option.id} type="button" className={option.kind.startsWith("allow") ? "allow-button" : "reject-button"} onClick={() => onAnswer(item.requestId, option.id, optionLabel(option))}>
              {optionLabel(option)}
            </button>
          ))}
        </div>
      )}
      <p className="permission-result">{item.result}</p>
    </div>
  );
}
