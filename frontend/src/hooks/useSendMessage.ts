import type { RefObject } from "react";
import { runLocalAsk } from "../asks/localAsks";
import { OFFLINE_TEXT, writeShownText } from "../words/chatWords";
import type { useChat } from "./useChat";
import type { ChosenModel } from "./useChosenModel";
import type { Composer } from "./useComposer";

type Chat = ReturnType<typeof useChat>;

export function useSendMessage(composer: Composer, model: ChosenModel, chat: Chat, modelButton: RefObject<HTMLButtonElement | null>) {
  return async (typed: string) => {
    const text = typed.trim();
    if (!text || chat.state.busy || chat.state.loading) return;
    if (!chat.ready()) {
      chat.talk.say(OFFLINE_TEXT);
      return;
    }
    composer.setText("");
    if (await runLocalAsk(chat.talk, text)) return;
    if (!model.chosen) {
      composer.setText(text);
      modelButton.current?.focus();
      return;
    }
    const shown = writeShownText(text, composer.skill, composer.agents);
    const ask = { text, shown, modelId: model.chosen.id, agents: composer.agents, skill: composer.skill };
    if (chat.send(ask)) composer.clear();
  };
}
