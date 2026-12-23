import { FIXED_NAME, NAME_RULE } from "../../words/agentWords";

type NameFieldProps = { id: string; startName: string; example: string; fixed: boolean; problem: string };

export default function NameField({ id, startName, example, fixed, problem }: NameFieldProps) {
  const noteId = `${id}-note`;
  return (
    <>
      <label htmlFor={id}>الاسم</label>
      <div className="field-box">
        <input id={id} name="name" dir="ltr" required readOnly={fixed} autoFocus autoComplete="off" pattern="[a-z0-9][a-z0-9\-]{1,39}" title={NAME_RULE} placeholder={example} defaultValue={startName} aria-invalid={Boolean(problem)} aria-describedby={noteId} />
        <p id={noteId} className={problem ? "field-note bad" : "field-note"} role={problem ? "alert" : undefined}>{problem || (fixed ? FIXED_NAME : NAME_RULE)}</p>
      </div>
    </>
  );
}
