import { addToReply, dropEmptyReply, showReplyError, showNotice } from "/static/reply-bubble.js";
import { showToolUpdate } from "/static/message-view.js";
import { showPermissionCard } from "/static/permission-card.js";

export function makeMessageHandlers(chatActions) {
  return {
    text: (message) => addToReply(message.text),
    chat: (message) => chatActions.rememberChat(message.chatId),
    tool: (message) => {
      dropEmptyReply();
      showToolUpdate(message);
    },
    permission: (message) => {
      dropEmptyReply();
      showPermissionCard(message, chatActions.answerPermission);
    },
    notice: (message) => showNotice(message.text),
    error: (message) => {
      showReplyError(message.text);
      chatActions.finishReply();
    },
    done: () => chatActions.finishReply(),
  };
}
