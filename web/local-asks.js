import { addBubble } from "/static/message-view.js";
import { findMemoryAsk } from "/static/memory-asks.js";
import { findWhatsAppAsk } from "/static/whatsapp-asks.js";
import { readConnectName, connectIfKnown } from "/static/connect-ask.js";

export async function runLocalAsk(text) {
  const action = findMemoryAsk(text) || findWhatsAppAsk(text);
  if (action) {
    addBubble("user", text);
    action();
    return true;
  }
  const name = readConnectName(text);
  return name ? connectIfKnown(text, name) : false;
}
