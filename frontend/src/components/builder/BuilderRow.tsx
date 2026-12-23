import type { ReactNode } from "react";
import SureQuestion from "./SureQuestion";
import { useSwapBack } from "../../hooks/useSwapBack";

type BuilderRowProps = { title: string; what: string; about: ReactNode; actions: ReactNode; onRemove?: () => Promise<unknown> };

export default function BuilderRow({ title, what, about, actions, onRemove }: BuilderRowProps) {
  const question = useSwapBack();
  if (question.open && onRemove) return <li><SureQuestion question={`تحذف ${what}؟ ما تقدر ترجعه.`} onYes={onRemove} onNo={question.goBack} /></li>;
  return (
    <li>
      <div className="row-about"><strong dir="ltr">{title}</strong>{about}</div>
      <div className="row-actions">
        {actions}
        {onRemove && <button ref={question.opener} type="button" className="remove-button" aria-label={`احذف ${what}`} onClick={() => question.setOpen(true)}>احذفه</button>}
      </div>
    </li>
  );
}
