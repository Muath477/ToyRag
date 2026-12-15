import CopyButton from "./CopyButton";

type ReplyToolsProps = { text: string; onAskAgain: () => void };

export default function ReplyTools({ text, onAskAgain }: ReplyToolsProps) {
  return (
    <div className="reply-tools">
      <CopyButton text={text} />
      <button type="button" className="action-button" onClick={onAskAgain}>اسأل مرة ثانية</button>
    </div>
  );
}
