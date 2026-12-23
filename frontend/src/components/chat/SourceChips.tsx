import type { Source } from "../../chat/chatTypes";

export default function SourceChips({ sources, used }: { sources: Source[]; used: number[] }) {
  return (
    <div className="source-chips">
      {sources.map((source) => (
        <span key={source.number} className={used.includes(source.number) ? "source-chip used" : "source-chip"} title={source.text}>
          [{source.number}] <bdi>{source.title}</bdi>
        </span>
      ))}
    </div>
  );
}
