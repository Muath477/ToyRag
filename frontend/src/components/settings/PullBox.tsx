import type { PullNote } from "../../helpers/pullProgress";

type PullBoxProps = { note: PullNote | null; onResume: (name: string) => void };

export default function PullBox({ note, onResume }: PullBoxProps) {
  if (!note) return null;
  const { resume } = note;
  return (
    <div className="pull-box">
      <p role="status">{note.text}</p>
      {note.percent !== undefined && <progress className="pull-progress" aria-label="تقدّم التنزيل" max={100} value={note.percent} />}
      {resume && <button type="button" className="quiet-button" onClick={() => onResume(resume)}>كمّل التنزيل</button>}
    </div>
  );
}
