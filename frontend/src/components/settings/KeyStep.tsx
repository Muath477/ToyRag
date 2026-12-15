import { useEffect, useRef } from "react";
import type { AddModel } from "../../hooks/useAddModel";

export default function KeyStep({ adding }: { adding: AddModel }) {
  const keyInput = useRef<HTMLInputElement>(null);
  const saved = Boolean(adding.provider?.saved);
  useEffect(() => { if (adding.provider && !saved) keyInput.current?.focus(); }, [adding.provider, saved]);
  return (
    <div className="dialog-step key-step">
      <h3 className="step-title"><label htmlFor="add-key">المفتاح</label></h3>
      <div className="key-row">
        <input ref={keyInput} id="add-key" type="password" dir="ltr" autoComplete="off" placeholder={saved ? "اتركه فاضي عشان يبقى المفتاح المحفوظ" : "الصق المفتاح هنا"} value={adding.key} onChange={(event) => adding.setKey(event.target.value)} onBlur={adding.keyDone} />
        <button className="quiet-button" type="button" disabled={adding.fetching} onClick={adding.fetchModels}>جيب الموديلات</button>
      </div>
    </div>
  );
}
