import { addBubble, addReplyText } from "/static/message-view.js";
import { addReplyTools } from "/static/reply-tools.js";

const WAIT_STEP_MS = 1000;
const SLOW_SECONDS = 15;

let replyBubble = null;
let waitTimer = null;

function showWaitTime(bubble, startTime) {
  const seconds = Math.floor((Date.now() - startTime) / 1000);
  const slowNote = seconds >= SLOW_SECONDS ? " · لسه شغّال، الموديل يقرأ طلبك" : "";
  bubble.dataset.wait = `يجهّز الرد ${seconds} ث${slowNote}`;
}

function stopWaitTimer() {
  clearInterval(waitTimer);
  waitTimer = null;
}

export function startReply() {
  stopWaitTimer();
  const bubble = addBubble("assistant", "");
  const startTime = Date.now();
  showWaitTime(bubble, startTime);
  waitTimer = setInterval(() => showWaitTime(bubble, startTime), WAIT_STEP_MS);
  replyBubble = bubble;
}

export function addToReply(text) {
  stopWaitTimer();
  replyBubble = replyBubble || addBubble("assistant", "");
  addReplyText(replyBubble, text);
}

export function dropEmptyReply() {
  stopWaitTimer();
  if (replyBubble && !replyBubble.textContent) {
    replyBubble.remove();
    replyBubble = null;
  }
}

export function showReplyError(errorText) {
  stopWaitTimer();
  replyBubble = replyBubble || addBubble("assistant", "");
  replyBubble.classList.add("error");
  replyBubble.textContent = `صار خطأ: ${errorText}`;
}

export function showNotice(noticeText) {
  const notice = addBubble("assistant", noticeText);
  notice.classList.add("notice");
}

export function currentReply() {
  return replyBubble;
}

export function endReply() {
  stopWaitTimer();
  addReplyTools(replyBubble);
  replyBubble = null;
}
