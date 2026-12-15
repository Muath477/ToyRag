import type { Talk } from "./askTools";
import { findMemoryAsk } from "./memoryAsks";
import { findWhatsAppAsk } from "./whatsappAsks";
import { findSendAsk } from "./whatsappSend";
import { findReadAsk } from "./whatsappRead";
import { connectIfKnown, readConnectName } from "./connectAsk";

export async function runLocalAsk(talk: Talk, text: string) {
  const action = findMemoryAsk(text) || findWhatsAppAsk(text) || findSendAsk(text) || findReadAsk(text);
  if (action) {
    talk.userSays(text);
    action(talk);
    return true;
  }
  const name = readConnectName(text);
  return name ? connectIfKnown(talk, text, name) : false;
}
