import { useRef } from "react";
import type { PermissionItem, PermissionOption } from "../../chat/chatTypes";
import { hiddenText, OPTION_LABELS } from "../../words/chatWords";

export type AnswerPermission = (requestId: string, optionId: string, label: string) => void;
type PermissionCardProps = { item: PermissionItem; onAnswer: AnswerPermission };

const OPTION_ORDER = Object.keys(OPTION_LABELS);

function sortOptions(options: PermissionOption[]) {
  return [...options].sort((first, second) => OPTION_ORDER.indexOf(first.kind) - OPTION_ORDER.indexOf(second.kind));
}

type PermissionOptionsProps = { options: PermissionOption[]; onChoose: (option: PermissionOption, label: string) => void };

function PermissionOptions({ options, onChoose }: PermissionOptionsProps) {
  return (
    <div className="permission-options">
      {sortOptions(options).map((option) => {
        const label = OPTION_LABELS[option.kind] || option.name;
        return <button key={option.id} type="button" data-kind={option.kind} onClick={() => onChoose(option, label)}>{label}</button>;
      })}
    </div>
  );
}

export default function PermissionCard({ item, onAnswer }: PermissionCardProps) {
  const card = useRef<HTMLDivElement>(null);
  const choose = (option: PermissionOption, label: string) => {
    onAnswer(item.requestId, option.id, label);
    card.current?.focus({ preventScroll: true });
  };
  return (
    <div className="permission-card" role="group" aria-label="طلب إذن" tabIndex={-1} ref={card}>
      <p className="permission-title" role="alert">الموديل يبي يستخدم <code dir="ltr">{item.title}</code></p>
      {item.input && <pre className="permission-input" dir="ltr" tabIndex={0}>{item.input}</pre>}
      {item.hiddenCharacters > 0 && <p className="permission-hidden">{hiddenText(item.hiddenCharacters)}</p>}
      {!item.result && <PermissionOptions options={item.options} onChoose={choose} />}
      <p className="permission-result">{item.result}</p>
    </div>
  );
}
