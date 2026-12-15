import { useState } from "react";

type DeleteButtonProps = { label: string; sureLabel: string; onDelete: () => Promise<unknown> };

export default function DeleteButton({ label, sureLabel, onDelete }: DeleteButtonProps) {
  const [sure, setSure] = useState(false);
  const click = () => {
    if (sure) onDelete();
    setSure(true);
  };
  return <button type="button" role="menuitem" className="danger-item" onClick={click}>{sure ? sureLabel : label}</button>;
}
