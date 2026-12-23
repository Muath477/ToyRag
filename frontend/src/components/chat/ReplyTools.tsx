import CopyButton from "./CopyButton";

type ReplyToolsProps = { text: string; locked: boolean; onAskAgain: () => void };

export default function ReplyTools({ text, locked, onAskAgain }: ReplyToolsProps) {
  return (
    <div className="reply-tools">
      {text.trim() && <CopyButton text={text} />}
      <button type="button" className="action-button" disabled={locked} onClick={onAskAgain}>اسأل مرة ثانية</button>
    </div>
  );
}
