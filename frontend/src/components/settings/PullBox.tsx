import type { PullNote } from "../../helpers/pullProgress";

export default function PullBox({ note }: { note: PullNote | null }) {
  if (!note) return null;
  return (
    <div className="pull-box">
      <p role="status">{note.text}</p>
      {note.percent !== undefined && <progress className="pull-progress" max={100} value={note.percent} />}
    </div>
  );
}
