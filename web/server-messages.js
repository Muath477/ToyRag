import { addToReply, dropEmptyReply, showReplyError, showNotice } from "/static/reply-bubble.js";
import { showToolUpdate } from "/static/message-view.js";
import { showPermissionCard } from "/static/permission-card.js";
import { keepSources, showSourceChips } from "/static/source-chips.js";

const replyExtras = {
  notice: (message) => showNotice(message.text),
  sources: keepSources,
  citations: showSourceChips,
};

export function makeMessageHandlers(chatActions) {
  return {
    ...replyExtras,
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
    error: (message) => {
      showReplyError(message.text);
      chatActions.finishReply();
    },
    done: () => chatActions.finishReply(),
  };
}
