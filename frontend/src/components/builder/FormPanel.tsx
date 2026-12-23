import { useEffect, useRef, type FormEvent, type ReactNode } from "react";

type FormPanelProps = { title: string; saveLabel: string; saving: boolean; problem: string; onSave: (event: FormEvent<HTMLFormElement>) => void; onCancel: () => void; children: ReactNode };

export default function FormPanel({ title, saveLabel, saving, problem, onSave, onCancel, children }: FormPanelProps) {
  const box = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (problem) box.current?.querySelector<HTMLElement>("input:not([disabled]):not([readonly]), textarea")?.focus();
  }, [problem]);
  return (
    <form ref={box} className="builder-form" onSubmit={onSave}>
      <h2>{title}</h2>
      {children}
      {problem && <p className="form-problem" role="alert">ما انحفظ: {problem}</p>}
      <div className="form-actions">
        <button className="block-button" type="submit" disabled={saving}>{saveLabel}</button>
        <button className="quiet-button" type="button" onClick={onCancel}>إلغاء</button>
      </div>
    </form>
  );
}
