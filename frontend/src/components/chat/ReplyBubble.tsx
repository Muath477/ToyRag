import Markdown from "../markdown/Markdown";
import FileReportCard from "./FileReportCard";
import ReplyTools from "./ReplyTools";
import SourceChips from "./SourceChips";
import type { ReplyItem } from "../../chat/chatTypes";

type ReplyBubbleProps = { reply: ReplyItem; locked: boolean; onAskAgain: (replyId: string) => void };

export default function ReplyBubble({ reply, locked, onAskAgain }: ReplyBubbleProps) {
  const className = reply.look === "plain" ? "bubble assistant" : `bubble assistant ${reply.look}`;
  const showTools = !reply.writing && reply.tools && Boolean(reply.text.trim() || reply.problem);
  return (
    <>
      {reply.text && <div className={className}><Markdown text={reply.text} /></div>}
      {reply.problem && <p className="bubble error">{reply.problem}</p>}
      {reply.fileReport && <FileReportCard report={reply.fileReport} />}
      {reply.sources && <SourceChips sources={reply.sources} used={reply.used || []} />}
      {showTools && <ReplyTools text={reply.text} locked={locked} onAskAgain={() => onAskAgain(reply.id)} />}
    </>
  );
}
