import Markdown from "../markdown/Markdown";
import FileReportCard from "./FileReportCard";
import ReplyTools from "./ReplyTools";
import SourceChips from "./SourceChips";
import type { ReplyItem } from "../../chat/chatTypes";

type ReplyBubbleProps = { reply: ReplyItem; onAskAgain: () => void };

export default function ReplyBubble({ reply, onAskAgain }: ReplyBubbleProps) {
  const className = reply.look === "plain" ? "bubble assistant" : `bubble assistant ${reply.look}`;
  const showTools = !reply.writing && reply.tools && reply.look === "plain" && reply.text.trim() !== "";
  return (
    <>
      {reply.text && (
        <div className={className}>
          {reply.look === "error" ? reply.text : <Markdown text={reply.text} />}
        </div>
      )}
      {reply.fileReport && <FileReportCard report={reply.fileReport} />}
      {reply.sources && <SourceChips sources={reply.sources} used={reply.used || []} />}
      {showTools && <ReplyTools text={reply.text} onAskAgain={onAskAgain} />}
    </>
  );
}
