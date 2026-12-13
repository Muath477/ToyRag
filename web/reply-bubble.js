import { addBubble, addReplyText } from "/static/message-view.js";

let replyBubble = null;

export function startReply() {
  replyBubble = addBubble("assistant", "");
}

export function addToReply(text) {
  replyBubble = replyBubble || addBubble("assistant", "");
  addReplyText(replyBubble, text);
}

export function dropEmptyReply() {
  if (replyBubble && !replyBubble.textContent) {
    replyBubble.remove();
    replyBubble = null;
  }
}

export function showReplyError(errorText) {
  replyBubble = replyBubble || addBubble("assistant", "");
  replyBubble.classList.add("error");
  replyBubble.textContent = `صار خطأ: ${errorText}`;
}

export function showNotice(noticeText) {
  const notice = addBubble("assistant", noticeText);
  notice.classList.add("notice");
}

export function endReply() {
  replyBubble = null;
}
