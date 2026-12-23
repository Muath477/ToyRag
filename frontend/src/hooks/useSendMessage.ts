import type { RefObject } from "react";
import type { KnowledgeFile } from "../api/knowledge";
import { runLocalAsk } from "../asks/localAsks";
import { FILE_SENDING_TEXT, NO_MODEL_TEXT, OFFLINE_TEXT, PICK_MODEL_TEXT, writeShownText } from "../words/chatWords";
import type { useChat } from "./useChat";
import type { ChatFiles } from "./useChatFiles";
import type { ChosenModel } from "./useChosenModel";
import type { Composer } from "./useComposer";

type Chat = ReturnType<typeof useChat>;
export type Ask = { text: string; agents: string[]; skill: string; files: KnowledgeFile[] };

export function useSendAsk(model: ChosenModel, chat: Chat, modelButton: RefObject<HTMLButtonElement | null>) {
  return async (ask: Ask) => {
    if (!ask.text || chat.locked) return false;
    if (!chat.ready()) {
      chat.talk.say(OFFLINE_TEXT);
      return false;
    }
    if (await runLocalAsk(chat.talk, ask.text)) return true;
    if (!model.chosen) {
      chat.talk.say(model.models.length ? PICK_MODEL_TEXT : NO_MODEL_TEXT);
      modelButton.current?.focus();
      return false;
    }
    return chat.send({ ...ask, shown: writeShownText(ask.text, ask.skill, ask.agents), modelId: model.chosen.id });
  };
}

export function useSendMessage(composer: Composer, files: ChatFiles, locked: boolean, sendAsk: (ask: Ask) => Promise<boolean>) {
  return async (typed: string) => {
    const text = typed.trim();
    if (!text || locked) return;
    if (files.sending) return files.setTrouble(FILE_SENDING_TEXT);
    const ask = { text, agents: composer.agents, skill: composer.skill, files: files.added };
    composer.clear();
    files.setAdded([]);
    files.setTrouble("");
    if (await sendAsk(ask)) return;
    composer.putBack(ask);
    files.setAdded(ask.files);
  };
}
