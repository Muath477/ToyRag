import Markdown from "../markdown/Markdown";
import ReplyTools from "./ReplyTools";
import SourceChips from "./SourceChips";
import type { ReplyItem } from "../../chat/chatTypes";
import { useWaitText } from "../../hooks/useWaitText";

type ReplyBubbleProps = { reply: ReplyItem; onAskAgain: () => void };

export default function ReplyBubble({ reply, onAskAgain }: ReplyBubbleProps) {
  const waitText = useWaitText(reply.startedAt, reply.writing && !reply.text);
  const className = reply.look === "plain" ? "bubble assistant" : `bubble assistant ${reply.look}`;
  const showTools = !reply.writing && reply.tools && reply.look === "plain" && reply.text.trim() !== "";
  return (
    <>
      <div className={className} data-wait={waitText || undefined}>
        {reply.text && (reply.look === "error" ? reply.text : <Markdown text={reply.text} />)}
      </div>
      {reply.sources && <SourceChips sources={reply.sources} used={reply.used || []} />}
      {showTools && <ReplyTools text={reply.text} onAskAgain={onAskAgain} />}
    </>
  );
}
