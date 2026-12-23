import { memo } from "react";
import ActionCard from "./ActionCard";
import PermissionCard, { type AnswerPermission } from "./PermissionCard";
import ReplyBubble from "./ReplyBubble";
import ToolLine from "./ToolLine";
import UserBubble, { type SendEdited } from "./UserBubble";
import WhatsAppCode from "./WhatsAppCode";
import type { ChatItem } from "../../chat/chatTypes";

export type ItemActions = { onAnswer: AnswerPermission; onAskAgain: (replyId: string) => void; onEdit: SendEdited };
type ChatItemViewProps = ItemActions & { item: ChatItem; locked: boolean; canEdit: boolean };

function ChatItemView({ item, locked, canEdit, onAnswer, onAskAgain, onEdit }: ChatItemViewProps) {
  if (item.kind === "user") return <UserBubble asked={item} canEdit={canEdit} onEdit={onEdit} />;
  if (item.kind === "reply") return <ReplyBubble reply={item} locked={locked} onAskAgain={onAskAgain} />;
  if (item.kind === "tool") return <ToolLine tool={item} />;
  if (item.kind === "permission") return <PermissionCard item={item} onAnswer={onAnswer} />;
  if (item.kind === "card") return <ActionCard card={item.card} />;
  return <WhatsAppCode link />;
}

export default memo(ChatItemView);
