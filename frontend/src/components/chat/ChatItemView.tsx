import ActionCard from "./ActionCard";
import PermissionCard, { type AnswerPermission } from "./PermissionCard";
import ReplyBubble from "./ReplyBubble";
import ToolLine from "./ToolLine";
import UserBubble from "./UserBubble";
import WhatsAppCode from "./WhatsAppCode";
import type { ChatItem } from "../../chat/chatTypes";

type ChatItemViewProps = { item: ChatItem; onAnswer: AnswerPermission; onAskAgain: () => void };

export default function ChatItemView({ item, onAnswer, onAskAgain }: ChatItemViewProps) {
  if (item.kind === "user") return <UserBubble text={item.text} />;
  if (item.kind === "reply") return <ReplyBubble reply={item} onAskAgain={onAskAgain} />;
  if (item.kind === "tool") return <ToolLine tool={item} />;
  if (item.kind === "permission") return <PermissionCard item={item} onAnswer={onAnswer} />;
  if (item.kind === "card") return <ActionCard card={item.card} />;
  return <WhatsAppCode link />;
}
